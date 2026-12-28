"""Convert Latvian MK 508 Annex 2 price reports into a public comparison snapshot."""
import argparse
import csv
import gzip
import io
import zipfile
from contextlib import contextmanager, ExitStack
import hashlib
import json
import os
import re
import subprocess
import tempfile
from datetime import datetime
from decimal import Decimal
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
RIGA = ZoneInfo("Europe/Riga")
PRODUCTS = set("rice potato lentils carrot oats milk apple banana egg chicken pasta tomato beans buckwheat cabbage oil yogurt fish bread peas onion".split())
REQUIRED = {"ITEM", "DATUMS", "PAMATCENA_GAB", "PAMATCENA_VIENIBA", "QUANTITY", "MERVIENIBA", "NOSAUKUMS", "GTIN/EAN"}
OPTIONAL = {"CENA_AR_ATLAIDI", "ATLAIDES_DATUMS_NO", "ATLAIDES_DATUMS_LIDZ", "ATLAIDES_NOSAC",
            "DAUDZUMS_PAPILDU_MERVIENIBA", "PAPILDU_MERVIENIBA", "VEIKALA_TIPS", "PIEEJAMIBA",
            "RAZOTAJS", "RAZOTAJVALSTS", "URL", "APRAKSTS", "PAMATCENA_GAB_2", "PAMATCENA_VIENIBA_2"}
HIERARCHY = {f"HIERARHIJA_{i}LIMENIS_{suffix}" for i in range(1,4) for suffix in ("KODS", "NOSAUKUMS")}
UNITS = {"kg":("g",1000), "g":("g",1), "l":("ml",1000), "ml":("ml",1), "gab":("pcs",1), "pcs":("pcs",1)}
STORES = {"rimi latvia":"Rimi", "rimi latvija":"Rimi", "rimi":"Rimi",
          "maxima latvija":"Maxima", "maxima":"Maxima", "lidl latvija":"Lidl", "lidl":"Lidl"}


def decimal(value, places):
    if not re.fullmatch(r"[0-9]{1,6}(?:[.,][0-9]{1," + str(places) + r"})?", value):
        raise ValueError("invalid decimal")
    return Decimal(value.replace(",", "."))


def cents(value, required=False):
    if not required and (not value or decimal(value,2) == 0):
        return None
    n = int(decimal(value,2)*100)
    if not 1 <= n <= 99999:
        raise ValueError("price outside range")
    return n


def iso(text):
    if not text:
        return None
    for fmt in ("%d.%m.%Y", "%Y-%m-%d"):
        try:
            return datetime.strptime(text.rstrip("."),fmt).date().isoformat()
        except ValueError:
            pass
    raise ValueError("invalid calendar date")


def headers(fields,aliases):
    result=[]
    for field in fields:
        field=field.strip().upper()
        field=aliases.get(field,field)
        # The published annex repeats the base price headers for loyalty prices.
        if field in result and field in ("PAMATCENA_GAB","PAMATCENA_VIENIBA"):
            field += "_2"
        if field in result or field not in REQUIRED | OPTIONAL | HIERARCHY:
            raise ValueError(f"unrecognised or duplicate field {field!r}")
        result.append(field)
    if not REQUIRED.issubset(result):
        raise ValueError("missing Annex 2 fields: "+", ".join(sorted(REQUIRED-set(result))))
    return result


