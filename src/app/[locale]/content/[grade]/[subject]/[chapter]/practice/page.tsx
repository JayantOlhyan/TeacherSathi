import routes from "@/lib/teaching/routes.json"
import { subjectLabel } from "../../../../Library"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft, BookOpen, Download, Play, Sprout } from "lucide-react"
import { Link } from "@/i18n/routing"
import { getPack, paper } from "@/lib/teaching"
import { getChapterDetails } from "@/lib/data/chapters"
import { PrintButton, Board } from "./Controls"
import "./print.css"

export const metadata = {title: "Teaching materials", robots: {index: false}}

type Props = {
  params: {grade: string; subject: string; chapter: string; locale: string}
  searchParams: {view?: string; key?: string}
}

export default function Practice({params, searchParams}: Props) {
  const {grade, subject, chapter} = params
  const hi = params.locale === "hi"
  const language = subject === "hindi" ? "hi" : "en"
  const pack = getPack(grade,subject,chapter)
  if (!pack) notFound()
  const {lesson: l, questions} = pack
  const details = getChapterDetails(grade,subject,chapter)
  const title = hi && details.titleHi ? details.titleHi : details.title
  const course = subjectLabel(subject.split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" "), hi)
  const diagram = routes[`${grade}/${subject}/${chapter}` as keyof typeof routes]
  const base = `/content/${grade}/${subject}/${chapter}`
  const view = searchParams.view || "lesson"
  const key = searchParams.key === "1"
  const sheets = paper(questions,view)
  const tabs = [
    ["lesson","Lesson plan","पाठ योजना"],["board","Smartboard","स्मार्टबोर्ड"],["revision","Revision","पुनरावृत्ति"],["bank","Written bank","प्रश्न बैंक"],
    ["worksheet","Worksheet","कार्यपत्रक"],["A","Paper A","प्रश्नपत्र A"],["B","Paper B","प्रश्नपत्र B"],["C","Paper C","प्रश्नपत्र C"]
  ]
  const label = tabs.find(([v]) => v===view)?.[hi ? 2 : 1]
  if (!label) notFound()
  const heading = "mb-2 mt-7 text-xl font-semibold text-[#14532D] sm:text-2xl"
  const slides = [
    {heading:hi?"सीखने का लक्ष्य":"Learning goal",lines:[l.objective]},
    {heading:hi?"मुख्य बातें":"Key ideas",lines:l.revision.slice(0,2)},
    {heading:hi?"याद रखें":"Remember",lines:l.revision.slice(2)},
    {heading:hi?"प्रयास करें":"Try this",lines:[l.example]},
    {heading:hi?"हल":"Worked solution",lines:l.steps},
    {heading:hi?"सामान्य गलती":"Common mistake",lines:[l.misconception]},
    {heading:hi?"जोड़ी में गतिविधि":"Pair activity",lines:[l.activity]},
    {heading:hi?"अंतिम प्रश्न":"Exit question",lines:[l.exit]},
    {heading:hi?"उत्तर जाँचें":"Check your answer",lines:[l.answer]}
  ]
  const sheet = paper(questions,"worksheet")[0]
  const stages = [
    [5, hi?"याद करें":"Recall", <p key="recall" lang={language}>{l.revision[0]} {language === "hi" ? "एक उदाहरण पूछें और साथी से उसका कारण समझाने को कहें।" : "Ask for an example and have a partner explain why it fits."}</p>],
    [10, hi?"विधि समझाएँ":"Model the method", <div key="model" lang={language}><p>{l.example}</p>
      <ol className="mt-3 list-decimal space-y-1 pl-6 marker:font-semibold">{l.steps.map(s=><li key={s}>{s}</li>)}</ol></div>],
    [10, hi?"जोड़ी में गतिविधि":"Pair activity", <p key="activity" lang={language}>{l.activity}</p>],
    [10, hi?"स्वतंत्र अभ्यास":"Independent practice", <div key="practice"><p lang={language}>{sheet.question}</p>
      <aside className="mt-4 border-l-2 border-[#BE8211] pl-4"><p className="font-semibold">{hi?"इस गलती पर ध्यान दें":"Watch for this mistake"}</p><p lang={language}>{l.misconception}</p></aside></div>],
    [5, hi?"अंतिम प्रश्न":"Exit ticket", <div key="exit"><p lang={language}>{l.exit}</p>
      <details className="mt-3"><summary>{hi?"शिक्षक के लिए उत्तर":"Teacher answers"}</summary>
        <p lang={language}>{sheet.solution}</p><p lang={language}>{l.answer}</p></details></div>]
  ] as const

  return <article className="teaching mx-auto max-w-6xl px-4 pb-16 pt-5 leading-relaxed text-[#182F24] sm:px-8">
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-brand-border pb-4 print:hidden">
      <Link className="inline-flex min-h-11 items-center gap-2 font-medium text-[#14532D] hover:underline" href={base}><ArrowLeft size={18} aria-hidden/>{hi?"अध्याय पर लौटें":"Chapter overview"}</Link>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#14532D] hover:underline" href={base+"/quiz"}><Play size={17} aria-hidden/>{hi?"क्विज़ शुरू करें":"Start quiz"}</Link>
        <a className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#14532D] hover:underline" href={pack.source.url} target="_blank" rel="noopener noreferrer"><BookOpen size={17} aria-hidden/>{hi?"एनसीईआरटी पाठ (PDF)":"NCERT text (PDF)"}</a>
        <a className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#14532D] hover:underline" href={`/api/teaching/${subject}/${chapter}?grade=${grade}`} download><Download size={18} aria-hidden/>{hi?"PPTX डाउनलोड करें":"Download PPTX"}</a>
        {view!=="board" && <PrintButton/>}
      </div>
    </div>
    <p className="mt-7 flex items-center gap-2 text-base font-medium text-[#365C47]"><Sprout aria-hidden size={20} className="print:hidden"/>{hi?"कक्षा":"Class"} {grade.slice(6)} · {course} · {hi?"अध्याय":"Chapter"} {chapter.slice(8)}{hi && language === "en" && " · सामग्री अंग्रेज़ी में"}</p>
    <h1 className="font-editorial mb-6 mt-2 text-3xl font-semibold leading-tight text-[#14532D] sm:text-5xl">{title}</h1>
    <nav aria-label={hi?"शिक्षण सामग्री":"Teaching materials"} className="mb-6 flex flex-wrap gap-1.5 print:hidden">
      {tabs.map(([v,name,hindi]) => <Link key={v} scroll={false} aria-current={v===view?"page":undefined} href={base+"/practice?view="+v}
        className={"inline-flex min-h-11 items-center rounded-lg border px-3 py-2 font-medium "+(v===view?"border-[#14532D] bg-[#14532D] text-white":"border-brand-border bg-white hover:bg-[#E8F3EA]")}>{hi ? hindi : name}</Link>)}
    </nav>
    {view==="board" ? <Board key={base} slides={slides} title={title} language={language}/> : <div className="teaching-paper rounded-2xl border border-brand-border bg-white px-5 py-7 text-[1.125rem] [overflow-wrap:anywhere] sm:px-10 lg:px-16 lg:py-10">
    {view==="lesson" && <>
      <div className="rounded-xl bg-[#E8F3EA] p-5 sm:p-7">
        <h2 className="mb-2 font-semibold text-[#14532D]">{hi?"40 मिनट का पाठ · सीखने का लक्ष्य":"40-minute lesson · Learning goal"}</h2>
        <p lang={language} className="text-xl font-medium leading-snug sm:text-2xl">{l.objective}</p>
      </div>
      {stages.map(([mins, name, body]) => <section key={name} className="grid gap-1 border-b border-brand-border py-6 last:border-0 sm:grid-cols-[7rem_1fr] sm:gap-6">
        <p className="font-semibold tabular-nums text-[#42604E]">{mins} {hi?"मिनट":"min"}</p>
        <div><h3 className="mb-2 text-xl font-semibold text-[#14532D] sm:text-2xl">{name}</h3>{body}</div>
      </section>)}
    </>}
    {view==="revision" && <>
      <h2 className="mb-4 text-2xl font-semibold">{hi?"चार बातें याद रखें":"Four ideas to remember"}</h2>
      <ol lang={language} className="list-decimal space-y-3 pl-6 marker:font-semibold">{l.revision.map(s=><li key={s} className="pl-2">{s}</li>)}</ol>
      <Image unoptimized className="my-6 h-auto w-full rounded-xl border border-brand-border" width={900} height={420} src={`/teaching/${diagram}.svg`} alt={title+" concept diagram"}/>
      <h3 className={heading}>{hi?"हल सहित उदाहरण":"Worked example"}</h3><p lang={language}>{l.example}</p>
      <ol lang={language} className="mt-2 list-decimal pl-6">{l.steps.map(s=><li key={s}>{s}</li>)}</ol>
      <h3 className={heading}>{hi?"सामान्य गलती":"Common mistake"}</h3><p lang={language}>{l.misconception}</p>
      <h3 className={heading}>{hi?"स्वयं जाँचें":"Self-check"}</h3><p lang={language}>{l.exit}</p><details><summary>{hi?"उत्तर देखें":"Show answer"}</summary><p lang={language}>{l.answer}</p></details>
    </>}
    {view==="bank" && [2,3,4].map(m=><section key={m}>
      <h2 className="mb-2 rounded-lg bg-[#E8F3EA] px-4 py-3 text-xl font-semibold">{m}{hi?" अंक के प्रश्न":"-mark questions"}</h2>
      {questions.filter(q=>q.marks===m).map((q,i)=><details key={q.id} lang={language} className="border-b border-brand-border py-3 last:mb-6 last:border-0">
        <summary>{i+1}. {q.question}</summary>
        <p className="my-3 whitespace-pre-line">{q.solution}</p>
        <ul className="list-disc pl-6 text-base text-[#365C47]">{q.rubric.map((r,j)=><li key={j}>{r} (1 mark)</li>)}</ul>
      </details>)}
    </section>)}
    {sheets.length>0 && <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border pb-4">
        <h2 className="text-xl font-semibold">{label} · {key?(hi?"अंक योजना":"Marking guide"):(hi?"विद्यार्थी प्रति":"Student copy")} · {sheets.reduce((a,q)=>a+q.marks,0)} {hi?"अंक":"marks"}</h2>
        <Link className="inline-flex min-h-11 items-center font-semibold text-[#14532D] underline underline-offset-4 print:hidden" href={base+"/practice?view="+view+(key?"":"&key=1")}>{key?(hi?"विद्यार्थी प्रति खोलें":"Open student copy"):(hi?"अंक योजना खोलें":"Open marking guide")}</Link>
      </div>
      {!key && <p className="my-5">{hi?"नाम":"Name"} ____________________ &nbsp; {hi?"दिनांक":"Date"} __________<br/>{hi?"सभी प्रश्नों के उत्तर अलग कागज़ पर लिखें।":"Attempt all questions. Write your answers on separate paper."}</p>}
      {sheets.map((q,i)=><section key={q.id} lang={language} className="break-inside-avoid border-b border-brand-border py-5 last:border-0">
        <p className="whitespace-pre-line font-medium">{i+1}. {q.question} [{q.marks}]</p>
        {key && <><p className="my-2 whitespace-pre-line">{q.solution}</p>
          <ol className="list-decimal pl-6 text-base">{q.rubric.map((r,j)=><li key={j}>{r} (1 mark)</li>)}</ol></>}
      </section>)}
    </>}
    </div>}
  </article>
}
