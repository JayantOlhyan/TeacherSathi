import unittest

from evidence import locate, page_index, parts


class EvidenceTests(unittest.TestCase):
    def test_keeps_pdf_offsets_across_empty_pages(self):
        pages = page_index("PAGE 1 \nPAGE 2 Noise\nPAGE 3 Inscriptions record grants.")
        self.assertEqual(locate(pages, ("inscriptions", "grants", "record", [])), (3, "overlap"))

    def test_rejects_missing_pages(self):
        with self.assertRaises(ValueError):
            page_index("PAGE 1 salt\nPAGE 3 water")

    def test_alternative_signal_does_not_change_answer(self):
        q = dict(question="Find the orbit", correctAnswerId="B", explanation="orbit",
                 options=[dict(id=k, text=t) for k, t in zip("ABCD", ["sun moon", "ellipse", "line", "dot"])])
        pages = page_index("PAGE 1 orbit sun moon")
        self.assertEqual(locate(pages, parts("mcq", q)), (1, "answer-gap|check-alternative"))
        self.assertEqual(q["correctAnswerId"], "B")

    def test_no_match_leaves_page_empty(self):
        self.assertEqual(locate(page_index("PAGE 1 milk"), ("apple", "pear", "tree", [])),
                         ("", "prompt-gap|answer-gap|reasoning-gap"))

    def test_supplement_includes_both_languages(self):
        q = dict(question="gift", questionHi="उपहार", answer="flower", answerHi="फूल", keyPoints=["पौधा"])
        self.assertEqual(locate(page_index("PAGE 1 उपहार फूल पौधा"), parts("qa", q)), (1, "overlap"))
