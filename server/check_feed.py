"""Check the published Pages or Worker response against the local validated delivery."""
import argparse
import json
from datetime import datetime
from pathlib import Path
from urllib.request import urlopen
from zoneinfo import ZoneInfo

DEFAULT="https://romanmamrukov.github.io/tastybudget/data/lv.json"


def verify(expected,received,day):
    if (not expected.get("reports") or expected.get("date")!=day
            or any(r.get("date")!=day for r in expected["reports"])):
        raise ValueError("no current local delivery")
    if received!=expected:
        raise ValueError("published data differs from local delivery")
    return len(received["reports"])


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot",type=Path)
    parser.add_argument("--url",default=DEFAULT)
    args=parser.parse_args()
    if not args.url.startswith("https://"):
        parser.error("public feed URL must use HTTPS")
    today=datetime.now(ZoneInfo("Europe/Riga")).date().isoformat()
    with urlopen(args.url,timeout=25) as response:
        count=verify(json.loads(args.snapshot.read_bytes()),json.loads(response.read(16_000_001)),today)
    print(today,count,"verified records")
