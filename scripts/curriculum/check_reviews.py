"""Check signed-off bank fingerprints against a freshly generated evidence register."""
import csv
import hashlib
import json
from collections import Counter, defaultdict
from pathlib import Path

DOCS = Path(__file__).resolve().parents[2] / "docs"


def inventory():
    banks = defaultdict(list)
    with (DOCS / "assessment-items.csv").open() as handle:
        for item in csv.DictReader(handle):
            key = item["route"], item["bank"]
            banks[key].append([item[k] for k in ("id", "item_sha256", "source", "pdf_sha256")])
    return banks


def fingerprint(rows):
    return hashlib.sha256("".join("\t".join(row) + "\n" for row in rows).encode()).hexdigest()


def current_items():
    app = DOCS.parent
    routes = json.loads((app / "src/lib/teaching/routes.json").read_text())
    for route, name in routes.items():
        filename = route.replace("/", "-") + ".json"
        pack = json.loads((app / "src/lib/teaching/packs" / (name + ".json")).read_text())
        banks = {"written": pack, "mcq": json.loads((app / "private/quizzes" / filename).read_text())}
        extra = app / "private/qa" / filename
        if extra.exists():
            banks["qa"] = json.loads(extra.read_text())
        for kind, bank in banks.items():
            for item in bank["questions"]:
                digest = hashlib.sha256(json.dumps(item, sort_keys=True).encode()).hexdigest()
                yield route, kind, str(item["id"]), digest, pack["source"]["url"]


def check():
    pending = inventory()
    signed = set()
    with (DOCS / "direct-review.csv").open() as handle:
        for record in csv.DictReader(handle):
            key = record["route"], record["bank"]
            if key not in pending:
                raise ValueError(f"Missing or repeated bank {key}")
            rows = pending.pop(key)
            if len(rows) != int(record["items"]) or fingerprint(rows) != record["sha256"]:
                raise ValueError(f"Review out of date for {key}")
            if not (DOCS / record["notes"]).is_file():
                raise ValueError(f"No notes for {key}")
            signed.update((*key, row[0], row[1], row[2]) for row in rows)
    reviewed, outstanding = Counter(), Counter()
    for item in current_items():
        target = reviewed if item in signed else outstanding
        target[item[1]] += 1
    print("Matching previous review", sum(reviewed.values()), dict(reviewed))
    print("Outstanding", sum(outstanding.values()), dict(outstanding))


if __name__ == "__main__":
    check()
