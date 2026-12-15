"""Prepare the 345 to 368 chapter upgrade for a Supabase SQL editor session.

Run against the existing catalogue only. Load numbered SQL files in order.
The final file validates every chunk, reconciles the books and publishes atomically.
Old chapters retain their primary keys, numbers and references in inactive books.
"""
import hashlib
import sys
from pathlib import Path

from seed import render


def generate(directory):
    directory.mkdir(exist_ok=False)
    before, data, after = render().split('$catalogue$')
    parts = [data[i:i + 390000] for i in range(0, len(data), 390000)]
    digest = hashlib.md5(data.encode()).hexdigest()
    schema = 'ts_stage_' + digest[:12]
    assert '$part$' not in data
    for i, part in enumerate(parts):
        init = f'''CREATE SCHEMA IF NOT EXISTS {schema};
REVOKE ALL ON SCHEMA {schema} FROM public, anon, authenticated;
CREATE TABLE IF NOT EXISTS {schema}.blocks (id int PRIMARY KEY, payload text NOT NULL);
REVOKE ALL ON {schema}.blocks FROM public, anon, authenticated;
''' if not i else ''
        sql = f'''BEGIN;
{init}INSERT INTO {schema}.blocks VALUES ({i},$part${part}$part$)
ON CONFLICT (id) DO UPDATE SET payload=excluded.payload;
COMMIT;
SELECT id,md5(payload) AS checksum FROM {schema}.blocks WHERE id={i};
'''
        (directory / f'{i:02}.sql').write_text(sql)
        print(i, hashlib.md5(part.encode()).hexdigest())

    verify = f'''DO $$ BEGIN
IF (SELECT md5(string_agg(payload,'' ORDER BY id)) FROM {schema}.blocks)
    IS DISTINCT FROM '{digest}' THEN RAISE EXCEPTION 'Incorrect staged content'; END IF;
END $$;
'''
    sql = before.replace('CREATE TEMP TABLE',verify+'CREATE TEMP TABLE')
    sql += f"(SELECT string_agg(payload,'' ORDER BY id) FROM {schema}.blocks)"
    prepare = """
LOCK TABLE public.books, public.chapters IN SHARE ROW EXCLUSIVE MODE;
CREATE TEMP TABLE replaced ON COMMIT DROP AS
 SELECT c.id, b.grade_id, b.subject_id, b.title, b.edition
 FROM public.books b JOIN public.chapters c ON b.id=c.book_id
 WHERE b.academic_year='2026-27'
 AND NOT EXISTS (SELECT 1 FROM ts_catalogue x WHERE x.g=b.grade_id
 AND x.s=b.subject_id AND x.n=c.chapter_number AND x.en=c.title_en);
DO $$ BEGIN
 IF (SELECT count(*) FROM books WHERE academic_year='2026-27')<>25
 OR (SELECT count(*) FROM chapters)<>345
 OR (SELECT count(*) FROM questions)<>1910
 OR (SELECT count(*) FROM question_options)<>3200
 OR (SELECT count(*) FROM replaced)<>73
 OR EXISTS (SELECT FROM questions q JOIN replaced r ON r.id=q.chapter_id)
 OR EXISTS (SELECT FROM concepts t JOIN replaced r ON r.id=t.chapter_id)
 THEN RAISE EXCEPTION 'Baseline differs. Review before upgrading.'; END IF;
END $$;
INSERT INTO public.books(grade_id,subject_id,title,edition,academic_year,is_active)
 SELECT DISTINCT grade_id,subject_id,title,edition,'2026-27-legacy',false FROM replaced;
UPDATE public.chapters c SET book_id=b.id, publication_status='ARCHIVED',is_locked=true
 FROM replaced r JOIN books b ON b.grade_id=r.grade_id AND b.subject_id=r.subject_id
 AND b.academic_year='2026-27-legacy' WHERE c.id=r.id;
UPDATE public.books SET is_active=true WHERE academic_year='2026-27' AND NOT is_active;
UPDATE public.chapters c SET title_hi=x.hi,video_id=x.v,publication_status='PUBLISHED',is_locked=false
 FROM books b JOIN ts_catalogue x ON b.grade_id=x.g AND b.subject_id=x.s
 WHERE b.academic_year='2026-27' AND c.book_id=b.id AND c.chapter_number=x.n AND c.title_en=x.en
 AND (c.title_hi,c.video_id,c.publication_status::text,c.is_locked)
 IS DISTINCT FROM (x.hi,x.v,'PUBLISHED'::text,false);
"""
    sql += after.split('GRANT SELECT')[0].replace('INSERT INTO public.grades',prepare+'INSERT INTO public.grades')
    sql += f"""
DO $$ BEGIN
 IF (SELECT count(*) FROM chapters WHERE publication_status='PUBLISHED')<>368
 OR (SELECT count(*) FROM questions)<>18650
 OR (SELECT count(*) FROM question_options)<>30440
 THEN RAISE EXCEPTION 'Unexpected active content counts'; END IF;
END $$;
DROP TABLE {schema}.blocks;
DROP SCHEMA {schema};
COMMIT;
SELECT (SELECT count(*) FROM chapters WHERE publication_status='PUBLISHED') AS published,
 (SELECT count(*) FROM chapters WHERE publication_status='ARCHIVED') AS archived,
 (SELECT count(*) FROM questions) AS questions, (SELECT count(*) FROM question_options) AS options;
"""
    (directory / f'{len(parts):02}.sql').write_text(sql)
    print('final',len(parts),schema)


if __name__ == '__main__':
    generate(Path(sys.argv[1]))
