import Image from "next/image"
import { notFound } from "next/navigation"
import { Link } from "@/i18n/routing"
import { getPack, paper } from "@/lib/teaching"
import { getChapterDetails } from "@/lib/data/chapters"
import { PrintButton, Board } from "./Controls"
import "./print.css"

export const metadata = {title: "Teaching materials", robots: {index: false}}

type Props = {
  params: {grade: string; subject: string; chapter: string}
  searchParams: {view?: string; key?: string}
}

export default function Practice({params, searchParams}: Props) {
  const {grade, subject, chapter} = params
  const pack = getPack(grade,subject,chapter)
  if (!pack) notFound()
  const {lesson: l, questions} = pack
  const {title} = getChapterDetails(grade,subject,chapter)
  const base = `/content/${grade}/${subject}/${chapter}`
  const view = searchParams.view || "lesson"
  const key = searchParams.key === "1"
  const sheets = paper(questions,view)
  const tabs = [
    ["lesson","Lesson plan"],["board","Smartboard"],["revision","Revision"],["bank","Written bank"],
    ["worksheet","Worksheet"],["A","Paper A"],["B","Paper B"],["C","Paper C"]
  ]
  const label = tabs.find(([v]) => v===view)?.[1]
  if (!label) notFound()
  const heading = "mb-2 mt-6 text-lg font-extrabold text-emerald-900"
  const slides = [
    {heading:"Learning goal",lines:[l.objective]},
    {heading:"Key ideas",lines:l.revision.slice(0,2)},
    {heading:"Remember",lines:l.revision.slice(2)},
    {heading:"Try this",lines:[l.example]},
    {heading:"Worked solution",lines:l.steps},
    {heading:"Common mistake",lines:[l.misconception]},
    {heading:"Pair activity",lines:[l.activity]},
    {heading:"Exit question",lines:[l.exit]},
    {heading:"Check your answer",lines:[l.answer]}
  ]
  return <article className="teaching mx-auto max-w-5xl bg-white px-5 py-10 leading-relaxed text-slate-900 sm:px-10">
    <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
      <Link className="font-bold text-emerald-900" href={base}>← Chapter overview</Link>
      <div className="flex flex-wrap items-center gap-5">
        <Link className="font-bold text-emerald-900" href={base+"/quiz"}>Start quiz</Link>
        <a className="font-bold text-emerald-900 underline" href={`/api/teaching/${subject}/${chapter}?grade=${grade}`} download>Download PPTX</a>
        {view!=="board" && <PrintButton/>}
      </div>
    </div>
    <p className="mt-8 text-sm font-bold uppercase tracking-wider text-emerald-800">Teacher Sathi · Class {grade.slice(6)} · {subject} · Chapter {chapter.slice(8)}</p>
    <h1 className="mb-4 mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h1>
    <nav aria-label="Teaching materials" className="mb-6 flex flex-wrap gap-2 print:hidden">
      {tabs.map(([v,name]) => <Link key={v} scroll={false} aria-current={v===view?"page":undefined} href={base+"/practice?view="+v}
        className={"rounded-xl px-4 py-3 text-sm font-bold "+(v===view?"bg-emerald-900 text-white":"bg-slate-100 hover:bg-emerald-100")}>{name}</Link>)}
    </nav>
    {view==="board" && <Board key={base} slides={slides}/>}
    {view==="lesson" && <>
      <h2 className={heading}>40-minute lesson · Learning goal</h2><p>{l.objective}</p>
      <h3 className={heading}>5 min · Recall</h3><p>{l.revision[0]} Ask for an example and have a partner explain why it fits.</p>
      <h3 className={heading}>10 min · Model the method</h3><p>{l.example}</p>
      <ol className="list-decimal pl-6">{l.steps.map(s=><li key={s}>{s}</li>)}</ol>
      <h3 className={heading}>10 min · Pair activity</h3><p>{l.activity}</p>
      <h3 className={heading}>10 min · Independent practice</h3><p>{paper(questions,"worksheet")[0].question}</p>
      <p className="mt-3 font-semibold">Watch for this mistake</p><p>{l.misconception}</p>
      <h3 className={heading}>5 min · Exit ticket</h3><p>{l.exit}</p>
      <details className="mt-3"><summary className="cursor-pointer font-bold">Teacher answers</summary>
        <p>{paper(questions,"worksheet")[0].solution}</p><p>{l.answer}</p></details>
    </>}
    {view==="revision" && <>
      <h2 className={heading}>Four ideas to remember</h2>
      <ul className="list-disc space-y-3 pl-5">{l.revision.map(s=><li key={s}>{s}</li>)}</ul>
      <Image unoptimized className="my-6 w-full rounded-xl border" width={900} height={420} src={`/teaching/${grade==="class-6"?"g6-":""}${subject==="mathematics"?"math":"science"}-${chapter.slice(8)}.svg`} alt={title+" concept diagram"}/>
      <h3 className={heading}>Worked example</h3><p>{l.example}</p>
      <ol className="list-decimal pl-6">{l.steps.map(s=><li key={s}>{s}</li>)}</ol>
      <h3 className={heading}>Common mistake</h3><p>{l.misconception}</p>
      <h3 className={heading}>Self-check</h3><p>{l.exit}</p><details><summary className="cursor-pointer font-bold">Show answer</summary>{l.answer}</details>
    </>}
    {view==="bank" && [2,3,4].map(m=><section key={m}>
      <h2 className={heading}>{m}-mark questions</h2>
      {questions.filter(q=>q.marks===m).map((q,i)=><details key={q.id} className="border-b py-4">
        <summary className="cursor-pointer font-semibold">{i+1}. {q.question}</summary>
        <p className="my-3 whitespace-pre-line">{q.solution}</p>
        <ul className="list-disc pl-6 text-sm text-emerald-900">{q.rubric.map((r,j)=><li key={j}>{r} (1 mark)</li>)}</ul>
      </details>)}
    </section>)}
    {sheets.length>0 && <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-y py-4">
        <h2 className="text-lg font-bold">{label} · {key?"Marking guide":"Student copy"} · {sheets.reduce((a,q)=>a+q.marks,0)} marks</h2>
        <Link className="font-semibold text-emerald-900 underline print:hidden" href={base+"/practice?view="+view+(key?"":"&key=1")}>{key?"Open student copy":"Open marking guide"}</Link>
      </div>
      {!key && <p className="my-5">Name ____________________ &nbsp; Date __________<br/>Attempt all questions. Write your answers on separate paper.</p>}
      {sheets.map((q,i)=><section key={q.id} className="break-inside-avoid border-b py-4">
        <p className="whitespace-pre-line font-semibold">{i+1}. {q.question} [{q.marks}]</p>
        {key && <><p className="my-2 whitespace-pre-line">{q.solution}</p>
          <ol className="list-decimal pl-6 text-sm">{q.rubric.map((r,j)=><li key={j}>{r} (1 mark)</li>)}</ol></>}
      </section>)}
    </>}
  </article>
}
