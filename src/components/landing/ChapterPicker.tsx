"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { NCERT_SYLLABUS } from "@/lib/data/ncertSyllabus";
import { getGuidance } from "@/lib/guidance";

const hindi: Record<string, string> = {
  Mathematics: "गणित", Science: "विज्ञान", English: "अंग्रेज़ी", Hindi: "हिंदी", "Social Science": "सामाजिक विज्ञान",
};
const grades = Object.keys(NCERT_SYLLABUS).sort((a, b) => a.localeCompare(b, "en", {numeric: true}));
const slug = (label: string) => label.toLowerCase().replace(/\s+/g, "-");
const field = "mt-2 block min-h-12 w-full min-w-0 rounded-lg border border-[#afc3b0] bg-white px-3 text-base font-normal text-[#133f29] hover:border-[#20462c]";

export default function ChapterPicker({hi}: {hi:boolean}) {
  const [grade, setGrade] = useState("Class 6");
  const [subject, setSubject] = useState("Mathematics");
  const [chapter, setChapter] = useState(1);
  const courses = NCERT_SYLLABUS[grade];
  const chapters = courses[subject];
  const route = {grade:slug(grade), subject:slug(subject), chapter:"chapter-"+chapter};
  const {links} = getGuidance({...route, prompt:hi ? "पाठ योजना कार्यपत्रक प्रश्नोत्तरी प्रस्तुति" : "lesson plan worksheet quiz presentation"});
  return (
    <div>
      <div className="grid min-w-0 gap-4 font-semibold">
        <fieldset className="min-w-0">
          <legend className="mb-2">{hi ? "कक्षा" : "Class"}</legend>
          <div className="grid grid-cols-5 gap-2">
            {grades.map(name => <button type="button" key={name}
              aria-label={hi ? name.replace("Class","कक्षा") : name}
              aria-pressed={grade === name}
              className={"min-h-11 rounded-lg border text-lg "+(grade === name ? "border-[#FBBF24] bg-[#FBBF24] text-[#1A2E20]" : "border-white/35 bg-white/5 hover:bg-white/15")}
              onClick={()=>{
                setGrade(name);
                if (!NCERT_SYLLABUS[name][subject]) setSubject(Object.keys(NCERT_SYLLABUS[name])[0]);
                setChapter(1);
              }}>{name.replace("Class ","")}</button>)}
          </div>
        </fieldset>
        <label className="min-w-0">
          {hi ? "विषय" : "Subject"}
          <select className={field} value={subject} onChange={e => {
            setSubject(e.target.value);
            setChapter(1);
          }}>
            {Object.keys(courses).map(name => <option key={name} value={name}>{hi ? hindi[name] : name}</option>)}
          </select>
        </label>
        <label className="min-w-0">
          {hi ? "अध्याय" : "Chapter"}
          <select className={field} value={chapter} onChange={e => setChapter(Number(e.target.value))}>
            {chapters.map(item => <option key={item.id} value={item.id}>{item.id}. {hi ? item.hi : item.en}</option>)}
          </select>
        </label>
        <Link className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-[#FBBF24] px-4 text-lg text-[#1A2E20] hover:bg-[#F59E0B]"
          href={`/content/${route.grade}/${route.subject}/${route.chapter}`} prefetch={false}>
          {hi ? "अध्याय खोलें" : "Open chapter"} <ArrowRight size={19} aria-hidden/>
        </Link>
      </div>
      <div aria-live="polite" className="mt-3 flex min-h-11 flex-wrap items-center gap-x-4 text-[15px]">
        {links.length ? <>
          {links.map(({label,href}) => <Link key={href} href={href} prefetch={false}
            className="inline-flex min-h-11 items-center font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-[#FBBF24]">{label}</Link>)}
        </> : <span>{hi ? "इस अध्याय के लिए अभी पाठ योजना या प्रश्नोत्तरी उपलब्ध नहीं है।" : "This chapter does not have a lesson plan or quiz yet."}</span>}
      </div>
    </div>
  );
}
