"""Local classroom file inventory and independent work queue. Python 3.9+."""
import argparse
import csv
import hashlib
import json
import sqlite3
from collections import Counter
from contextlib import closing
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP = HERE.parent.parent
CATALOGUE = HERE / "catalogue.csv"
DATABASE = HERE / "jobs.sqlite"
EXPECTED_ROWS = 368
SNAPSHOT_ROWS = 374
EDITION = HERE / "grade9.json"
DEPS = {
    "edition": (), "topics": ("edition",), "lesson": ("topics",),
    "quiz": ("topics",), "written": ("topics",), "diagram": ("lesson",),
    "slides": ("diagram",), "print": ("written", "lesson"), "video": ("edition",),
    "review": ("print", "slides", "quiz", "video"), "integration": ("review",),
    "staging": ("integration",),
}


def catalogue():
    with CATALOGUE.open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    if len(rows) != SNAPSHOT_ROWS:
        raise ValueError("Unexpected baseline catalogue size")
    # Preserve queue IDs. Superseded texts keep their history in the snapshot.
    active = [dict(id=i, **r) for i, r in enumerate(rows, 1)
              if r["initial_hold"] not in ("edition", "legacy")]
    next_id = SNAPSHOT_ROWS + 1
    for subject, texts in json.loads(EDITION.read_text()).items():
        for item in texts:
            active.append(dict(id=next_id,
                               grade="Class 9", subject=subject, chapter=str(item["id"]),
                               title=item["en"], initial_hold=""))
            next_id += 1
    if len(active) != EXPECTED_ROWS or len({(r["grade"], r["subject"], r["chapter"]) for r in active}) != len(active):
        raise ValueError(f"Expected {EXPECTED_ROWS} unique active routes")
    return active


