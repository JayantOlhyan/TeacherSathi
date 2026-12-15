"use client"

import { useEffect, useRef, useState } from "react"
import { useLocale } from "next-intl"
import { ArrowLeft, ArrowRight, Maximize, Minimize, Printer, RotateCcw } from "lucide-react"

export function PrintButton() {
  const hi = useLocale() === "hi"
  return <button className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 font-semibold text-white hover:bg-brand" onClick={() => window.print()}>
    <Printer size={18} aria-hidden />{hi ? "प्रिंट या PDF" : "Print or save PDF"}
  </button>
}

export function Board({ slides, title, language }: { language: string; slides: { heading: string; lines: string[] }[]; title: string }) {
  const hi = useLocale() === "hi"
  const [index, setIndex] = useState(0)
  const [full, setFull] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const board = useRef<HTMLElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const slide = slides[index]
  const last = slides.length - 1
  const isLarge = full || expanded

  useEffect(() => {
    const onFullscreen = () => setFull(document.fullscreenElement === board.current)
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return
      const target = e.target as HTMLElement
      if (target.isContentEditable || target.closest("input,textarea,select,dialog,[role=dialog]")) return
      if (e.key === "Escape" && expanded) setExpanded(false)
      else if (e.key === "ArrowRight" || e.key === "PageDown") setIndex(i => Math.min(i + 1, last))
      else if (e.key === "ArrowLeft" || e.key === "PageUp") setIndex(i => Math.max(i - 1, 0))
      else return
      e.preventDefault()
    }
    document.addEventListener("fullscreenchange", onFullscreen)
    window.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreen)
      window.removeEventListener("keydown", onKey)
    }
  }, [last, expanded])

  useEffect(() => {
    if (content.current) content.current.scrollTop = 0
  }, [index])

  async function toggleScreen() {
    if (expanded) { setExpanded(false); return }
    if (document.fullscreenElement === board.current) {
      await document.exitFullscreen().catch(() => setFull(false))
      return
    }
    try {
      await board.current?.requestFullscreen()
    } catch {
      // Embedded viewers or iOS may only allow the browser-window layout.
      setExpanded(true)
    }
  }

  const extend = isLarge ? (hi ? "पूर्ण स्क्रीन बंद करें" : "Exit full screen") : (hi ? "पूर्ण स्क्रीन" : "Full screen")
  return <section ref={board} className={"flex flex-col bg-[#1A2E20] text-white " + (isLarge ? "fixed inset-0 z-[9999] h-[100dvh] w-full" : "min-h-[58vh] rounded-2xl")}
    aria-label={hi ? "कक्षा प्रस्तुति" : "Classroom presentation"}>
    <div className="flex items-center justify-between gap-4 border-b border-white/20 px-5 py-3 sm:px-9">
      <p className="min-w-0 truncate text-lg font-medium text-[#E8F3EA]">{title}</p>
      <button className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg px-3 hover:bg-white/10" type="button" onClick={toggleScreen} aria-label={extend} aria-pressed={isLarge}>
        {isLarge ? <Minimize aria-hidden/> : <Maximize aria-hidden/>}<span className="hidden sm:inline">{extend}</span>
      </button>
    </div>
    <div ref={content} tabIndex={0} aria-live="polite" aria-atomic="true" className="flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-[90rem] flex-col justify-center gap-5 px-5 py-8 sm:p-10 lg:p-14">
        <h2 className="flex items-center gap-4 text-xl font-semibold text-[#FFDA79] lg:text-3xl">
          <span className="tabular-nums text-[#E8F3EA]">{index + 1} / {slides.length}</span>
          <span>{slide.heading}</span>
        </h2>
        {slide.lines.map((line, i) => <p key={i} lang={language} className={"whitespace-pre-line font-medium leading-snug [overflow-wrap:anywhere] " + (isLarge ? "text-[clamp(1.625rem,3.35vw,4rem)]" : "text-[clamp(1.5rem,2.6vw,2.5rem)]")}>{line}</p>)}
      </div>
    </div>
    <div className="flex items-center justify-between gap-2 border-t border-white/20 px-4 py-4 sm:px-9">
      <button type="button" aria-keyshortcuts="ArrowLeft PageUp" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/50 px-3 text-lg font-medium hover:bg-white/10 disabled:opacity-50 sm:px-6" disabled={!index} onClick={() => setIndex(index-1)}>
        <ArrowLeft size={20} aria-hidden/>{hi ? "पिछला" : "Previous"}
      </button>
      <span className="hidden text-base text-[#E8F3EA] md:block">{hi ? "स्लाइड बदलें  ←  →" : "Use ← and → to change slides"}</span>
      <button type="button" aria-keyshortcuts={index < last ? "ArrowRight PageDown" : undefined} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#F8FAFC] px-4 text-lg font-semibold text-[#14532D] hover:bg-[#E8F3EA] sm:px-6" onClick={() => setIndex((index+1)%slides.length)}>
        {index === last ? <>{hi ? "फिर से" : "Restart"}<RotateCcw size={20} aria-hidden/></> : <>{hi ? "अगला" : "Next"}<ArrowRight size={20} aria-hidden/></>}
      </button>
    </div>
  </section>
}
