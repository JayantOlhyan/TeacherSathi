"""Check public curriculum links in a deploy preview. Never store textbook contents."""
import concurrent.futures as cf, hashlib, json, csv, re, time, os, urllib.request, urllib.error
from pathlib import Path
if os.environ.get("CONTEXT") != "deploy-preview":
    raise SystemExit("Only run from a deploy preview")
deadline=time.monotonic()+210
books={r["source"]:r["pdf_sha256"] for r in csv.DictReader(open("docs/assessment-items.csv"))}
videos=json.load(open("src/lib/data/videoLessons.json"))
assert all(re.fullmatch(r"https://ncert\.nic\.in/textbook/pdf/[a-z0-9]+\.pdf",u) for u in books)
assert all(re.fullmatch(r"[a-zA-Z0-9_-]{11}",v["videoId"]) for v in videos.values())
def check(item):
    key,url,expected=item
    if time.monotonic()>deadline:return key,"timeout"
    try:
        with urllib.request.urlopen(url,timeout=12) as f:
            if expected:
                h=hashlib.sha256()
                first=f.read(5)
                if first!=b"%PDF-":return key,"invalid"
                h.update(first)
                for block in iter(lambda:f.read(65536),b""):
                    if time.monotonic()>deadline:return key,"timeout"
                    h.update(block)
                return key,"same" if h.hexdigest()==expected else "changed"
            data=json.loads(f.read(100000))
            return key,"matched" if data.get("title","").strip()==videos[key]["title"].strip() else "title-changed"
    except Exception as e:
        return key,str(getattr(e,"code",type(e).__name__))
with cf.ThreadPoolExecutor(max_workers=4) as pdf,cf.ThreadPoolExecutor(max_workers=3) as yt:
    a=pdf.map(check,[(u.split("/")[-1],u,h) for u,h in books.items()])
    b=yt.map(check,[(k,"https://www.youtube.com/oembed?format=json&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3D"+v["videoId"],None) for k,v in videos.items()])
    result={"pdf":dict(a),"youtube":dict(b)}
Path("public/classroom-checks.json").write_text(json.dumps(result))

