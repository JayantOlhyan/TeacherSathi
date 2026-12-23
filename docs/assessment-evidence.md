# Curriculum review update · 23 December 2026

[Chapter branches and commits](chapter-branches.csv) cover 3,430 new questions across 175 chapters. The combined release also updates counts, tests and 4,936 written answers. Individual branches contain quiz files only.

[Pending academic review](pending-curriculum-review.csv) lists the changed IDs against each NCERT source. Page numbers are search leads from the official domain. They do not certify an answer, edition or complete PDF. Each item needs independent checking before sign-off. The historical register below applies only to matching items. Run `python3 -B scripts/curriculum/check_reviews.py` to compare current items against that register.

The edits cover selected answers in 238 chapters. Some solutions are short worked keys. Repeated exercise formats, difficulty calibration and response depth still need editorial review. The first ten questions in Class 10 mathematics and science retain the previous difficulty split. No uniform difficulty split has been certified for the additional questions.

## Classroom checks

- Rendered the 368 chapters with both interface languages. Checked worksheet toggles, chapter links, diagrams, revision, quiz counts and slide files. Dashboard checks simulated teacher and signed-out sessions. A simulated session cannot establish that a particular Google or email account can sign in.
- All 760 added mathematics keys matched separate calculations. Four mismatched four-mark solutions in Class 9 Science, Cell, were reassigned to the correct prompts. A scan compared all 11,040 written answers with their rubrics for possible mix-ups. Semantic accuracy, difficulty and textbook alignment still require individual review.
- [Video checks](video-report.md) separate actual playback samples from search index evidence. A direct YouTube link and a local reading option remain available when embedding fails.
- 8,366 changed items await independent review. The older register includes 1,562 supplementary bilingual items in addition to the main banks. Run the checker above before using previous sign-off as evidence.

---

# Assessment review • 15 December 2026

The [item register](assessment-items.csv) covers the 20,212 items published in 368 routes. It separates chapter lookup from academic judgement. See the review notes for [languages](review-languages.md), [mathematics](review-maths.md), and [science and social science](review-sciences.md). Those notes cover successive reviews and their edits can overlap.

The earlier release 837d6e8 against 7e79538 changed 363 MCQs, 32 written items and 60 supplemental Q&As. This includes clarity and formatting changes. The IDs and marks stay fixed. That version of the register had 18,874 rows with some word overlap in each field group and 1,338 with a gap in at least one group. These are retrieval statistics. That release alone did not establish academic correctness.

## Direct review after 837d6e8

The [bank register](direct-review.csv) covers all 20,212 items across 368 chapters. It includes 7,610 multiple-choice questions with 30,440 choices, 11,040 written exercises and 1,562 bilingual supplements. Reviewers compared prompts, choices, keys, explanations and marking guidance with the chapter references and checked the paired language fields. The 2,580 Social Science written exercises received a second review of the individual questions after the initial review by concept. English reading tasks reuse evidence across different prompts. Reviewers read recurring passages once and checked their use across the different answer patterns.

This records one subject review across the bank, with additional checks where indicated. It does not establish that two reviewers independently solved every question. Translation checks cover the fields present. Reviewers used Hindi editions where available and checked meaning against the source language elsewhere. Most quizzes and written exercises have only one language. Original applications and interpretive examples do not have official NCERT keys.

- Class 6 covers [English](direct-g6-english.md), [Hindi](direct-g6-hindi.md), [Mathematics](direct-g6-maths.md), [Science](direct-g6-science.md) and [Social Science](direct-g6-social.md).
- Class 7 covers [Hindi](direct-g7-hindi.md), [English](direct-g7-english.md), [Science](direct-g7-science.md), [Mathematics](direct-g7-maths.md) and [Social Science](direct-g7-social.md).
- Class 8 covers [Hindi](direct-g8-hindi.md), [English](direct-g8-english.md), [Science](direct-g8-science.md), [Mathematics](direct-g8-maths.md) and [Social Science](direct-g8-social.md).
- Class 9 covers [Hindi](direct-g9-hindi.md), [English](direct-g9-english.md), [Science](direct-g9-science.md), [Mathematics](direct-g9-maths.md) and [Social Science](direct-g9-social.md).
- Class 10 covers [Hindi](direct-g10-hindi.md), [English](direct-g10-english.md), [Science](direct-g10-science.md), [Mathematics](direct-g10-maths.md) and [Social Science](direct-g10-social.md).

Release f7e569f changed 345 quizzes, 472 written items and 186 supplements relative to 837d6e8. Release ea09502 changed 576 quizzes, 688 written items and 617 supplements relative to f7e569f. Release 5fcb04f changed 584 quizzes and 810 written items, including the key for Class 7 English chapter 8 question 17. Release 2987d9b changed 455 quizzes, 707 written exercises and 275 supplements. The subsequent release changes 208 quizzes, 2,456 written items and 351 supplements. These counts include wording, headings and translation changes. IDs and marks were preserved. PostgreSQL contains the quizzes and written exercises. The supplemental files are published as static JSON. The current item register contains 19,250 overlap signals and 962 rows with gaps.

Classroom Quick Check now loads the selected chapter’s quiz and uses the answer key for the displayed question. Rechecks use the next question in that chapter, which can cover a different concept. Teachers enter response counts manually. Classroom chapter links use the selected lesson’s example, exit question and answer.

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
