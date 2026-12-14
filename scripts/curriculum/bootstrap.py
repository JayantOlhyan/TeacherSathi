"""Render a single atomic bootstrap ONLY for a new empty Supabase project."""
from pathlib import Path
import re

def render():
    files=sorted((Path(__file__).resolve().parents[2]/"supabase/migrations").glob("*.sql"))
    assert len(files)==14, "Review new migrations before generating an empty-project bootstrap"
    text="\n".join(f.read_text() for f in files)
    # Fresh types can contain all labels immediately. PostgreSQL otherwise needs
    # a commit before using labels added by ALTER TYPE in a later policy.
    alter=r"ALTER TYPE (\w+) ADD VALUE IF NOT EXISTS ('[^']+');"
    for name,value in re.findall(alter,text):
        pattern=r"(CREATE TYPE "+name+r" AS ENUM\s*\()([^)]*)(\);)"
        def extend(m):
            labels=m[2].strip()
            if value not in labels: labels+=", "+value
            return m[1]+labels+m[3]
        text,n=re.subn(pattern,extend,text)
        assert n==1,name
    text=re.sub(alter,"",text)
    guarded=re.sub(r'(?m)^DROP POLICY IF EXISTS "schools_(select|modify)_policy" ON schools;', '', text)
    assert not re.search(r"(?im)^\s*(drop|truncate|delete from|commit|rollback)\b",guarded)
    return """BEGIN;
SET LOCAL lock_timeout = '4s';
DO $$ BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public')
    OR EXISTS (SELECT FROM pg_trigger WHERE tgrelid = 'auth.users'::regclass AND tgname = 'on_auth_user_created')
    OR EXISTS (SELECT FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname IN ('handle_new_user','handle_updated_at','is_super_admin'))
  THEN RAISE EXCEPTION 'Existing schema. Use incremental migrations.'; END IF;
END $$;
""" + text + """
-- Explicit grants for the two client reads used by account and health checks.
GRANT SELECT (id) ON public.schools TO anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
DO $$ BEGIN
  IF (SELECT count(*) FROM pg_tables WHERE schemaname='public') <> 63
     OR EXISTS (SELECT FROM pg_tables WHERE schemaname='public' AND NOT rowsecurity)
  THEN RAISE EXCEPTION 'Incomplete schema or row policies'; END IF;
END $$;
COMMIT;
SELECT count(*) AS installed_tables, count(*) FILTER (WHERE rowsecurity) AS rls_tables FROM pg_tables WHERE schemaname='public';"""

if __name__=="__main__": print(render())
