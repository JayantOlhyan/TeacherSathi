"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import { Atom, BookOpen, ChevronRight, Earth, Languages, Ruler, Search } from "lucide-react";

type Book = {
  subject:string; name:string; hindi:string;
  chapters:{id:number;en:string;hi:string;quiz:boolean;pack:boolean;qa:boolean;video:boolean}[];
};
const icons: Record<string,typeof BookOpen> = {Mathematics:Ruler, Science:Atom, "Social Science":Earth, Hindi:Languages, English:BookOpen};

export default function Directory({books, grade, subject, hi}: {
  books:Book[];grade:string;subject?:string;hi:boolean;
}) {
  const [query,setQuery] = useState("");
  const [kind,setKind] = useState("");
  const labels = {
    pack:hi?"शिक्षण सामग्री":"Teaching pack", quiz:hi?"प्रश्नोत्तरी":"Quiz",
    video:hi?"वीडियो":"Video", qa:hi?"प्रश्न उत्तर":"Q&A",
  };
  const keys = Object.keys(labels) as (keyof typeof labels)[];
  const search = query.trim().toLowerCase().replace(/[०-९]/g,n=>String(n.charCodeAt(0)-2406));
  const showBooks = !search && !kind && !subject;
  const rows = books.filter(b=>!subject||b.subject===subject).flatMap(book=>book.chapters
    .filter(c=>(!kind || keys.some(k=>k===kind && c[k])) &&
      (search===String(c.id) || [book.name,book.hindi,c.en,c.hi].some(s=>s.toLowerCase().includes(search))))
    .map(c=>({book,c})));
  const searchLabel = hi?"अध्याय का नाम या क्रमांक खोजें":"Search by chapter name or number";

  return <>
    <div className="my-6 flex flex-col gap-3 sm:flex-row">
      <label className="flex min-h-12 flex-1 items-center gap-3 rounded-xl border border-[#b4c4b4] bg-white px-4 focus-within:ring-2 focus-within:ring-[#14532D]">
        <Search aria-hidden size={19}/><span className="sr-only">{searchLabel}</span>
        <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={searchLabel}
          className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none placeholder:text-[#516556]"/>
      </label>
      <select aria-label={hi?"सामग्री का प्रकार":"Resource type"} value={kind} onChange={e=>setKind(e.target.value)}
        className="min-h-12 rounded-xl border border-[#b4c4b4] bg-white px-4 text-base font-medium">
        <option value="">{hi?"सभी प्रकार":"All resources"}</option>
        {keys.map(k=><option value={k} key={k}>{labels[k]}</option>)}
      </select>
    </div>
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-2xl font-semibold" aria-live="polite">
        {showBooks ? (hi?"विषय":"Subjects") : (hi?"अध्याय":"Chapters")}
        <span className="ml-3 text-base font-normal text-[#43574a]">{showBooks?books.length:rows.length}</span>
      </h2>
      {(kind||query) && <button type="button" onClick={()=>{setKind("");setQuery("");}} className="min-h-11 font-semibold underline underline-offset-4">{hi?"फ़िल्टर हटाएँ":"Clear filters"}</button>}
    </div>
    {!rows.length ? <p className="rounded-xl bg-white p-6">{hi?"कोई अध्याय नहीं मिला। दूसरा शब्द या कक्षा चुनें।":"No chapters match. Try another title or class."}</p> :
    <ul className="divide-y divide-[#dce4da] overflow-hidden rounded-xl border border-[#dce4da] bg-white">
      {showBooks ? books.map(book=>{
        const Icon = icons[book.name] || BookOpen;
        return <li key={book.subject}>
          <Link href={`/content/${grade}/${book.subject}`} prefetch={false} className="flex items-center gap-4 p-4 hover:bg-[#E8F3EA] focus-visible:-outline-offset-4 sm:p-5">
            <span className="rounded-xl bg-[#E8F3EA] p-3"><Icon size={24} aria-hidden strokeWidth={1.7}/></span>
            <span className="flex flex-1 flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <span className="text-xl font-semibold">{hi?book.hindi:book.name}<span className="ml-3 hidden font-normal text-[#506456] sm:inline">{hi?book.name:book.hindi}</span></span>
              <span className="tabular-nums text-[#43574a]">{book.chapters.length} {hi?"अध्याय":"chapters"}</span>
            </span>
            <ChevronRight aria-hidden size={20}/>
          </Link>
        </li>;
      }) : rows.map(({book,c})=>{
        const items=keys.filter(k=>c[k]).map(k=>labels[k]);
        const title = hi?c.hi:c.en;
        const alt = hi?c.en:c.hi;
        return <li key={book.subject+c.id}>
          <Link href={`/content/${grade}/${book.subject}/chapter-${c.id}`} prefetch={false}
            className="flex items-center gap-3 px-3 py-5 hover:bg-[#E8F3EA] focus-visible:-outline-offset-4 sm:gap-5 sm:px-6">
            <span className="self-start font-editorial text-xl tabular-nums text-[#436448]">{String(c.id).padStart(2,"0")}</span>
            <span className="flex min-w-0 flex-1 flex-col justify-between gap-2 lg:flex-row lg:items-center">
              <span>
                {!subject && <span className="block text-sm text-[#43574a]">{hi?book.hindi:book.name}</span>}
                <span className="block break-words text-lg font-semibold sm:text-xl">{title}</span>
                {title!==alt && <span className="mt-1 block leading-relaxed text-[#43574a]">{alt}</span>}
              </span>
              <span className="text-sm font-medium leading-relaxed text-[#356145] lg:max-w-[40%] lg:text-right">
                {items.join("  ·  ") || (hi?"केवल पाठ्यक्रम":"Syllabus only")}
              </span>
            </span>
            <ChevronRight aria-hidden size={20}/>
          </Link>
        </li>;
      })}
    </ul>}
  </>;
}