def normalize(row, mapping):
    item, store, gtin = row["ITEM"], row["NOSAUKUMS"], row["GTIN/EAN"]
    if not item or not store or not row["DATUMS"] or len(item)>250 or len(store)>100:
        raise ValueError("invalid item, retailer or date")
    if gtin and not re.fullmatch("[0-9]{1,14}",gtin):
        raise ValueError("invalid GTIN text")
    retailer=re.sub(r'^sia\s+', '', store.lower()).strip(' "“”')
    store=STORES.get(retailer,store)
    match=mapping.get("products",{}).get(store+"|"+(gtin or item))
    if not match:
        match=mapping.get("names",{}).get(item.casefold(),{})
    product=match.get("id")
    if product and product not in PRODUCTS:
        raise ValueError("unknown ingredient mapping")
    unit,scale=UNITS[row["MERVIENIBA"].lower().rstrip(".")]
    qty=decimal(row["QUANTITY"],3)*scale
    if qty<=0 or (unit=="pcs" and qty!=int(qty)):
        raise ValueError("invalid quantity")
    if product:
        expected="ml" if product in ("oil","milk") else "pcs" if product=="egg" else "g"
        if unit!=expected:
            product=None
    available=row.get("PIEEJAMIBA","")
    typ=row.get("VEIKALA_TIPS","")
    everywhere=available.casefold().rstrip(".") in {"visos veikalos","visi veikali","visos","all",""}
    branches=mapping.get("locations",{}).get(store+"|"+typ+"|"+available,[])
    if not isinstance(branches,list) or not all(isinstance(s,str) and s.strip() for s in branches):
        raise ValueError("invalid branch mapping")
    url=row.get("URL","")
    if url and (urlparse(url).scheme!="https" or not urlparse(url).hostname or urlparse(url).username):
        url=""
    price=cents(row["PAMATCENA_GAB"],True)
    unit_price=cents(row["PAMATCENA_VIENIBA"],True)
    loose=match.get("loose",False)
    if not isinstance(loose,bool):
        raise ValueError("loose must be a boolean")
    if loose and (unit!="g" or qty!=1000 or price!=unit_price):
        raise ValueError("weighed SKU requires a verified kg quote")
    data={"store":store,"retailer":row["NOSAUKUMS"],"gtin":gtin,"item":item,"date":iso(row["DATUMS"]),
          "cents":price,"unitPriceCents":unit_price,"quantity":float(qty),"unit":unit,
          "cardCents":cents(row.get("PAMATCENA_GAB_2")),"cardUnitCents":cents(row.get("PAMATCENA_VIENIBA_2")),
          "id":product,"loose":loose,"branches":branches,
          "restricted":bool((not everywhere or typ) and not branches),
          "availability":available,"storeType":typ,"url":url,"manufacturer":row.get("RAZOTAJS"),
          "origin":row.get("RAZOTAJVALSTS"),"description":row.get("APRAKSTS"),
          "other":{k:v for k,v in row.items() if v and k in HIERARCHY | {"DAUDZUMS_PAPILDU_MERVIENIBA","PAPILDU_MERVIENIBA"}}}
    # The source supplies prices per pack and per unit. Allow one cent of rounding.
    # A conflict is searchable but must not silently distort the basket comparison.
    factor=1 if unit=="pcs" else 1000
    for cost,rate in [(price,unit_price),(data["cardCents"],data["cardUnitCents"])]:
        if cost and rate and abs(Decimal(cost)*factor/qty-rate)>1:
            data["unknownSale"]=True
    discount=cents(row.get("CENA_AR_ATLAIDI"))
    if discount:
        conditions=row.get("ATLAIDES_NOSAC","")
        kind=mapping.get("promotions",{}).get(conditions.casefold(),"review")
        if kind not in {"public","card","review"}:
            raise ValueError("unsupported promotion policy")
        start,end=iso(row.get("ATLAIDES_DATUMS_NO")),iso(row.get("ATLAIDES_DATUMS_LIDZ"))
        if start and end and start>end:
            raise ValueError("reversed discount dates")
        data["promo"]={"cents":discount,"type":kind,"start":start,"end":end,"conditions":conditions}
    return {k:v for k,v in data.items() if v not in (None,"",[],{})}


@contextmanager
def report_sources(paths, max_bytes=96*1024*1024):
    # Read in memory, never extract arbitrary archive paths into a working directory.
    total=0
    sources=[]
    def add(name, stream):
        nonlocal total
        data=stream.read(max_bytes-total+1)
        total+=len(data)
        if total>max_bytes:
            raise ValueError("uncompressed import exceeds configured limit")
        sources.append((name,io.StringIO(data.decode("utf-8-sig"),newline="")))
    with ExitStack() as stack:
        for path in paths:
            ext=path.suffix.lower()
            if ext==".zip":
                archive=stack.enter_context(zipfile.ZipFile(path))
                for member in archive.infolist():
                    if member.is_dir():
                        continue
                    if Path(member.filename).suffix.lower() not in (".csv",".tsv"):
                        raise ValueError("unexpected file in price archive")
                    with archive.open(member) as stream:
                        add(path.name+"/"+member.filename,stream)
            elif ext==".gz":
                with gzip.open(path,"rb") as stream:
                    add(path.name,stream)
            else:
                with path.open("rb") as stream:
                    add(path.name,stream)
        yield sources


