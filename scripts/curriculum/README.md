# Curriculum inventory and local queue

Use Python 3.9 or later with the standard library including sqlite3. No installs, network access, API keys or web server are needed. Run from this directory.

## Observe files

    python3 curriculum.py audit --summary
    python3 curriculum.py audit
    python3 curriculum.py deps
    python3 -B -m unittest -v test_curriculum

Both audit commands are read-only. They never open the queue. The second prints JSON for each catalogue row. The tests use memory and temporary fixtures.

Rows 356–371 add Social Science Part II in Grades 7 and 8. Rows 346–355 append the ten First Flight poems in the [2026–27 syllabus, page 4](https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/English_LL_SecP1_2026-27.pdf#page=4). Their app IDs 21–30 are stable resource identifiers, not NCERT chapter numbers. The snapshot preserves the original Swarm catalogue order, beginning at 1 after the header. Only class, subject, chapter, title, and initial hold flags were copied. Rows 372–374 add the three Class 10 Hindi Sanchayan II chapters. The active inventory excludes 62 superseded Class 9 rows and two retired Class 10 English entries. IDs 375–432 are assigned in grade9.json order. Preserve that order when updating titles. Run `python3 -B coverage.py` for the coverage table.

Quiz paths follow private/quizzes/class-N-subject-chapter-N.json. Only Class 10 Mathematics and Science use the unqualified math-N and science-N files in src/lib/teaching/packs and private/teaching. Other packs use g{grade}-{subject}-{number}, with math for mathematics. After checking new JSON and matching SVG files, run `python3 -B register.py` to regenerate server imports, client routes, quiz counts and supplemental Q&A inventory. Run the content tests before release. Changes to catalogue titles invalidate old queue fingerprints. Preserve any previous queue and reconcile outstanding jobs. The 2026–27 title corrections also require a reviewed database migration on existing installations. The seed only supports a fresh catalogue or one already matching those titles. A missing pack does not rule out material elsewhere. Files outside the 368 active catalogue routes are excluded. A route match does not establish a title or edition match.

Present means a JSON object with a questions array. Raw arrays are counted separately as raw_array. Both contribute to entry totals. Invalid means an unexpected JSON structure. Unreadable means JSON decoding or file reading failed. Counts measure array lengths, lesson objects and SVG file existence only. No scoring, rendering, answer verification, deployment or editorial approval is inferred.

## Verify a local production build

Run `python3 -B check_pages.py --port 3497` against a local production server on that port. This reads every chapter, both revision locales, worksheets, Q&A, slide decks and quiz files. It compares served quiz data to disk. Run only against a local build because this makes thousands of requests. The dashboard selector test renders both languages in isolation. Authenticated account behaviour needs separate verification.

## Coordinate local work

    python3 curriculum.py status
    python3 curriculum.py status --state ready
    python3 curriculum.py status --row 1
    python3 curriculum.py claim 1/edition researcher
    python3 curriculum.py fail 1/edition researcher "Missing edition footer"
    python3 curriculum.py hold 1/edition lead "Conflicting print runs"
    python3 curriculum.py release 1/edition lead "Documented resolution reference"
    python3 curriculum.py claim 1/edition researcher
    python3 curriculum.py pass 1/edition researcher "Verified textbook reference"

These examples change the local queue. Use real evidence for actual jobs. Status initialises the ignored jobs.sqlite on first use. Share one local database among workers in the same checkout. It is independent of any older rehearsal database. Do not commit, sync or deploy the database.

The deps command prints the role prerequisites. Only ready jobs can be claimed. Only the named owner can pass or fail a busy job. The third failure holds it. A ready job or the owner's busy job can also be held explicitly. The coordinator should release holds only after documenting the resolution. Release resets retries and makes the job ready for a new claim. It never marks a job complete. Passing a job unlocks dependent work only when every prerequisite is done.

The events table records transitions, UTC times and evidence. Worker names are labels, with no authentication or claim timeout. No automated action publishes content. If the catalogue or dependency graph changes, stop all workers and archive the old database outside the checkout before initialising a new one. Reconcile outstanding claims separately.

## Production baseline · 15 December 2026

TeacherSathi was restored on the existing Supabase project. Its public schema was empty. The SQL Editor ran the output of bootstrap.py as one transaction, then seed.py separately. The resulting public schema contained 62 tables with RLS enabled, 345 chapter records, 1,910 classroom practice items and 3,200 options. This is a manual baseline, not a Supabase CLI migration history. Compare the remote schema and reconcile migration history before any CLI push. Do not replay the initial migrations against the live project.

For a disposable empty project only, bootstrap.py prints SQL for migrations 001–014, folding enum additions into their initial definitions. The application role for new accounts defaults to teacher. Admin pages require a server-assigned app_metadata role. The classroom content seed takes the catalogue and reviewed video mapping, all active quiz banks and written packs. The seed preserves the previous written question ordinals by appending longer quiz banks after those questions. Re-running seed.py is additive, not an editor. Use a reviewed incremental migration to revise existing content. The browser reads quiz banks from static JSON. Classroom practice scores are personal account metadata and must never be used for formal grading.

## Teacher signup · 15 December 2026

Apply migration 014 once to an existing 001–013 baseline. Fresh bootstrap includes it (63 tables). Grants belong to a verified teacher account and have no expiry. Redemption is limited to the first 24 hours after account creation. School membership, authorization and infrastructure limits still apply.

The production Google provider uses the Supabase callback. Set NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=false to hide it on deployments without a configured provider. For numeric email codes, connect a transactional SMTP sender to Supabase and add {{ .Token }} to both Confirm sign up and Magic link or OTP templates. Keep {{ .ConfirmationURL }} for same-browser links. Test delivery before rebuilding with NEXT_PUBLIC_EMAIL_OTP_ENABLED=true. Never put SMTP credentials in client variables.

## Video and assessment corrections from 7007809

Use the previous release's generated seed SQL as the input to `python3 -B scripts/curriculum/corrections.py /path/to/previous.sql`. The input must be generated using that release's scripts and content. Inspect the output and test it against a disposable copy first. Run once against the 368-chapter baseline. The transaction checks the existing titles, video IDs, affected questions and choices before publishing. It retains question and option IDs. It does not rescore previous attempts. Supplemental bilingual Q&As are static files. The chapter video ID is in PostgreSQL and the website resolves credits and embed permission from the checked-in catalogue.
