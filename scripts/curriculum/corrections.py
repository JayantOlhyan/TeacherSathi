"""Produce a transaction from the prior release’s generated seed SQL."""
import json
import sys
from pathlib import Path

from seed import render


def load(sql):
    rows = json.loads(sql.split("$catalogue$")[1])
    result = {(x["g"], x["s"], x["n"]): x for x in rows}
    if len(result) != 368 or len(rows) != 368:
        raise ValueError("Unexpected chapter inventory")
    return result


def generate(previous):
    before, after = load(previous), load(render())
    delta = []
    count = 0
    for key, x in after.items():
        old = before[key]
        changes = []
        prior, video = old.pop("v"), x.pop("v")
        original, new = old.pop("items"), x.pop("items")
        prev, goal = old.pop("objective"), x.pop("objective")
        prior_hi, title_hi = old.pop("hi"), x.pop("hi")
        if old != x or not video or len(original) != len(new):
            raise ValueError(key)
        for i, (a, b) in enumerate(zip(original, new), 1):
            if a["m"] != b["m"]:
                raise ValueError((key, i))
            if a != b:
                changes.append(dict(i=i, a=a, b=b))
                count += 1
        delta.append(dict(g=x["g"], s=x["s"], n=x["n"], title=x["en"], prior=prior, video=video, changes=changes,
                          old_hi=prior_hi, new_hi=title_hi,
                          prev=prev if goal != prev else None, goal=goal if goal != prev else None))
    data = json.dumps(delta, ensure_ascii=False, separators=(",", ":"))
    if "$patch$" in data:
        raise ValueError("Unsafe delimiter")
    return f"""BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TEMP TABLE lessons ON COMMIT DROP AS
 SELECT c.id cid, x.* FROM jsonb_to_recordset($patch${data}$patch$::jsonb)
 AS x(g text,s text,n int,title text,prior text,video text,changes jsonb,prev text,goal text,old_hi text,new_hi text)
 JOIN public.books b ON b.grade_id=x.g AND b.subject_id=x.s AND b.academic_year='2026-27'
 JOIN public.chapters c ON c.book_id=b.id AND c.chapter_number=x.n AND c.title_en=x.title
 WHERE c.publication_status='PUBLISHED' AND c.video_id IS NOT DISTINCT FROM x.prior;
CREATE TEMP TABLE edits ON COMMIT DROP AS
 SELECT cid,s,md5('ts-practice-1-'||cid||'-'||(e->>'i'))::uuid qid,e->'a' a,e->'b' b
 FROM lessons CROSS JOIN LATERAL jsonb_array_elements(changes) e;
DO $guard$
BEGIN
 IF (SELECT count(DISTINCT video) FROM lessons)<>368 OR (SELECT count(*) FROM lessons)<>368
 OR (SELECT count(DISTINCT qid) FROM edits)<>{count}
 OR (SELECT count(*) FROM public.questions q JOIN edits ON q.id=qid AND q.chapter_id=cid
 WHERE q.source='Teacher Sathi practice 1' AND q.text_en=a->>'t' AND q.model_answer_en=a->>'a'
 AND q.explanation_en=a->>'x' AND q.difficulty::text=a->>'d'
 AND (s<>'hindi' OR (q.text_hi,q.model_answer_hi,q.explanation_hi)
 IS NOT DISTINCT FROM (a->>'t',a->>'a',a->>'x')) AND q.marks=(a->>'m')::int)<>{count}
 OR (SELECT count(*) FROM public.question_options JOIN edits ON question_id=qid
 WHERE text_en=(a->'o')->>(ascii(option_key::text)-65) AND is_correct=(option_key::text=a->>'k')
 AND (s<>'hindi' OR text_hi IS NOT DISTINCT FROM (a->'o')->>(ascii(option_key::text)-65)))
 <> 4*(SELECT count(*) FROM edits WHERE a->>'m'='1')
 THEN RAISE EXCEPTION 'Unexpected catalogue baseline'; END IF;
END $guard$;
UPDATE public.chapters c SET video_id=l.video FROM lessons l WHERE c.id=l.cid AND l.video IS DISTINCT FROM l.prior;
UPDATE public.chapters c SET title_hi=l.new_hi FROM lessons l
 WHERE c.id=l.cid AND l.old_hi IS DISTINCT FROM l.new_hi AND c.title_hi IS NOT DISTINCT FROM l.old_hi;
UPDATE public.concepts c SET name_hi=l.new_hi FROM lessons l
 WHERE c.id=md5('ts-outcome-'||cid)::uuid AND c.chapter_id=cid
 AND l.old_hi IS DISTINCT FROM l.new_hi AND c.name_hi IS NOT DISTINCT FROM l.old_hi;
UPDATE public.concepts c SET learning_outcomes=ARRAY[l.goal] FROM lessons l
 WHERE l.goal IS NOT NULL AND c.id=md5('ts-outcome-'||cid)::uuid AND c.chapter_id=cid AND c.learning_outcomes=ARRAY[l.prev];
UPDATE public.questions q SET text_en=b->>'t',model_answer_en=b->>'a',explanation_en=b->>'x',
 text_hi=CASE WHEN s='hindi' THEN b->>'t' ELSE q.text_hi END,
 model_answer_hi=CASE WHEN s='hindi' THEN b->>'a' ELSE q.model_answer_hi END,
 explanation_hi=CASE WHEN s='hindi' THEN b->>'x' ELSE q.explanation_hi END,
 difficulty=(b->>'d')::difficulty_tier
 FROM edits WHERE q.id=qid AND q.chapter_id=cid AND q.source='Teacher Sathi practice 1'
 AND (q.text_en,q.model_answer_en,q.explanation_en,q.difficulty::text,q.marks)
 IS NOT DISTINCT FROM (a->>'t',a->>'a',a->>'x',a->>'d',(a->>'m')::int);
UPDATE public.question_options o SET text_en=(b->'o')->>(ascii(option_key::text)-65),
 text_hi=CASE WHEN s='hindi' THEN (b->'o')->>(ascii(option_key::text)-65) ELSE o.text_hi END,
 is_correct=option_key::text=b->>'k'
 FROM edits WHERE o.question_id=qid AND o.text_en=(a->'o')->>(ascii(option_key::text)-65)
 AND o.is_correct=(option_key::text=a->>'k');
DO $verify$
BEGIN
 IF (SELECT count(*) FROM public.questions q JOIN edits ON q.id=qid AND q.chapter_id=cid
 WHERE q.text_en=b->>'t' AND q.model_answer_en=b->>'a' AND q.explanation_en=b->>'x' AND q.difficulty::text=b->>'d'
 AND (s<>'hindi' OR (q.text_hi,q.model_answer_hi,q.explanation_hi)
 IS NOT DISTINCT FROM (b->>'t',b->>'a',b->>'x')))<>{count}
 OR (SELECT count(*) FROM public.question_options JOIN edits ON question_id=qid
 WHERE text_en=(b->'o')->>(ascii(option_key::text)-65) AND is_correct=(option_key::text=b->>'k')
 AND (s<>'hindi' OR text_hi IS NOT DISTINCT FROM (b->'o')->>(ascii(option_key::text)-65)))
 <> 4*(SELECT count(*) FROM edits WHERE b->>'m'='1')
 OR (SELECT count(*) FROM public.chapters JOIN lessons ON id=cid WHERE video_id=video)<>368
 OR EXISTS (SELECT FROM lessons l JOIN public.chapters ch ON ch.id=l.cid
 LEFT JOIN public.concepts c ON c.chapter_id=l.cid AND c.id=md5('ts-outcome-'||l.cid)::uuid
 WHERE l.old_hi IS DISTINCT FROM l.new_hi AND
 (ch.title_hi IS DISTINCT FROM l.new_hi OR c.name_hi IS DISTINCT FROM l.new_hi))
 OR EXISTS (SELECT FROM lessons WHERE goal IS NOT NULL AND NOT EXISTS
 (SELECT FROM public.concepts c WHERE c.id=md5('ts-outcome-'||cid)::uuid AND c.learning_outcomes=ARRAY[goal]))
 THEN RAISE EXCEPTION 'Question or lesson mismatch'; END IF;
END $verify$;
COMMIT;
SELECT (SELECT count(DISTINCT video_id) FROM public.chapters WHERE publication_status='PUBLISHED') videos,
 (SELECT count(*) FROM public.questions WHERE source='Teacher Sathi practice 1') practice,
 (SELECT count(*) FROM public.question_options) options, {count} AS checked_edits;"""


if __name__ == "__main__":
    print(generate(Path(sys.argv[1]).read_text()))
