"""Check signed-off bank fingerprints against a freshly generated evidence register."""
import csv
import hashlib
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


def check():
    pending = inventory()
    reviewed = Counter()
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
            reviewed[key[1]] += len(rows)
    print("Direct review", sum(reviewed.values()), dict(reviewed))
    print("Outstanding", sum(map(len, pending.values())))


if __name__ == "__main__":
    check()
