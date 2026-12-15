# Assessment review • 15 December 2026

The [item register](assessment-items.csv) covers the 20,212 items published in 368 routes. It separates chapter lookup from academic judgement. See the review notes for [languages](review-languages.md), [mathematics](review-maths.md), and [science and social science](review-sciences.md). Those notes cover successive reviews and their edits can overlap.

The earlier release 837d6e8 against 7e79538 changed 363 MCQs, 32 written items and 60 supplemental Q&As. This includes clarity and formatting changes. The IDs and marks stay fixed. That version of the register had 18,874 rows with some word overlap in each field group and 1,338 with a gap in at least one group. These are retrieval statistics. Full independent verification is outstanding across all subjects.

## Direct review after 837d6e8

The [bank register](direct-review.csv) records 2,310 questions in 37 Class 6 chapters. These include 990 quizzes with 3,960 choices, 1,110 written exercises with marking points, and 210 supplemental bilingual questions. Reviewers checked the material against the linked chapters, with repeated written exercises in Social Science checked as template families. This records one subject review per bank. It does not certify that two reviewers independently solved each item or that Hindi equivalents were compared to a separate Hindi edition. Another 17,902 items remain outside this pass.

- [English](direct-g6-english.md) covers chapters 1–16.
- [Social Science](direct-g6-social.md) covers chapters 1–14.
- [Mathematics](direct-g6-maths.md) covers chapters 1–4.
- [Science](direct-g6-science.md) covers chapters 1–3.

Changes from 837d6e8 affect 345 quiz questions, 472 written answers or prompts and 186 supplemental entries, including wording changes. IDs and marks are unchanged. The new item register contains 18,882 overlap signals and 1,330 rows with gaps. These statistics do not change the direct review count.

After regenerating the item register, run `python3 -B scripts/curriculum/check_reviews.py`. It rejects repeated banks and stale fingerprints. Each SHA-256 covers the ordered ID, item hash, official URL and PDF hash, separated by tabs and terminated by a newline for every item. Only enter a new digest after checking the affected material and recording the evidence in the subject notes.

## Reproducing the item register

Run `python3 -B scripts/curriculum/evidence.py SOURCES output.csv` from the repository root. SOURCES contains the 319 NCERT chapter PDFs named in [the chapter index](curriculum-chapters.csv) and one UTF-8 file per PDF with extension .pages. Each extracted page starts on its own line with PAGE, a space, its one-based PDF page number, a space and its text. This run used PDFKit and Hindi OCR for the 17 Class 10 Hindi PDFs with legacy character encoding. OCR, diagrams and equations require comparison with the original page. All 84 reused PDF copies matched full new downloads by SHA-256. The remaining 235 were fetched directly during this review. The hashes identify the local copies used.

Each row records the route, question bank, original ID, hash of the complete item including the answer, official URL, PDF hash, candidate page and search signal. A file or question change invalidates evidence tied to the old hash. The page is a search suggestion based on distinct words shared with the prompt, answer and reasoning, weighted toward rarer words. A gap means a field lacked matching terms. An alternative flag means another choice contains shared terms and deserves inspection. Neither overlap nor a gap establishes correctness. The script never switches an answer or marks an item approved.

## Additional source checks

Page numbers below count from the first page of the linked file. These notes supplement the subject reports.

| Class and bank | Evidence and decision |
|---|---|
| 7 Social Science 5 MCQ | [The Rise of Empires](https://ncert.nic.in/textbook/pdf/gees105.pdf), pp. 5, 9–13, 15–19, 27–30. Specified the period of Pataliputra as capital. Distinguished the wheel on the Sarnath Lion Capital from symbols on coins. Replaced speculation about Alexander’s motives with the recorded decision to turn back. |
| 7 Social Science 6 MCQ | [The Age of Reorganisation](https://ncert.nic.in/textbook/pdf/gees106.pdf), pp. 2, 4–5, 8–11, 14–15. Corrected who held the post of commander. Replaced broad claims about women’s status with evidence of maternal lineage. Distinguished patronage from sole authorship of a site. |
| 7 Social Science 7 MCQ | [The Gupta Era](https://ncert.nic.in/textbook/pdf/gees107.pdf), pp. 1, 5, 9–16, 19. Used the book’s term “classical age”, removed unsupported claims about inventing zero, and qualified generalisations from Faxian’s account. |
| 7 Social Science 11 MCQ | [From Barter to Money](https://ncert.nic.in/textbook/pdf/gees111.pdf), pp. 2–5, 10–16. Distinguished a common medium of exchange from direct barter. For item 22, assuming 360 days gives 360 × 3 ÷ 60 = 18 kg per pana. The specified year length is a modelling assumption. |
| 7 English 5 written | [Poorvi Unit 2](https://ncert.nic.in/textbook/pdf/gepr102.pdf), pp. 17–18. The stranger announces a flower but presents a bun. Updated standalone answers, rubrics and lesson notes so the joke survives when a single question is shown. |
| 10 Mathematics 3 supplemental q25 | [Elimination method](https://ncert.nic.in/textbook/pdf/jemh103.pdf), pp. 11–13. Recomputed both speeds, checked both travel times and repaired mismatched formula delimiters in English and Hindi. |

## Items without an initial page match

Three Hindi prompts depend on text that extraction split or distorted. Compare [6.9](https://ncert.nic.in/textbook/pdf/fhml109.pdf#page=1) item 4, [7.1](https://ncert.nic.in/textbook/pdf/ghml101.pdf#page=2) item 5 and [7.6](https://ncert.nic.in/textbook/pdf/ghml106.pdf#page=1) item ch6-q1 with the poem, flower description and poet credit respectively.

The other four use original examples. In [6 Science 1](https://ncert.nic.in/textbook/pdf/fecu101.pdf#page=5), A05 specifies a time and position for an observation. A09 asks for distance and elapsed time, which determine average speed. In [7 Science 1](https://ncert.nic.in/textbook/pdf/gecu101.pdf#page=1), B09 applies experimental reasoning to unsuccessful designs. In [8 Mathematics 13](https://ncert.nic.in/textbook/pdf/hegp206.pdf#page=1), item 10 applies algebraic representation to four equal sides, giving s + s + s + s = 4s. These are applications of concepts, not quotations from the books.
