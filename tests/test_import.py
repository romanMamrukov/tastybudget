import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from server import import_prices as importer

DAY='2026-03-10'
MAP=json.loads((importer.ROOT/'mapping.json').read_text())
HEADER='ITEM;GTIN/EAN;DATUMS;PAMATCENA_GAB;PAMATCENA_VIENIBA;PAMATCENA_GAB;PAMATCENA_VIENIBA;QUANTITY;MERVIENIBA;NOSAUKUMS;CENA_AR_ATLAIDI;ATLAIDES_DATUMS_NO;ATLAIDES_DATUMS_LIDZ;ATLAIDES_NOSAC;PIEEJAMIBA;URL'
ROW='Piens Rimi 2% 1l;0012345678901;10.03.2026.;1,23;1,23;1,09;1,09;1,000;l;RIMI LATVIA;0,89;09.03.2026;11.03.2026;ar lojalitātes karti;Visos veikalos;javascript:bad'


class ImportTests(unittest.TestCase):
    def feed(self,row=ROW,heading=HEADER,config=MAP):
        with tempfile.TemporaryDirectory() as d:
            f=Path(d)/'data.csv'
            f.write_text(heading+'\n'+row+'\n',encoding='utf-8-sig')
            return importer.read_reports([f],config,DAY)

    def test_duplicates_and_types(self):
        data=self.feed(ROW+'\n'+ROW)['reports']
        self.assertEqual(len(data),1)
        item=data[0]
        self.assertEqual((item['id'],item['quantity'],item['unit']),('milk',1000,'ml'))
        self.assertEqual((item['cents'],item['cardCents'],item['promo']['cents']),(123,109,89))
        self.assertEqual(item['gtin'],'0012345678901')
        self.assertNotIn('url',item)
        self.assertEqual(item['promo']['type'],'card')

    def test_unknowns_and_locations(self):
        text=ROW.replace('Piens Rimi 2% 1l','"Piens; cita prece"').replace('Visos veikalos','Rīga').replace('ar lojalitātes karti','no 2 gab.')
        row=self.feed(text)['reports'][0]
        self.assertTrue(row['restricted'])
        self.assertEqual(row['promo']['type'],'review')
        self.assertNotIn('id',row)
        mapping=dict(MAP,products={'Rimi|0012345678901':{'id':'milk'}},locations={'Rimi||Rīga':['Rīga']})
        row=self.feed(text,config=mapping)['reports'][0]
        self.assertEqual(row['branches'],['Rīga'])
        self.assertEqual(row['id'],'milk')

    def test_bad_rows_or_conflicts_do_not_publish(self):
        for row in [ROW.replace('10.03','31.02'),ROW.replace('10.03','11.03'),ROW.replace('1,23','-1,23'),
                    ROW.replace('1,000','0'),ROW+';extra',ROW+'\n'+ROW.replace('1,23','1,25')]:
            with self.assertRaises(ValueError):
                self.feed(row)
        with self.assertRaises(ValueError):
            self.feed(ROW,HEADER+';VEIKALA_ID')

    def test_sftp_pins_host_and_limits_remote_operations(self):
        with tempfile.TemporaryDirectory() as folder:
            key=Path(folder)/'key'
            key.touch(mode=0o600)
            env=dict(CSP_HOST='example.test',CSP_USER='test',CSP_KEY=str(key),CSP_KNOWN_HOSTS=str(key),CSP_PATTERN='report-*.csv')
            with patch.dict(importer.os.environ,env),patch.object(importer.subprocess,'run') as command:
                importer.fetch_sftp(folder)
                self.assertIn('-oStrictHostKeyChecking=yes',command.call_args.args[0])
                self.assertEqual(command.call_args.kwargs['input'],'get report-*.csv\n')
                importer.os.environ['CSP_PATTERN']='a.csv\nget b.csv'
                with self.assertRaises(ValueError):
                    importer.fetch_sftp(folder)

    def test_d1_roundtrip_idempotence_and_rollback_protection(self):
        db=sqlite3.connect(':memory:')
        db.executescript((importer.ROOT/'migrations/0001_prices.sql').read_text())
        data=self.feed()
        data['reports']*=170
        content=json.dumps(data,ensure_ascii=False).encode()
        sql=importer.d1_script(content,DAY).decode()
        db.executescript(sql)
        db.executescript(sql)
        db.executescript(importer.d1_script(b'{}','2026-01-01').decode())
        rows=db.execute('SELECT p.body FROM parts p JOIN active a USING(version) ORDER BY seq').fetchall()
        self.assertGreater(len(rows),1)
        self.assertEqual(''.join(row[0] for row in rows).encode(),content)

    def test_compressed_deliveries_and_size_limit(self):
        import gzip
        import zipfile
        data=(HEADER+'\n'+ROW).encode()
        with tempfile.TemporaryDirectory() as folder:
            gz=Path(folder)/'report.csv.gz'
            gz.write_bytes(gzip.compress(data))
            bundle=Path(folder)/'report.zip'
            with zipfile.ZipFile(bundle,'w') as archive:
                archive.writestr('folder/report.csv',data)
            self.assertEqual(importer.read_reports([gz,bundle],MAP,DAY),self.feed())
            with self.assertRaises(ValueError),importer.report_sources([gz],max_bytes=30):
                pass
            with zipfile.ZipFile(bundle,'a') as archive:
                archive.writestr('other.dat','unknown')
            with self.assertRaises(ValueError):
                importer.read_reports([bundle],MAP,DAY)

    def test_review_lists_unmatched_skus_locations_and_ambiguous_offers(self):
        feed=self.feed(ROW.replace('Piens Rimi 2% 1l','New variant').replace('Visos veikalos','Rīga')
                       .replace('ar lojalitātes karti','2+1').replace('1,23;1,23','1,23;0,58'))
        audit=importer.review(feed)
        self.assertIn('Rimi|0012345678901',audit['products'])
        self.assertIn('Rimi||Rīga',audit['locations'])
        self.assertEqual(audit['promotions'],['2+1'])
        self.assertEqual(audit['stores']['Rimi']['unitConflicts'],1)
        self.assertTrue(feed['reports'][0]['unknownSale'])

    def test_incomplete_delivery_preserves_last_good_output(self):
        import sys
        with tempfile.TemporaryDirectory() as folder:
            csv=Path(folder)/'input.csv'
            csv.write_text(HEADER+'\n'+ROW)
            path=Path(folder)/'output.json'
            path.write_text('{"date":"2026-03-09"}')
            for options in [['--min-rows','2'],['--expect','Lidl']]:
                with patch.object(sys,'argv',['import',str(csv),'--output',str(path),'--day',DAY,*options]):
                    with self.assertRaises(ValueError):
                        importer.main()
                self.assertEqual(path.read_text(),'{"date":"2026-03-09"}')

    def test_static_publisher_only_changes_price_file_and_skips_identical_copy(self):
        from server.publish_pages import publish
        from server.check_feed import verify
        import subprocess
        with tempfile.TemporaryDirectory() as folder:
            def git(*args):
                return subprocess.check_output(['git',*args],cwd=folder)
            git('init','--quiet','-b','main')
            root=Path(folder)
            (root/'data').mkdir()
            (root/'data'/'lv.json').write_text('{}')
            (root/'index.html').write_text('app')
            git('add','.')
            git('-c','user.name=test','-c','user.email=test@example.test','commit','-qm','base')
            (root/'secret').write_text('never push')
            git('config','receive.denyCurrentBranch','ignore')
            feed=self.feed()
            content=json.dumps(feed).encode()
            self.assertTrue(publish(content,DAY,folder))
            self.assertFalse(publish(content,DAY,folder))
            self.assertEqual(git('diff','--name-only','HEAD~','HEAD'),b'data/lv.json\n')
            public=json.loads(git('show','HEAD:data/lv.json'))
            self.assertEqual(verify(feed,public,DAY),1)
            with self.assertRaises(ValueError):
                verify(feed,{},DAY)
            with self.assertRaises(ValueError):
                publish(content,'2026-03-12',folder)
