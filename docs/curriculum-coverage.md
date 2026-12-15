# TeacherSathi curriculum inventory for 2026–27

Generated from the active chapter list with `python3 -B scripts/curriculum/coverage.py`.
The [chapter inventory](curriculum-chapters.csv) lists source PDFs and video gaps for each route.
Each English text has its own route. Counts cover the five subjects offered in Classes 6–10.
Sources count packs with an NCERT URL. Videos count matching titles in the reviewed mapping.
Generic counts quiz explanations that only give an option letter or a standard NCERT referral.
This limited check can miss other weak explanations and incorrect answers.

| Class | Subject | Chapters | Lessons | Diagrams | MCQs | Written | Sources | Videos | Generic |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Class 6 | Mathematics | 10 | 10 | 10 | 100 | 300 | 10 | 3 | 0 |
| Class 6 | Science | 12 | 12 | 12 | 360 | 360 | 12 | 4 | 0 |
| Class 6 | Hindi | 13 | 13 | 13 | 330 | 390 | 13 | 10 | 0 |
| Class 6 | English | 16 | 16 | 16 | 480 | 480 | 16 | 11 | 0 |
| Class 6 | Social Science | 14 | 14 | 14 | 380 | 420 | 14 | 6 | 0 |
| Class 7 | Mathematics | 15 | 15 | 15 | 450 | 450 | 15 | 2 | 0 |
| Class 7 | Science | 12 | 12 | 12 | 360 | 360 | 12 | 4 | 0 |
| Class 7 | Hindi | 10 | 10 | 10 | 300 | 300 | 10 | 10 | 0 |
| Class 7 | English | 15 | 15 | 15 | 450 | 450 | 15 | 14 | 0 |
| Class 7 | Social Science | 20 | 20 | 20 | 500 | 600 | 20 | 12 | 0 |
| Class 8 | Mathematics | 14 | 14 | 14 | 420 | 420 | 14 | 8 | 0 |
| Class 8 | Science | 13 | 13 | 13 | 390 | 390 | 13 | 13 | 0 |
| Class 8 | Hindi | 10 | 10 | 10 | 200 | 300 | 10 | 10 | 0 |
| Class 8 | English | 15 | 15 | 15 | 447 | 450 | 15 | 14 | 0 |
| Class 8 | Social Science | 15 | 15 | 15 | 283 | 450 | 15 | 7 | 0 |
| Class 9 | Hindi | 12 | 12 | 12 | 360 | 360 | 12 | 10 | 0 |
| Class 9 | Mathematics | 14 | 14 | 14 | 140 | 420 | 14 | 0 | 0 |
| Class 9 | Science | 13 | 13 | 13 | 130 | 390 | 13 | 0 | 0 |
| Class 9 | Social Science | 15 | 15 | 15 | 150 | 450 | 15 | 0 | 0 |
| Class 9 | English | 16 | 16 | 16 | 160 | 480 | 16 | 0 | 0 |
| Class 10 | Mathematics | 14 | 14 | 14 | 140 | 420 | 14 | 0 | 0 |
| Class 10 | Science | 13 | 13 | 13 | 130 | 390 | 13 | 0 | 0 |
| Class 10 | Hindi | 17 | 17 | 17 | 450 | 510 | 17 | 6 | 0 |
| Class 10 | English | 28 | 28 | 28 | 280 | 840 | 28 | 0 | 0 |
| Class 10 | Social Science | 22 | 22 | 22 | 220 | 660 | 22 | 0 | 0 |
| All | Total | 368 | 368 | 368 | 7610 | 11040 | 368 | 144 | 0 |

## Release checks

- Confirm every assessment against the linked source and independently solve the keys. Check for repeated prompts, thin distractors and translation errors.
- Confirm video playback and edition. A matching title alone cannot establish coverage.
- Check supplementary readings and workbook exercises against the [NCERT textbooks](https://ncert.nic.in/textbook.php) and [CBSE curriculum](https://cbseacademic.nic.in/curriculum_2027.html).
- See [Classes 7–8](class7-8-alignment.md) and [Class 9](class9-alignment.md) for book and part numbering. Class 10 English preserves retired IDs 5 and 6 as gaps and uses 21–30 for poems. Class 10 Hindi adds the three [Sanchayan II](https://ncert.nic.in/textbook/pdf/jhsy1ps.pdf) readings at 15–17.
- Reconcile stored attempt history and changed titles before updating hosted records. Follow the [seed restrictions](../scripts/curriculum/README.md) and check authenticated chapter access on staging before publication.
