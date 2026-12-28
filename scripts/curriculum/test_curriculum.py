import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import curriculum as c


class CurriculumTest(unittest.TestCase):
    def setUp(self):
        self.rows = c.catalogue()
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        c.initialise(self.db, self.rows)

    def test_read_only_audit(self):
        with patch.object(c.sqlite3, "connect", side_effect=AssertionError):
            report = c.audit(self.rows)
        self.assertEqual(len(report["rows"]), 368)
        self.assertEqual(report["summary"]["initial_holds"], {})
        self.assertEqual(sum(report["summary"]["quiz"].values()), 368)
        self.assertTrue(all("state" not in r for r in report["rows"]))

    def test_additions_preserve_original_ids_and_textbook_order(self):
        by_id = {r["id"]:r for r in self.rows}
        self.assertEqual(by_id[345]["title"], "Consumer Rights")
        self.assertEqual([by_id[i]["title"] for i in (346, 355)], ["Dust of Snow", "For Anne Gregory"])
        self.assertEqual([r["grade"] for r in self.rows if 356 <= r["id"] <= 371], ["Class 7"] * 8 + ["Class 8"] * 8)
        hindi = {r["chapter"]:r["title"] for r in self.rows if r["grade"]=="Class 8" and r["subject"]=="Hindi"}
        self.assertEqual([hindi["4"], hindi["10"]], ["हरिद्वार", "तरुण के स्वप्न"])

    def test_inventory_handles_old_and_broken_files(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            path = root / "private/quizzes/class-6-mathematics-chapter-1.json"
            path.parent.mkdir(parents=True)
            for data, expected in [("[{}]", "raw_array"), ("{}", "invalid"), ("{", "unreadable")]:
                path.write_text(data)
                self.assertEqual(c.observe(self.rows[0], root)["quiz"], expected)
            pack = root / "src/lib/teaching/packs/math-1.json"
            pack.parent.mkdir(parents=True)
            pack.write_text(json.dumps({"questions": [{}], "lesson": {}}))
            self.assertEqual(c.observe(self.rows[0], root)["pack"], "missing")
            row = dict(self.rows[0], grade="Class 10")
            self.assertEqual(c.observe(row, root)["written"], 1)

    def test_snapshot_and_initial_holds(self):
        c.initialise(self.db, self.rows)
        counts = dict(self.db.execute("SELECT state,count(*) FROM jobs GROUP BY state"))
        self.assertEqual(counts, {"ready": 368, "waiting": 368 * 11})
        with self.assertRaises(ValueError):
            c.initialise(self.db, self.rows[::-1])
        held = 375
        c.transition(self.db, "hold", f"{held}/edition", "alex", "Pending review")
        with self.assertRaises(ValueError):
            c.transition(self.db, "claim", f"{held}/edition", "alex")

    def test_dependency_chain_and_ownership(self):
        def run(action, role, worker="alex", note="evidence"):
            return c.transition(self.db, action, "1/" + role, worker, note)
        self.assertEqual(run("claim", "edition"), "busy")
        for args in [("claim", "edition", "other"), ("pass", "edition", "other"),
                     ("pass", "edition", "alex", " "), ("claim", "topics")]:
            with self.assertRaises(ValueError):
                run(*args)
        run("pass", "edition")
        for role in ("topics", "lesson", "written", "print", "diagram", "slides", "quiz"):
            run("claim", role)
            run("pass", role)
        with self.assertRaises(ValueError):
            run("claim", "review")
        for role in ("video", "review", "integration", "staging"):
            run("claim", role)
            run("pass", role)
        self.assertEqual(self.db.execute("SELECT count(*) FROM jobs WHERE state='done'").fetchone()[0], 12)

    def test_retries_and_manual_hold(self):
        for state in ("ready", "ready", "hold"):
            c.transition(self.db, "claim", "1/edition", "alex")
            self.assertEqual(c.transition(self.db, "fail", "1/edition", "alex", "conflict"), state)
        self.assertEqual(c.transition(self.db, "release", "1/edition", "lead", "resolved"), "ready")
        self.assertEqual(c.transition(self.db, "hold", "1/edition", "lead", "new conflict"), "hold")
        self.assertEqual(self.db.execute("SELECT count(*) FROM events").fetchone()[0], 8)


if __name__ == "__main__":
    unittest.main()
