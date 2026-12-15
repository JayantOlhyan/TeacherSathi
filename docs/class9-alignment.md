# Grade 9 textbook reconciliation for 2026–27

Checked 15 December 2026 against the [NCERT book selector](https://ncert.nic.in/textbook.php), the seven official contents pages linked below, [CBSE's Class IX curriculum](https://cbseacademic.nic.in/curriculum_2027.html), [catalogue.csv](../scripts/curriculum/catalogue.csv) and [the application syllabus](../src/lib/data/ncertSyllabus.ts). Scope covers the five existing subjects at standard level. These checks establish the textbook structure. Exam scope, question correctness, translations and classroom readiness require separate checks.

The local app now uses 70 routes. The [edition file](../scripts/curriculum/grade9.json) supplies 58 replacements across four subjects, including separate routes for 16 English texts. Hindi retains 12 primary routes with supplementary readings on pages 139 and 206 included in lessons 7 and 12. The snapshot retains the 62 retired rows for historical reference. Confirm hosted record migration before release.

| Subject | Existing rows | Proposed chapter or unit count | Decision |
|---|---:|---:|---|
| Mathematics | 15 | 14 | Replace old 1–15 with two parts |
| Science | 12 | 13 | Replace old 1–12 and author all 13 |
| English | 19 | 8 | Replace old 1–19 with 8 units and 16 separately tracked texts |
| Social Science | 16 | 15 | Replace broad themes 1–16 with two parts |
| Hindi | 12 | 12 | Retain numbering, review quizzes |
| Total | 74 | 62 | 70 if English uses a route per text |

Below, each entry gives the printed chapter or unit, a short topic label and its starting page. Old numbers indicate **possible overlap only**. Check all examples and assessments against the new source before reuse.

## Mathematics

[Ganita Manjari I, contents p. xix](https://ncert.nic.in/textbook/pdf/iemh1ps.pdf#page=19) and [II, contents p. xix](https://ncert.nic.in/textbook/pdf/iemh2ps.pdf#page=19). The first file in [Part II](https://ncert.nic.in/textbook/pdf/iemh201.pdf) contains printed chapter 9.

| Ch | Topic | Page | Related old rows |
|---:|---|---:|---|
| 1 | Coordinates | 1 | 3 |
| 2 | Linear polynomials | 16 | 2 |
| 3 | Number systems | 41 | 1 |
| 4 | Algebraic identities | 68 | 2 |
| 5 | [Circles and geometry](https://ncert.nic.in/textbook/pdf/iemh105.pdf) | 92 | 10 |
| 6 | Perimeter and area | 118 | 9, 12 |
| 7 | Probability | 155 | 15 |
| 8 | Sequences and progressions | 174 | — |
| 9 | Propositions and converses | 1 | — |
| 10 | Data | 8 | 14 |
| 11 | Algorithms | 37 | — |
| 12 | Quadrilaterals | 51 | 8 |
| 13 | Linear equations in two variables | 85 | 4 |
| 14 | Surface area and volume | 123 | 13 |

Old rows 5–7 and 11 have no clear standalone successor. A concept may still occur within another chapter.

## Science

[Exploration, contents p. xix](https://ncert.nic.in/textbook/pdf/iesc1ps.pdf#page=19). Old rows 1, 9 and 12 have no direct chapter counterpart.

| Ch | Topic | Page | Related old rows |
|---:|---|---:|---|
| 1 | Introduction to secondary science | 1 | — |
| 2 | Cells | 8 | 5 |
| 3 | Tissues | 28 | 6 |
| 4 | Motion | 48 | 7 |
| 5 | Mixtures and separation | 72 | 2 |
| 6 | Forces and motion | 94 | 8 |
| 7 | Work, energy and simple machines | 116 | 10 |
| 8 | Internal structure of atoms | 140 | 4 |
| 9 | Atomic basis of matter | 162 | 3 |
| 10 | Sound waves and applications | 184 | 11 |
| 11 | Reproduction | 208 | — |
| 12 | Diversity and classification | 228 | — |
| 13 | Earth systems | 252 | — |

## English

[Kaveri, contents p. xvii](https://ncert.nic.in/textbook/pdf/iebe1ps.pdf#page=17). No main title matches the old Beehive or Moments entries. Pair both texts within each unit and track separate reading outcomes. A credit in the acknowledgements does not establish a standalone lesson.

| Unit | First text, short label | Page | Second text, short label | Page |
|---:|---|---:|---|---:|
| 1 | Teaching Grandmother to read | 1 | Bharat | 23 |
| 2 | Pot maker | 33 | Vocations | 57 |
| 3 | Winds of change | 69 | Soil as canvas | 86 |
| 4 | Vitamin-M | 97 | Remembering mother | 126 |
| 5 | Possibilities | 137 | Nine medals | 156 |
| 6 | Twin melodies | 169 | Friendship through music | 194 |
| 7 | Carrier of words | 203 | Words | 220 |
| 8 | Following a dream | 231 | Self-belief | 245 |

## Social Science

Understanding Society, India and Beyond [Part I](https://ncert.nic.in/textbook/pdf/iest1ps.pdf#page=23) and [Part II](https://ncert.nic.in/textbook/pdf/iest2ps.pdf#page=23), both contents p. xxiii. Unlike mathematics, printed numbering restarts. Store the part and chapter alongside any flattened display order. No existing theme is an exact chapter match.

| Part / Ch | Topic | Page |
|---|---|---:|
| I / 1 | Introduction to social science | 1 |
| I / 2 | Landforms and surface processes | 13 |
| I / 3 | Atmosphere and climate | 39 |
| I / 4 | Early humans and civilisation | 61 |
| I / 5 | States and societies through 1000 CE | 95 |
| I / 6 | Democracy | 137 |
| I / 7 | Elections | 161 |
| I / 8 | Choice in economics | 183 |
| I / 9 | Markets and pricing | 195 |
| II / 1 | Oceans and life | 1 |
| II / 2 | Life on Earth | 21 |
| II / 3 | Resistance and resilience, 1000–1700 CE | 45 |
| II / 4 | Governance and public policy | 81 |
| II / 5 | Personal finances | 107 |
| II / 6 | Entrepreneurship | 125 |

## Hindi

[Ganga, contents p. xvii](https://ncert.nic.in/textbook/pdf/ihga1ps.pdf#page=17). All 12 primary lessons match in sequence and author. Retain prose 1–7, starting on pp. 3, 30, 45, 62, 84, 100 and 120, and poetry 8–12, starting on pp. 145, 153, 166, 176 and 194. Include the supplementary readings on pp. 139 and 206 with lessons 7 and 12, and flag the language introduction on p. xviii separately. The existing 12 quiz files and 10 video mappings still require content review.

## Migration safeguards

1. Preserve the existing catalogue snapshot and queue IDs. Create versioned records keyed by edition, book code, part and chapter. Preserve prior attempts on their original records.
2. Update the application syllabus, resource selectors, static quiz indexes, database records and routing together. Test collisions such as old science 1 (matter) versus new science 1 (introduction).
3. Check each new resource against the actual chapter, record page references, independently solve the questions and check both languages. Release only the reviewed record. This document changes no publication state.
