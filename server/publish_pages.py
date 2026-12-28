"""Publish a validated current CSP snapshot to the single GitHub Pages price file."""
import argparse
import json
import os
import subprocess
import tempfile
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

REMOTE="https://github.com/romanMamrukov/tastybudget.git"
TARGET="data/lv.json"


def publish(content,day,remote=REMOTE):
    feed=json.loads(content)
    rows=feed.get("reports",[])
    if (feed.get("date")!=day or feed.get("schema")!=1 or feed.get("country")!="LV"
            or feed.get("currency")!="EUR" or not rows or len(content)>16_000_000
            or any(r.get("date")!=day for r in rows)):
        raise ValueError("expected a complete current Latvian snapshot")
    with tempfile.TemporaryDirectory() as work:
        # Never stage the checkout, a private directory, or an arbitrary path.
        def git(*args,data=None):
            return subprocess.run(["git",*args],cwd=work,input=data,stdout=subprocess.PIPE,
                                  check=True,timeout=180,env={**os.environ,"GIT_TERMINAL_PROMPT":"0"}).stdout
        git("init","--quiet")
        git("fetch","--quiet","--depth=1","--no-tags",remote,"refs/heads/main")
        base=git("rev-parse","FETCH_HEAD").decode().strip()
        previous=git("show",base+":"+TARGET)
        if previous==content:
            return False
        if json.loads(previous).get("date","")>day:
            raise ValueError("newer snapshot already published")
        git("read-tree",base)
        blob=git("hash-object","-w","--stdin",data=content).decode().strip()
        git("update-index","--cacheinfo","100644",blob,TARGET)
        if git("diff","--cached","--name-only",base).decode().splitlines()!=[TARGET]:
            raise RuntimeError("unexpected files in update")
        tree=git("write-tree").decode().strip()
        commit=git("-c","user.name=tastybudget price sync","-c","user.email=price-sync@users.noreply.github.com",
                   "commit-tree",tree,"-p",base,"-m","Update Latvian price report for "+day).decode().strip()
        # A concurrent push is rejected. A later run will use the new main as its base.
        git("push","--quiet",remote,commit+":refs/heads/main")
        return True


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot",type=Path)
    args=parser.parse_args()
    day=datetime.now(ZoneInfo("Europe/Riga")).date().isoformat()
    print("published" if publish(args.snapshot.read_bytes(),day) else "already current")
