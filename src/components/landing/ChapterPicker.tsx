"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { NCERT_SYLLABUS } from "@/lib/data/ncertSyllabus";
import { getGuidance } from "@/lib/guidance";

const hindi: Record<string, string> = {
  Mathematics: "गणित", Science: "विज्ञान", English: "अंग्रेज़ी", Hindi: "हिंदी", "Social Science": "सामाजिक विज्ञान",
};
const slug = (label: string) => label.toLowerCase().replace(/\s+/g, "-");
const field = "mt-2 block min-h-14 w-full rounded-lg border border-[#afc3b0] bg-white px-3 text-lg font-normal text-[#133f29] hover:border-[#20462c]";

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
      <div className="grid gap-5 font-semibold sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_2.1fr_auto] lg:items-end">
        <label className="min-w-0">
          {hi ? "कक्षा" : "Class"}
          <select className={field} value={grade} onChange={e => {
            setGrade(e.target.value);
            setChapter(1);
          }}>
            {Object.keys(NCERT_SYLLABUS).map(name => <option key={name} value={name}>{hi ? name.replace("Class","कक्षा") : name}</option>)}
          </select>
        </label>
        <label className="min-w-0">
          {hi ? "विषय" : "Subject"}
          <select className={field} value={subject} onChange={e => {
            setSubject(e.target.value);
            setChapter(1);
          }}>
            {Object.keys(courses).map(name => <option key={name} value={name}>{hi ? hindi[name] : name}</option>)}
          </select>
        </label>
        <label className="min-w-0 sm:col-span-2 lg:col-span-1">
          {hi ? "अध्याय" : "Chapter"}
          <select className={field} value={chapter} onChange={e => setChapter(Number(e.target.value))}>
            {chapters.map(item => <option key={item.id} value={item.id}>{item.id}. {hi ? item.hi : item.en}</option>)}
          </select>
        </label>
        <Link className="inline-flex min-h-14 items-center justify-center gap-3 rounded-lg bg-[#14532D] px-6 text-lg text-white hover:bg-[#215840] sm:col-span-2 lg:col-span-1"
          href={`/content/${route.grade}/${route.subject}/${route.chapter}`} prefetch={false}>
          {hi ? "अध्याय खोलें" : "Open chapter"} <ArrowRight size={19} aria-hidden/>
        </Link>
      </div>
      <div aria-live="polite" className="mt-5 flex min-h-11 flex-wrap items-center gap-x-6 text-base">
        {links.length ? <>
          <span className="text-[#45634c]">{hi ? "सीधे खोलें" : "Jump straight to"}</span>
          {links.map(({label,href}) => <Link key={href} href={href} prefetch={false}
            className="inline-flex min-h-11 items-center font-semibold underline decoration-green-900/50 underline-offset-4 hover:decoration-green-950">{label}</Link>)}
        </> : <span>{hi ? "इस अध्याय के लिए अभी पाठ योजना या प्रश्नोत्तरी उपलब्ध नहीं है।" : "This chapter does not have a lesson plan or quiz yet."}</span>}
      </div>
    </div>
  );
}