def review(feed):
    # Private mapping aid. No proposed SKU or promotion is enabled by this report.
    result={"date":feed["date"],"stores":{},"products":{},"locations":{},"promotions":[]}
    conditions=set()
    for r in feed["reports"]:
        store=r["store"]
        summary=result["stores"].setdefault(store,{"rows":0,"mapped":0,"restricted":0,"ingredients":[]})
        summary["rows"]+=1
        if r.get("id"):
            summary["mapped"]+=1
            if r["id"] not in summary["ingredients"]:
                summary["ingredients"].append(r["id"])
        else:
            key=store+"|"+(r.get("gtin") or r["item"])
            result["products"][key]={"item":r["item"],"quantity":r["quantity"],"unit":r["unit"],"id":None}
        if r.get("unknownSale"):
            summary["unitConflicts"]=summary.get("unitConflicts",0)+1
        if r.get("restricted"):
            summary["restricted"]+=1
            key="|".join([store,r.get("storeType",""),r.get("availability","")])
            result["locations"][key]=[]
        if r.get("promo",{}).get("type")=="review":
            conditions.add(r["promo"].get("conditions",""))
    result["promotions"]=sorted(conditions)
    return result


def read_reports(files,mapping,day,delimiter=None):
    records={}
    with report_sources(files) as sources:
        for filename,src in sources:
            first=src.readline()
            src.seek(0)
            sep=delimiter or max((";","\t",","),key=first.count)
            reader=csv.reader(src,delimiter=sep,strict=True)
            fields=headers(next(reader,[]),mapping.get("aliases",{}))
            for values in reader:
                if not any(values):
                    continue
                try:
                    row=dict(zip(fields,(v.strip() for v in values),strict=True))
                    report=normalize(row,mapping)
                    if report["date"]!=day:
                        continue
                    key=(report["store"],report.get("gtin") or report["item"],report.get("availability"),
                         report.get("storeType"),report["quantity"],report["unit"])
                    if key in records and records[key]!=report:
                        raise ValueError("conflicting prices for the same product and availability")
                    records[key]=report
                except (KeyError,ValueError) as exc:
                    raise ValueError(f"{filename}, record ending at line {reader.line_num}: {exc}") from exc
    if not records:
        raise ValueError("no price reports for "+day)
    return {"schema":1,"country":"LV","currency":"EUR","date":day,"reports":list(records.values())}


def atomic(path,content):
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as tmp:
        tmp.write(content)
        tmp.flush()
        os.fsync(tmp.fileno())
    os.replace(tmp.name,path)


def d1_script(content,day):
    # Publish a manifest only after every chunk is in place. Readers see one version.
    version=hashlib.sha256(content).hexdigest()
    text=content.decode("utf-8")
    chunks=[text[i:i+11000].encode("utf-8") for i in range(0,len(text),11000)]
    lines=[f"INSERT OR IGNORE INTO parts(version,seq,body) VALUES('{version}',{seq},CAST(X'{chunk.hex()}' AS TEXT));"
           for seq,chunk in enumerate(chunks)]
    lines.append(f"""INSERT INTO active(id,version,day,chunks)
SELECT 1,'{version}','{day}',{len(chunks)}
WHERE (SELECT count(*) FROM parts WHERE version='{version}')={len(chunks)}
ON CONFLICT(id) DO UPDATE SET version=excluded.version,day=excluded.day,chunks=excluded.chunks
WHERE excluded.day>=active.day;""")
    lines.append("DELETE FROM parts WHERE version NOT IN (SELECT version FROM active);")
    return ("\n".join(lines)+"\n").encode()


