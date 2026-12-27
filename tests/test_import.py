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