def inspect_json(path):
    if not path.is_file():
        return "missing", {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (UnicodeError, json.JSONDecodeError, OSError):
        return "unreadable", {}
    if isinstance(data, list):
        return "raw_array", {"questions": data}
    if not isinstance(data, dict) or not isinstance(data.get("questions"), list):
        return "invalid", {}
    return "present", data


def pack_name(row):
    grade = row["grade"].split()[-1]
    subject = row["subject"].lower().replace(" ", "-")
    if subject == "mathematics":
        subject = "math"
    prefix = "" if grade == "10" and subject in ("math", "science") else f"g{grade}-"
    return f"{prefix}{subject}-{row['chapter']}"


def observe(row, root=APP):
    grade, subject, number = row["grade"], row["subject"], row["chapter"]
    slug = f"{grade}-{subject}-chapter-{number}".lower().replace(" ", "-")
    quiz, q = inspect_json(root / "private/quizzes" / (slug + ".json"))
    name = pack_name(row)
    pack, content = inspect_json(root / "src/lib/teaching/packs" / (name + ".json"))
    diagram = (root / "private/teaching" / (name + ".svg")).is_file()
    return dict(row, quiz=quiz, mcqs=len(q.get("questions", [])), pack=pack,
                written=len(content.get("questions", [])),
                lesson=isinstance(content.get("lesson"), dict), diagram=diagram)


def audit(rows):
    observations = [observe(r) for r in rows]
    return {
        "summary": {
            "rows": len(rows),
            "initial_holds": dict(Counter(r["initial_hold"] for r in rows if r["initial_hold"])),
            **{k: dict(Counter(r[k] for r in observations)) for k in ("quiz", "pack")},
            **{k: sum(r[k] for r in observations) for k in ("mcqs", "written", "lesson", "diagram")},
            "ten_item_quizzes": sum(r["mcqs"] == 10 for r in observations),
            "thirty_item_packs": sum(r["written"] == 30 for r in observations),
        },
        "rows": observations,
    }


def initialise(db, rows):
    # Refuse to reuse row IDs if a catalogue was replaced or reordered.
    fingerprint = hashlib.sha256(json.dumps([rows, DEPS], sort_keys=True).encode()).hexdigest()
    with db:
        db.execute("BEGIN IMMEDIATE")
        db.execute("CREATE TABLE IF NOT EXISTS meta (digest TEXT NOT NULL)")
        previous = db.execute("SELECT digest FROM meta").fetchone()
        if previous:
            if previous[0] != fingerprint:
                raise ValueError("Queue snapshot mismatch. Archive the local queue before starting a new one.")
            return
        db.execute("INSERT INTO meta VALUES (?)", (fingerprint,))
        db.execute("""CREATE TABLE jobs (
            chapter_id INTEGER, role TEXT, state TEXT, worker TEXT DEFAULT '',
            failures INTEGER DEFAULT 0, PRIMARY KEY(chapter_id, role))""")
        db.execute("""CREATE TABLE events (
            chapter_id INTEGER, role TEXT, action TEXT, worker TEXT, note TEXT,
            state TEXT, at_utc TEXT DEFAULT CURRENT_TIMESTAMP)""")
        db.executemany("INSERT INTO jobs(chapter_id, role, state) VALUES (?, ?, ?)", (
            (r["id"], role, "waiting" if deps else "hold" if r["initial_hold"] else "ready")
            for r in rows for role, deps in DEPS.items()
        ))


def transition(db, action, job, worker, note=""):
    worker, note = worker.strip(), note.strip()
    number, _, role = job.partition("/")
    if not number.isdigit() or role not in DEPS or not worker:
        raise ValueError("Specify a row/role and a nonempty worker")
    if action != "claim" and not note:
        raise ValueError("Supply evidence or a reason")
    with db:
        db.execute("BEGIN IMMEDIATE")
        key = (int(number), role)
        record = db.execute("SELECT state,worker,failures FROM jobs WHERE chapter_id=? AND role=?", key).fetchone()
        if not record:
            raise ValueError("Unknown catalogue row")
        state, owner, failures = record
        if action == "claim" and state == "ready":
            state, owner = "busy", worker
        elif action == "release" and state == "hold":
            state, owner, failures = "ready", "", 0
        elif action == "hold" and (state == "ready" or (state == "busy" and worker == owner)):
            state, owner = "hold", ""
        elif action in ("pass", "fail") and state == "busy" and owner == worker:
            failures += int(action == "fail")
            state = "done" if action == "pass" else "hold" if failures >= 3 else "ready"
            owner = ""
        else:
            raise ValueError(f"Cannot {action} {job} in state {state} with this owner")
        db.execute("UPDATE jobs SET state=?, worker=?, failures=? WHERE chapter_id=? AND role=?",
                   (state, owner, failures, *key))
        db.execute("INSERT INTO events(chapter_id,role,action,worker,note,state) VALUES(?,?,?,?,?,?)",
                   (*key, action, worker, note, state))
        if state == "done":
            done = {r[0] for r in db.execute("SELECT role FROM jobs WHERE chapter_id=? AND state='done'", key[:1])}
            for dependent, deps in DEPS.items():
                if set(deps) <= done:
                    db.execute("UPDATE jobs SET state='ready' WHERE chapter_id=? AND role=? AND state='waiting'",
                               (key[0], dependent))
    return state


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    commands = cli.add_subparsers(dest="action", required=True)
    commands.add_parser("audit").add_argument("--summary", action="store_true")
    commands.add_parser("deps")
    status = commands.add_parser("status")
    status.add_argument("--state", choices=["ready", "busy", "done", "hold", "waiting"])
    status.add_argument("--row", type=int, choices=[r["id"] for r in catalogue()], metavar="ROW")
    for name in ["claim", "pass", "fail", "hold", "release"]:
        sub = commands.add_parser(name)
        sub.add_argument("job", help="row/role, e.g. 1/edition")
        sub.add_argument("worker")
        if name != "claim":
            sub.add_argument("note")
    args = cli.parse_args()
    try:
        rows = catalogue()
        if args.action == "audit":
            report = audit(rows)
            print(json.dumps(report["summary"] if args.summary else report, ensure_ascii=False, indent=2))
            return
        if args.action == "deps":
            print(json.dumps(DEPS, indent=2))
            return
        with closing(sqlite3.connect(DATABASE, timeout=10)) as db:
            initialise(db, rows)
            if args.action != "status":
                print(transition(db, args.action, args.job, args.worker, getattr(args, "note", "")))
                return
            print(dict(db.execute("SELECT state, count(*) FROM jobs GROUP BY state")))
            if args.row or args.state:
                for i, role, state, worker, failures in db.execute(
                    "SELECT chapter_id, role, state, worker, failures FROM jobs ORDER BY rowid"):
                    if (not args.row or args.row == i) and (not args.state or args.state == state):
                        r = next(row for row in rows if row["id"] == i)
                        print(f"{i}/{role}", state, worker or "-", failures, r["grade"], r["subject"], r["title"])
    except (ValueError, sqlite3.Error, OSError) as err:
        cli.error(str(err))


if __name__ == "__main__":
    main()