def fetch_sftp(folder,day=None):
    # Remote pattern is operator supplied. No remote commands, password fallback or host enrolment.
    host,user,pattern,key,known=(os.environ["CSP_"+k] for k in ("HOST","USER","PATTERN","KEY","KNOWN_HOSTS"))
    if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9.-]*",host) or not re.fullmatch(r"[a-zA-Z0-9_.]+[a-zA-Z0-9_.-]*",user):
        raise ValueError("invalid SFTP account")
    if day:
        pattern=pattern.replace("{date}",day).replace("{yyyymmdd}",day.replace("-",""))
    if not re.fullmatch(r"[a-zA-Z0-9_/*?][a-zA-Z0-9_./*?-]*\.(?i:(?:csv|tsv)(?:\.gz)?|zip)",pattern) or ".." in pattern:
        raise ValueError("invalid SFTP file pattern")
    key,known=Path(key).resolve(strict=True),Path(known).resolve(strict=True)
    if key.stat().st_mode & 0o077:
        raise ValueError("restrict private key permissions to its owner")
    port=int(os.environ.get("CSP_PORT","22"))
    if not 1<=port<=65535:
        raise ValueError("invalid SFTP port")
    cmd=["sftp","-F","/dev/null","-b","-","-i",str(key),"-P",str(port),
         "-oBatchMode=yes","-oIdentitiesOnly=yes","-oStrictHostKeyChecking=yes","-oGlobalKnownHostsFile=/dev/null",
         "-oUserKnownHostsFile="+str(known),"-oConnectTimeout=20",user+"@"+host]
    subprocess.run(cmd,cwd=folder,input="get "+pattern+"\n",text=True,check=True,timeout=240)
    return sorted(p for p in Path(folder).iterdir() if p.is_file() and not p.is_symlink())


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files",type=Path,nargs="*")
    parser.add_argument("--sftp",action="store_true")
    parser.add_argument("--day",default=datetime.now(RIGA).date().isoformat())
    parser.add_argument("--mapping",type=Path,default=ROOT/"mapping.json")
    parser.add_argument("--output",type=Path,required=True)
    parser.add_argument("--sql",type=Path)
    parser.add_argument("--expect",action="append",default=[])
    parser.add_argument("--review",type=Path,help="private product and location mapping report")
    parser.add_argument("--min-rows",type=int,default=1,help="minimum rows per expected store")
    args=parser.parse_args()
    if args.sftp==bool(args.files):
        parser.error("provide CSV/TSV files or --sftp")
    day=iso(args.day)
    if not day or day>datetime.now(RIGA).date().isoformat():
        parser.error("expected a day no later than today in Riga")
    targets=[p.resolve() for p in (args.output,args.sql,args.review) if p]
    if len(set(targets))!=len(targets) or set(targets)&{p.resolve() for p in [args.mapping,*args.files]}:
        parser.error("use separate input and output files")
    if args.review and ROOT.parent in args.review.resolve().parents:
        parser.error("keep the private mapping report outside this repository")
    if args.min_rows<1:
        parser.error("min-rows must be positive")
    mapping=json.loads(args.mapping.read_text(encoding="utf-8"))
    with tempfile.TemporaryDirectory() as folder:
        feed=read_reports(fetch_sftp(folder,day) if args.sftp else args.files,mapping,day)
    shops={r["store"] for r in feed["reports"]}
    if not set(args.expect)<=shops:
        raise ValueError("missing expected retailer(s): "+", ".join(sorted(set(args.expect)-shops)))
    audit=review(feed)
    if args.review:
        atomic(args.review,json.dumps(audit,ensure_ascii=False,indent=2).encode())
    for store in args.expect or shops:
        if audit["stores"][store]["rows"]<args.min_rows:
            raise ValueError("incomplete delivery for "+store)
    if args.output.exists() and json.loads(args.output.read_bytes()).get("date","")>day:
        raise ValueError("refusing to overwrite newer data")
    content=json.dumps(feed,separators=(",",":"),ensure_ascii=False).encode()
    if args.sql:
        if len(content)>16_000_000:
            raise ValueError("snapshot exceeds configured API limit")
        atomic(args.sql,d1_script(content,day))
    atomic(args.output,content)
    print(day,sorted(shops),"rows",len(feed["reports"]),"mapped",sum(bool(r.get("id")) for r in feed["reports"]))


if __name__=="__main__":
    main()
