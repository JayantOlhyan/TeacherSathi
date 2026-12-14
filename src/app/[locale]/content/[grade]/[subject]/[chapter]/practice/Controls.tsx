"use client"

import { useState } from "react"

export function PrintButton() {
  return <button className="rounded-xl bg-emerald-900 px-5 py-3 font-bold text-white" onClick={() => window.print()}>Print or save PDF</button>
}

export function Board({ slides }: { slides: { heading: string; lines: string[] }[] }) {
  const [index, setIndex] = useState(0)
  const slide = slides[index]
  return <section className="flex min-h-[55vh] flex-col justify-between gap-8 rounded-3xl bg-emerald-950 p-6 text-white sm:p-12" aria-label="Classroom presentation">
    <div aria-live="polite">
      <p className="mb-8 font-bold text-emerald-200">{index + 1} / {slides.length} · {slide.heading}</p>
      {slide.lines.map((line, i) => <p key={i} className="mb-5 text-2xl font-semibold leading-snug lg:text-4xl">{line}</p>)}
    </div>
    <div className="flex justify-between gap-4">
      <button className="rounded-xl border px-5 py-3 disabled:opacity-40" disabled={!index} onClick={() => setIndex(index-1)}>Previous</button>
      <button className="rounded-xl bg-white px-6 py-3 font-bold text-emerald-950" onClick={() => setIndex((index+1)%slides.length)}>{index === slides.length-1 ? "Restart" : "Next"}</button>
    </div>
  </section>
}
