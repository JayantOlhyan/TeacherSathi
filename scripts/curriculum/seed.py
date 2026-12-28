"""Generate additive SQL for the catalogue and classroom release. No network access."""
import json
from curriculum import APP, EDITION, EXPECTED_ROWS, catalogue


def slug(s):
    return s.lower().replace(" ", "-")


def video_mappings():
    lessons = json.loads((APP / "src/lib/data/videoLessons.json").read_text())
    return {path: (v["chapterTitle"], v["videoId"]) for path, v in lessons.items()}


def render():
    syllabus = json.loads("{" + (APP/"src/lib/data/ncertSyllabus.ts").read_text().split("ClassSyllabus = {")[-1].split("};")[0]+"}")
    syllabus["Class 9"].update(json.loads(EDITION.read_text()))
    videos = video_mappings()
    subjects={"Mathematics":"गणित","Science":"विज्ञान","English":"अंग्रेज़ी","Hindi":"हिंदी","Social Science":"सामाजिक विज्ञान"}
    routes=json.loads((APP/"src/lib/teaching/routes.json").read_text())
    rows=[]
    for r in catalogue():
        g,s,n=r["grade"],r["subject"],int(r["chapter"])
        grade,subject=slug(g),slug(s)
        ch=next(c for c in syllabus[g][s] if c["id"]==n)
        assert ch["en"] == r["title"], r
        path=f"{grade}/{subject}/chapter-{n}"
        title,video=videos.get(path,(None,None))
        hold=bool(r["initial_hold"])
        row=dict(g=grade,s=subject,gn=g,sn=s,sh=subjects[s],n=n,en=ch["en"],hi=ch["hi"],v=video if not hold and title==ch["en"] else None,hold=hold,items=[])
        quiz=APP/"private/quizzes"/(path.replace("/","-")+".json")
        if not hold and not quiz.is_file():
            raise ValueError(f"Missing published quiz for {path}")
        mcq_items = []
        if not hold:
            qs = json.loads(quiz.read_text())["questions"]
            for q in qs:
                options = {o["id"].upper(): o["text"] for o in q["options"]}
                if len(q["options"]) != 4 or set(options) != set("ABCD"):
                    raise ValueError(f"Invalid option keys in {path}")
                key = q["correctAnswerId"].upper()
                mcq_items.append(dict(t=q["question"], m=1, d=q["difficulty"].upper(),
                                      a=options[key], x=q["explanation"],
                                      o=[options[k] for k in "ABCD"], k=key))
        # Ordinals determine question UUIDs. The original seed put ten-question
        # quizzes first and skipped longer banks. Append those after the written
        # questions so adding them does not renumber the existing written items.
        if len(mcq_items) == 10:
            row["items"].extend(mcq_items)
        if path in routes and not hold:
            pack=json.loads((APP/"src/lib/teaching/packs"/(routes[path]+".json")).read_text())
            assert sorted(q["marks"] for q in pack["questions"]) == [2]*10 + [3]*10 + [4]*10
            row["objective"]=pack["lesson"]["objective"]
            for q in pack["questions"]:
                row["items"].append(dict(t=q["question"],m=q["marks"],d="MEDIUM",a=q["solution"],x=" • ".join(q["rubric"])))
        if len(mcq_items) != 10:
            row["items"].extend(mcq_items)
        rows.append(row)
    total=sum(len(r["items"]) for r in rows)
    mcqs=sum(q["m"]==1 for r in rows for q in r["items"])
    assert len(rows)==EXPECTED_ROWS and mcqs >= 10 * EXPECTED_ROWS and total == mcqs + 30*len(routes)
    data=",\n".join(json.dumps(row,ensure_ascii=False,separators=(',',':')) for row in rows)
    assert "$catalogue$" not in data
    return """BEGIN;
SET LOCAL lock_timeout = '4s';
CREATE TEMP TABLE ts_catalogue ON COMMIT DROP AS SELECT * FROM jsonb_to_recordset($catalogue$[
"""+data+"""
]$catalogue$::jsonb) AS x(g text,s text,gn text,sn text,sh text,n int,en text,hi text,v text,hold boolean,items jsonb,objective text);
INSERT INTO public.grades(id,name,display_order) SELECT DISTINCT g,gn,split_part(g,'-',2)::int FROM ts_catalogue ON CONFLICT DO NOTHING;
INSERT INTO public.subjects(id,name_en,name_hi) SELECT DISTINCT s,sn,sh FROM ts_catalogue ON CONFLICT DO NOTHING;
INSERT INTO public.books(grade_id,subject_id,title,edition,is_active)
 SELECT g,s,gn||' '||sn,'Teacher Sathi catalogue 2026-27',bool_or(NOT hold) FROM ts_catalogue GROUP BY g,s,gn,sn ON CONFLICT DO NOTHING;
INSERT INTO public.chapters(book_id,chapter_number,slug,title_en,title_hi,video_id,display_order,publication_status,is_locked)
 SELECT b.id,x.n,'chapter-'||x.n,x.en,x.hi,x.v,x.n,(CASE WHEN x.hold THEN 'DRAFT' ELSE 'PUBLISHED' END)::publication_status,x.hold
 FROM ts_catalogue x JOIN books b ON b.grade_id=x.g AND b.subject_id=x.s AND b.academic_year='2026-27' ON CONFLICT DO NOTHING;
CREATE TEMP TABLE ts_mapped ON COMMIT DROP AS
 SELECT x.*,c.id cid FROM ts_catalogue x JOIN books b ON b.grade_id=x.g AND b.subject_id=x.s AND b.academic_year='2026-27'
 JOIN chapters c ON c.book_id=b.id AND c.chapter_number=x.n AND c.title_en=x.en;
INSERT INTO public.concepts(id,chapter_id,name_en,name_hi,learning_outcomes)
 SELECT md5('ts-outcome-'||cid)::uuid,cid,en,hi,ARRAY[objective] FROM ts_mapped WHERE objective IS NOT NULL ON CONFLICT DO NOTHING;
CREATE TEMP TABLE ts_items ON COMMIT DROP AS
 SELECT cid,s,md5('ts-practice-1-'||cid||'-'||ordinality)::uuid qid,item,(item->>'m')::int m FROM ts_mapped CROSS JOIN LATERAL jsonb_array_elements(items) WITH ORDINALITY AS z(item,ordinality) WHERE NOT hold;
INSERT INTO public.questions(id,chapter_id,question_type,marks,difficulty,text_en,text_hi,model_answer_en,model_answer_hi,explanation_en,explanation_hi,source,tags)
 SELECT qid,cid,(CASE WHEN m=1 THEN 'MCQ' WHEN m=4 THEN 'LONG_ANSWER' ELSE 'SHORT_ANSWER' END)::question_type,m,(item->>'d')::difficulty_tier,item->>'t',CASE WHEN s='hindi' THEN item->>'t' ELSE '' END,item->>'a',CASE WHEN s='hindi' THEN item->>'a' ELSE '' END,item->>'x',CASE WHEN s='hindi' THEN item->>'x' END,'Teacher Sathi practice 1',ARRAY['practice',CASE WHEN s='hindi' THEN 'hi' ELSE 'en' END]
 FROM ts_items ON CONFLICT DO NOTHING;
INSERT INTO public.question_options(question_id,option_key,text_en,text_hi,is_correct)
 SELECT qid,chr(64+i::int),opt,CASE WHEN s='hindi' THEN opt ELSE '' END,chr(64+i::int)=item->>'k'
 FROM ts_items CROSS JOIN LATERAL jsonb_array_elements_text(item->'o') WITH ORDINALITY AS a(opt,i) WHERE m=1 ON CONFLICT DO NOTHING;
DO $$ BEGIN
 IF (SELECT count(*) FROM ts_mapped)<>"""+str(EXPECTED_ROWS)+""" OR (SELECT count(*) FROM questions JOIN ts_items ON qid=id WHERE text_en=item->>'t' AND model_answer_en=item->>'a' AND explanation_en=item->>'x')<>"""+str(total)+"""
 OR (SELECT count(*) FROM question_options JOIN ts_items ON qid=question_id WHERE m=1 AND text_en = (item->'o')->>(ascii(option_key::text)-65) AND is_correct=(option_key::text=item->>'k'))<>"""+str(mcqs*4)+"""
 OR (SELECT count(*) FROM question_options JOIN ts_items ON qid=question_id WHERE is_correct)<>"""+str(mcqs)+"""
 THEN RAISE EXCEPTION 'Unexpected curriculum totals'; END IF;
END $$;
GRANT SELECT ON public.grades,public.subjects,public.books,public.chapters,public.concepts,public.questions,public.question_options TO anon,authenticated;
COMMIT;
SELECT (SELECT count(*) FROM chapters) chapters, (SELECT count(*) FROM questions WHERE source='Teacher Sathi practice 1') practice_items, (SELECT count(*) FROM question_options) options;"""

if __name__=="__main__": print(render())
