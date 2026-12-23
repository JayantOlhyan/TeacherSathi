"use client";

import { restore, steps, type Progress } from "./tour";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import {
  ArrowRight, Bell, BookOpen, ChevronDown, ClipboardCheck, FileText,
  NotebookPen, PenLine, PlayCircle, Files, Timer, Presentation, QrCode, ScrollText, Users,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import ClassroomSessionHeader from "@/components/dashboard/ClassroomSessionHeader";
import SmartboardQRAuthModal from "@/components/auth/SmartboardQRAuthModal";
import ClassroomControlPanel from "@/components/classroom/ClassroomControlPanel";
import { getTeachingContext, setTeachingContext } from "@/lib/context/teachingContext";
import { NCERT_SYLLABUS } from "@/lib/data/ncertSyllabus";
import { quizCount } from "@/lib/data/availableQuizzes";
import { getGuidance } from "@/lib/guidance";

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");
const subjectLabels: Record<string, string> = { mathematics: "गणित", science: "विज्ञान", english: "अंग्रेज़ी", hindi: "हिंदी", "social-science": "सामाजिक विज्ञान" };
const courses = Object.entries(NCERT_SYLLABUS).flatMap(([gradeName, subjects]) =>
  Object.entries(subjects).map(([subjectName, entries]) => {
    const grade = slug(gradeName);
    const subject = slug(subjectName);
    const chapters = entries.map(item => {
      const chapter = "chapter-" + item.id;
      const path = [grade,subject,chapter].join("/");
      const packed = getGuidance({grade,subject,chapter,prompt:"lesson plan"}).links.length > 0;
      return { gradeName, subjectName, grade, subject, chapter, path, packed, item };
    });
    const subjectHi = subjectLabels[subject] ?? subjectName;
    return {name: gradeName + " · " + subjectName, hindi:"कक्षा " + grade.slice(6) + " · " + subjectHi, chapters};
  })
);
const catalogue = courses.flatMap(course => course.chapters);
const available = courses.map(course => ({ ...course, chapters:course.chapters.filter(ch => ch.packed) }))
  .filter(course => course.chapters.length);
const first = catalogue.find(row => row.path === "class-6/mathematics/chapter-1")!;
const secondary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#bdccbc] bg-white px-4 py-2 text-base font-semibold text-[#143e29] hover:bg-[#eff5ec]";

type Session = {sessionId:string; durationMins:number; className:string};
type ClassRow = {id:string; name:string; section?:string};

function Triangles() {
  return (
    <svg aria-hidden viewBox="0 0 204 68" className="hidden w-[18%] max-w-52 shrink-0 text-[#14532D] md:block">
      {[1,2,3,4].map((size, i) => <g key={size}>
        {Array.from({length:size}, (_,row) =>
          Array.from({length:row+1}, (_,col) => (
            <circle key={row+"-"+col} fill="currentColor" r="5.4"
              cx={[9,48,101,171][i] + 16 * (col-row/2)} cy={58 - (size-row-1)*15} />
          )))}
      </g>)}
    </svg>
  );
}

export default function DashboardPage() {
  const hi = useLocale() === "hi";
  const [lesson, setLesson] = useState(first);
  const [recent, setRecent] = useState<typeof first | null>(null);
  const [promoFailed, setPromoFailed] = useState(false);
  const [classes, setClasses] = useState<ClassRow[] | null>(null);
  const [classError, setClassError] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [pair, setPair] = useState(false);
  const [attention, setAttention] = useState(false);
  const timer = useRef<number>();

  useEffect(() => {
    const last = getTeachingContext();
    const match = last && catalogue.find(ch => ch.path === [last.grade,last.subject,last.chapter].join("/") && last.chapterTitle === ch.item.en);
    if (match?.packed) setLesson(match);
    else if (match) setRecent(match);
    setPromoFailed(new URLSearchParams(window.location.search).get("promo") === "unavailable");
    const cancel = new AbortController();
    fetch("/api/classes",{signal:cancel.signal,cache:"no-store"}).then(async response => {
      if (!response.ok) throw new Error();
      const {data} = await response.json();
      if (!Array.isArray(data)) throw new Error();
      setClasses(data.filter(row => row?.name && row.id));
    }).catch(() => { if (!cancel.signal.aborted) setClassError(true); });
    return () => { cancel.abort(); window.clearTimeout(timer.current); };
  }, []);

  function choose(path:string) {
    const next = catalogue.find(ch => ch.path === path && ch.packed);
    if (!next) return;
    setLesson(next);
    if(active>=0)saveTour({path:next.path});
    setRecent(null);
    setTeachingContext(() => ({
      grade:next.grade, gradeName:next.gradeName, subject:next.subject, subjectName:next.subjectName,
      chapter:next.chapter, chapterNumber:next.item.id, chapterTitle:next.item.en,
      chapterTitleHi:next.item.hi, lastAccessedAt:new Date().toISOString(), currentSlide:1,
    }));
  }

  function chime() {
    setAttention(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAttention(false), 2500);
    try {
      const audio = new AudioContext();
      [523.25,659.25].forEach((hz,i) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        const start = audio.currentTime + i * 0.2;
        osc.frequency.value = hz;
        osc.connect(gain);
        gain.connect(audio.destination);
        gain.gain.setValueAtTime(0.15,start);
        gain.gain.exponentialRampToValueAtTime(0.001,start+1.2);
        if (i === 1) osc.onended = () => { void audio.close(); };
        osc.start(start);
        osc.stop(start+1.2);
      });
    } catch { /* The visual cue also works on muted or older panels. */ }
  }

  const {item, grade, subject, chapter, path} = lesson;
  const course = available.find(c => c.chapters.some(row => row.path === path))!;
  const base = "/content/" + path;
  const practice = base + "/practice?view=";
  const count = quizCount(grade, subject, chapter);
  const materials = [
    [BookOpen, "Lesson plan", "पाठ योजना", "40 min", "40 मिनट", "Open", "खोलें", practice+"lesson"],
    [PlayCircle, "Video lesson", "वीडियो पाठ", "YouTube", "YouTube", "Watch", "देखें", base+"/video"],
    [FileText, "Worksheet", "कार्यपत्रक", "9 marks", "9 अंक", "View & print", "देखें व छापें", practice+"worksheet"],
    [ClipboardCheck, "Quiz", "प्रश्नोत्तरी", count + " questions", count + " प्रश्न", "Start", "शुरू करें", base+"/quiz"],
    [Timer, "Timed practice", "समयबद्ध अभ्यास", "30 minutes", "30 मिनट", "Start", "शुरू करें", base+"/test"],
    [Files, "Practice papers", "अभ्यास प्रश्नपत्र", "A · B · C", "A · B · C", "View & print", "देखें व छापें", practice+"A"],
    [Presentation, "Presentation", "प्रस्तुति", "PowerPoint", "पावरपॉइंट", "Download", "डाउनलोड", "/api/teaching/"+subject+"/"+chapter+"?grade="+grade],
    [NotebookPen, "Written questions", "लिखित प्रश्न", "30 questions", "30 प्रश्न", "Open", "खोलें", practice+"bank"],
    [BookOpen, "Questions and answers", "प्रश्न और उत्तर", "Read or present", "पढ़ें या दिखाएँ", "Open", "खोलें", base+"/qa"],
    [ScrollText, "Revision", "पुनरावृत्ति", "Key ideas", "मुख्य बिंदु", "Review", "दोहराएँ", practice+"revision"],
  ] as const;

  const [tour,setTour] = useState<Progress|null>(null);
  const storageKey = useRef("");
  const tip = useRef<HTMLElement>(null);
  const active = tour && !tour.paused && !tour.completed ? tour.step : -1;
  useEffect(()=>{
    let current=true;
    async function start(){
      const {supabase}=await import("@/lib/supabase/client");
      const {data}=await supabase.auth.getSession();
      if (!current) return;
      if (!data.session) throw new Error("Session unavailable");
      storageKey.current="ts:tour:v1:"+data.session.user.id;
      let raw=null;
      try { raw=localStorage.getItem(storageKey.current) } catch { /* memory only */ }
      const saved=restore(raw,catalogue.filter(c=>c.packed).map(c=>c.path),first.path);
      if(raw && !saved.completed && !saved.paused) setLesson(catalogue.find(c=>c.path===saved.path) ?? first);
      setTour(saved);
    }
    start().catch(()=>{if(current)setTour(restore(null,[],first.path))});
    return ()=>{current=false};
  },[]);
  useEffect(()=>{
    if(active<0)return;
    tip.current?.focus({preventScroll:true});
    tip.current?.scrollIntoView({block:"start"});
  },[active]);
  function saveTour(change:Partial<Progress>){
    if(!tour)return;
    const next={...tour,path,...change};
    setTour(next);
    try { if(storageKey.current)localStorage.setItem(storageKey.current,JSON.stringify(next)) } catch { /* storage disabled */ }
  }
  const focusStyle=" ring-2 ring-emerald-600 ring-offset-2 rounded-lg bg-emerald-50";
  const guide = active<0 ? null : (
    <aside ref={tip} tabIndex={-1} aria-labelledby="tour-title" className="scroll-mt-4 rounded-2xl border border-emerald-800/20 bg-white p-4 text-[#163f2c] shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold">{hi?"परिचय":"Dashboard tour"} · {active+1} / {steps.length}</span>
        <button className="min-h-11 underline" onClick={()=>saveTour({paused:true})}>{hi?"अभी छोड़ें":"Skip for now"}</button>
      </div>
      <progress className="block h-1 w-full accent-green-800" value={active+1} max={steps.length} aria-label={hi?"प्रगति":"Tour progress"}/>
      <h2 id="tour-title" className="mt-4 text-2xl font-semibold">{steps[active][hi?1:0]}</h2>
      <p className="my-2 max-w-2xl leading-relaxed">{steps[active][hi?3:2]}</p>
      {active===1 && <label className="my-4 block font-medium">{hi?"कक्षा और विषय":"Class and subject"}
        <select className="mt-2 block min-h-12 w-full max-w-md rounded-lg border border-green-800 bg-white px-3" value={course.name}
          onChange={e=>{const row=available.find(c=>c.name===e.target.value)?.chapters[0];if(row)choose(row.path)}}>
          {available.map(c=><option key={c.name} value={c.name}>{hi?c.hindi:c.name}</option>)}
        </select></label>}
      <div className="mt-4 flex flex-wrap gap-3">
        {active>0 && <button className={secondary} onClick={()=>saveTour({step:active-1})}>{hi?"पीछे":"Back"}</button>}
        <button className="min-h-11 rounded-lg bg-[#14532D] px-5 font-semibold text-white hover:bg-green-900" onClick={()=>{
          if(active===1)choose(path);
          saveTour(active===6?{completed:true}:{step:active+1})
        }}>{active===6?(hi?"परिचय समाप्त करें":"Finish tour"):active===0?(hi?"शुरू करें":"Get started"):(hi?"आगे":"Next")}</button>
      </div>
    </aside>
  );

  return (
    <div className="mx-auto max-w-[1400px] space-y-7 pb-10">
      {tour && active<0 && <div className="flex flex-wrap gap-3">
        {tour.paused && !tour.completed && <button className={secondary} onClick={()=>{choose(tour.path);saveTour({paused:false,path:tour.path})}}>{hi?"परिचय जारी रखें":"Resume tour"}</button>}
        <button className="min-h-11 font-semibold text-green-900 underline" onClick={()=>saveTour({step:0,paused:false,completed:false})}>{hi?"परिचय फिर देखें":"Replay tour"}</button>
      </div>}
      {[0,1,2,6].includes(active) && guide}
      {promoFailed && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-amber-950">
        {hi ? "आजीवन सदस्यता की पुष्टि नहीं हुई। " : "We couldn’t confirm your lifetime access. "}
        <Link href="/support/contact" className="underline">{hi ? "सहायता लें" : "Contact support"}</Link>
      </p>}
      {session && <>
        <ClassroomSessionHeader sessionId={session.sessionId} initialMinutes={session.durationMins}
          classNameTitle={session.className} onEndSession={() => setSession(null)}/>
        <ClassroomControlPanel sessionId={session.sessionId} onSessionEnded={() => setSession(null)}/>
      </>}
      {recent && <Link href={"/content/"+recent.path} className="inline-flex min-h-11 items-center gap-2 text-[#164d31] underline underline-offset-4">
        {hi ? "फिर से खोलें · "+recent.item.hi : "Reopen · "+recent.item.en}<ArrowRight size={18} aria-hidden />
      </Link>}

      <section aria-labelledby="lesson-title" className="flex flex-col gap-5 rounded-2xl bg-[#e6f1df] p-5 text-[#153f2a] md:flex-row md:items-center sm:p-7 xl:p-9">
        <div className="min-w-0 flex-1">
          <label className="relative inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg font-semibold hover:underline focus-within:outline focus-within:outline-2 focus-within:outline-[#164d31]">
            <span>{hi ? course.hindi : course.name}</span><ChevronDown size={18} aria-hidden/>
            {active===2 && <span aria-hidden className={"pointer-events-none absolute inset-0"+focusStyle+" !bg-transparent"}/>}
            <select className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label={hi ? "पाठ बदलें" : "Change lesson"}
              value={path} onChange={event => choose(event.target.value)}>
              {available.map(group => <optgroup key={group.name} label={hi ? group.hindi : group.name}>
                {group.chapters.map(ch => <option key={ch.path} value={ch.path}>{ch.item.id}. {hi ? ch.item.hi : ch.item.en}</option>)}
              </optgroup>)}
            </select>
          </label>
          <h2 id="lesson-title" aria-live="polite" className="my-2 text-balance text-3xl font-bold leading-tight text-[#19251e] sm:text-4xl xl:text-[40px]">
            {hi ? item.hi : item.en}
          </h2>
          <p className="text-base text-[#36493c] sm:text-lg">{hi ? "अध्याय "+item.id+" · 40 मिनट" : "Chapter "+item.id+" · 40 min"}</p>
        </div>
        {path === first.path && <Triangles />}
        <div className="shrink-0 md:border-l md:border-[#b9cfb1] md:py-3 md:pl-5 xl:pl-8">
          <Link onClick={()=>{if(active===6)saveTour({completed:true})}} href={practice+"board"} className={(active===6?"ring-4 ring-amber-400 ring-offset-2 ":"")+"flex min-h-14 items-center justify-center gap-3 rounded-xl bg-[#14532D] px-6 py-3 text-lg font-semibold text-white hover:bg-[#205c3d]"}>
            {hi ? "कक्षा शुरू करें" : "Start class"} <ArrowRight aria-hidden size={20}/>
          </Link>
        </div>
      </section>

      {(active===3 || active===4) && guide}
      <section aria-labelledby="materials-title">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
          <h2 id="materials-title" className="text-2xl font-semibold sm:text-[28px]">{hi ? "पाठ की सामग्री" : "Lesson materials"}</h2>
          <Link className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#14532D] hover:underline" href={base}>
            {hi ? "पूरा अध्याय" : "Chapter overview"} <ArrowRight size={18} aria-hidden/>
          </Link>
        </div>
        <ul className="divide-y divide-[#dfe5db] border-y border-[#dfe5db]">
          {materials.map(([Icon,en,hindi,detail,detailHi,action,actionHi,href]) => {
            const text = hi ? actionHi : action;
            const title = hi ? hindi : en;
            const label = text+" · "+title;
            const style = secondary+" col-start-3 row-span-2 row-start-1 sm:row-span-1 sm:min-w-32 justify-self-end";
            const lit=active===3?["Lesson plan","Video lesson","Presentation"].includes(en):active===4 && ["Worksheet","Quiz"].includes(en);
            return <li key={en} className={(lit?focusStyle+" ":"")+"grid grid-cols-[auto_1fr_auto] items-center gap-x-3 py-3.5 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_auto] sm:px-3"}>
              <div className="col-span-2 flex items-center gap-3 text-base font-semibold sm:col-span-1 sm:text-lg">
                <Icon className="shrink-0 text-[#31553c]" size={22} strokeWidth={1.7} aria-hidden />{title}
              </div>
              <span className="col-span-2 pl-[34px] text-sm text-[#49574e] sm:col-span-1 sm:pl-0 sm:text-base">{hi ? detailHi : detail}</span>
              {href.startsWith("/api/") ? <a className={style} aria-label={label} href={href} download>{text}</a>
                : <Link className={style} aria-label={label} href={href} prefetch={false}>{text}</Link>}
            </li>;
          })}
        </ul>
      </section>

      {active===5 && guide}
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">{hi ? "कक्षा के उपकरण" : "Classroom tools"}</h2>
        <div className="flex flex-wrap gap-3">
          <Link className={secondary} href="/dashboard/whiteboard"><PenLine size={19} aria-hidden/>{hi ? "व्हाइटबोर्ड" : "Whiteboard"}</Link>
          <button type="button" className={secondary} onClick={chime}><Bell size={19} aria-hidden/>{hi ? "ध्यान घंटी" : "Attention bell"}</button>
          {!session && <button type="button" className={secondary+(active===5?focusStyle:"")} onClick={() => setPair(true)}><QrCode size={19} aria-hidden/>{hi ? "बोर्ड जोड़ें · कक्षा 8 विज्ञान (बीटा)" : "Pair board · Class 8 Science (beta)"}</button>}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">{hi ? "मेरी कक्षाएँ" : "My classes"}</h2>
        {classError ? <p role="status">{hi ? "कक्षाएँ लोड नहीं हुईं।" : "Classes could not be loaded."}</p>
          : classes === null ? <p role="status">{hi ? "कक्षाएँ खुल रही हैं…" : "Loading classes…"}</p>
          : classes.length === 0 ? <p>{hi ? "अभी कोई कक्षा नहीं जुड़ी है।" : "No classes linked yet."}</p>
          : <ul>{classes.map(row => <li key={row.id}>
              <Link className="inline-flex min-h-12 items-center gap-2 font-semibold text-[#14532D] hover:underline" href={"/dashboard/classes?classId="+encodeURIComponent(row.id)}>
                <Users size={18} aria-hidden/>{row.name}{row.section && " · "+row.section}
              </Link></li>)}</ul>}
        <Link href="/dashboard/classes" className={secondary}>{hi ? "कक्षाएँ प्रबंधित करें" : "Manage classes"}<ArrowRight size={18} aria-hidden/></Link>
      </section>
      {attention && <div role="status" className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-[#14532D] px-6 text-center text-5xl font-bold text-white sm:text-7xl">
        {hi ? "कृपया ध्यान दें" : "Attention, please"}
      </div>}
      {pair && <SmartboardQRAuthModal isOpen onClose={() => setPair(false)} onSuccess={setSession}/>}
    </div>
  );
}
