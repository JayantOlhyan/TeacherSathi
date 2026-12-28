"""Locate candidate textbook pages for review. No score confers approval."""
import argparse
import csv
import hashlib
import json
import math
import re
import unicodedata
from collections import Counter
from pathlib import Path

from curriculum import APP


def words(text):
    tokens = re.findall(r"[a-z0-9]+|[\u0900-\u0963]+", unicodedata.normalize("NFC", text.casefold()))
    return {t for t in tokens if len(t) >= 3 or t.isnumeric()} - STOP


STOP = set("the for and why that what this how was has are with from when their which they our who give two one example chapter explain about because did into his her had not can its does using have each these below details and question write following first second three text meaning करें क्या में लिए और हैं था एक कौन यह का".split())


def parts(kind, q):
    prompt = q["question"]
    others = []
    if kind == "mcq":
        key = q["correctAnswerId"]
        answers = [o["text"] for o in q["options"] if o["id"] == key]
        others = [o["text"] for o in q["options"] if o["id"] != key]
        if len(answers) != 1 or len(others) != 3:
            raise ValueError(q["id"])
        answer, reasoning = answers[0], q["explanation"]
    elif kind == "written":
        answer, reasoning = q["solution"], " ".join(q["rubric"])
    else:
        prompt += " " + q["questionHi"]
        answer = q["answer"] + " " + q["answerHi"]
        reasoning = " ".join(q["keyPoints"])
    return prompt, answer, reasoning, others


def page_index(text):
    pages = {int(n): words(body) for n, body in re.findall(
        r"^PAGE (\d+) (.*?)(?=^PAGE \d+ |\Z)", text, re.M | re.S)}
    if not pages or sorted(pages) != list(range(1, len(pages) + 1)) or not any(pages.values()):
        raise ValueError("Missing or empty extracted pages")
    counts = Counter(w for page in pages.values() for w in page)
    weights = {w: 1 + math.log((len(pages) + 1) / (n + 1)) for w, n in counts.items()}
    return pages, weights


def locate(index, fields):
    pages, weights = index
    prompt, answer, reasoning, others = fields
    q, a, r = map(words, (prompt, answer, reasoning))
    scores = {n: sum(round(weights[w], 5) * (3 if w in q or w in a else 1)
                     for w in sorted((q | a | r) & tokens))
              for n, tokens in pages.items()}
    candidate = max(scores, key=scores.get)
    flags = []
    if not q.intersection(weights):
        flags.append("prompt-gap")
    if not a.intersection(weights):
        flags.append("answer-gap")
        if any(len((words(o) - q).intersection(weights)) >= 2 for o in others):
            flags.append("check-alternative")
    if not r.intersection(weights):
        flags.append("reasoning-gap")
    return candidate if scores[candidate] else "", "|".join(flags) or "overlap"


def entries(folder):
    routes = json.loads((APP / "src/lib/teaching/routes.json").read_text())
    for route, name in sorted(routes.items()):
        pack = json.loads((APP / "src/lib/teaching/packs" / (name + ".json")).read_text())
        url = pack["source"]["url"]
        if not re.fullmatch(r"https://ncert.nic.in/textbook/pdf/[a-z0-9]+\.pdf", url):
            raise ValueError(url)
        pdf = folder / url.split("/")[-1]
        digest = hashlib.sha256(pdf.read_bytes()).hexdigest()
        text = pdf.with_suffix(".pages").read_text()
        index = page_index(text)
        filename = route.replace("/", "-") + ".json"
        banks = {"mcq": json.loads((APP / "private/quizzes" / filename).read_text()), "written": pack}
        extra = APP / "private/qa" / filename
        if extra.exists():
            banks["qa"] = json.loads(extra.read_text())
        for kind, bank in banks.items():
            for item in bank["questions"]:
                page, signal = locate(index, parts(kind, item))
                fingerprint = hashlib.sha256(json.dumps(item, sort_keys=True).encode()).hexdigest()
                yield [route, kind, item["id"], fingerprint, url, digest, page, signal]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sources", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    rows = list(entries(args.sources))
    if len(rows) != 20212 or len({tuple(r[:3]) for r in rows}) != len(rows):
        raise ValueError("Incomplete or duplicate item inventory")
    with args.output.open("w", newline="") as handle:
        writer = csv.writer(handle, lineterminator="\n")
        writer.writerow(["route", "bank", "id", "item_sha256", "source", "pdf_sha256", "candidate_pdf_page", "lexical_signal"])
        writer.writerows(rows)
    print(Counter(row[-1] for row in rows))


if __name__ == "__main__":
    main()
