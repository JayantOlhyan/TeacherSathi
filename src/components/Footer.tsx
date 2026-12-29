"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { Accessibility, X } from "lucide-react";
import { Wordmark } from "./Navbar";

const settings = ["light_mode", "high_contrast", "large_text", "readable_font", "highlight_links", "text_to_speech"] as const;
type Setting = typeof settings[number];
const key = "teachersathi-reading";
export default function Footer({signedIn = false}: {signedIn?:boolean}) {
  const t = useTranslations("Footer");
  const hi = useLocale() === "hi";
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Setting[]>([]);
  function apply(values:Setting[]) {
    document.documentElement.dataset.reading = values.join(" ");
    setActive(values);
    try { localStorage.setItem(key,values.join(" ")); } catch { /* Session-only preferences. */ }
  }
  useEffect(()=>{
    try {
      const list = localStorage.getItem(key)?.split(" ") ?? [];
      apply(settings.filter(k=>list.includes(k)));
    } catch { /* Storage may be disabled on a shared display. */ }
  },[]);
  useEffect(()=>{
    if (!active.includes("text_to_speech") || !window.speechSynthesis) return;
    function read(event:MouseEvent) {
      const node = (event.target as HTMLElement).closest<HTMLElement>("p,h1,h2,h3,a,button,summary,label");
      if (!node || !node.innerText || (event.relatedTarget instanceof Node && node.contains(event.relatedTarget))) return;
      const utterance = new SpeechSynthesisUtterance(node.innerText);
      utterance.lang = /[\u0900-\u097F]/.test(node.innerText) ? "hi-IN" : "en-IN";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
    document.addEventListener("mouseover",read);
    return ()=>{document.removeEventListener("mouseover",read); window.speechSynthesis.cancel();};
  },[active]);
  const sections = [
    {title:t("resources"), items:signedIn ? [
      ["/content",hi ? "अध्याय खोजें":"Find a chapter"],["/assistant",hi ? "सहायक":"Guided assistant"],["/dashboard",hi ? "डैशबोर्ड":"Dashboard"]
    ] : [
      ["/best-teaching-platform",hi ? "शिक्षण प्लेटफ़ॉर्म चुनें":"Teaching platform checklist"],
      ["/resources/lesson-plans",hi ? "पाठ योजनाएँ":"NCERT lesson planner"],
      ["/resources/quiz-generator",hi ? "प्रश्नोत्तरी":"AI quiz generator"],
      ["/support/sitemap",hi ? "सभी गाइड":"All teaching guides"]
    ]},
    {title:t("support_heading"), items:[...(signedIn ? [] : [["/about",hi ? "हमारे बारे में":"About TeacherSathi"],["/support",hi ? "आम सवाल":"Common questions"]]),["/support/contact",t("contact_support")],["/pricing",hi ? "योजनाएँ":"Plans"]]},
  ];
  return <footer className="bg-[#14532D] text-[#F8FAFC]">
    <div className="mx-auto w-[90%] max-w-[1440px] py-10 lg:py-14">
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <div className="inline-flex"><Wordmark dark signedIn={signedIn}/></div>
          <p className="mt-3 max-w-sm text-lg leading-relaxed text-[#dceadd]">{hi ? "कक्षा 6 से 10 के लिए अध्याय के अनुसार शिक्षण सामग्री।" : "Classroom materials, organised by chapter for Classes 6–10."}</p>
        </div>
        {sections.map(({title,items})=><div key={title}>
          <h2 className="mb-2 text-lg font-semibold">{title}</h2>
          {items.map(([href,label])=><Link key={href} className="flex min-h-11 w-fit items-center text-[#dceadd] underline-offset-4 hover:underline" href={href}>{label}</Link>)}
        </div>)}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/20 pt-5 text-sm">
        <span className="mr-auto">© {new Date().getFullYear()} TeacherSathi</span>
        <Link className="py-3 hover:underline" href="/privacy">{t("privacy_policy")}</Link>
        <Link className="py-3 hover:underline" href="/terms">{t("terms_of_use")}</Link>
        <button type="button" className="flex min-h-11 items-center gap-2 hover:underline" onClick={()=>dialog.current?.showModal()}><Accessibility size={19}/>{t("access_title")}</button>
      </div>
    </div>
    <dialog ref={dialog} aria-labelledby="reading-title" className="m-auto max-h-[85dvh] w-[92%] max-w-md rounded-2xl bg-white p-6 text-[#14532D] backdrop:bg-black/40">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="reading-title" className="text-xl font-semibold">{t("access_title")}</h2>
        <button type="button" className="grid size-11 place-items-center" aria-label={t("done")} onClick={()=>dialog.current?.close()}><X/></button>
      </div>
      {settings.map(s=><label key={s} className="flex min-h-14 cursor-pointer items-center justify-between gap-3 border-t border-[#dceadd]">
        {t(s)}<input type="checkbox" className="size-5 accent-[#14532D]" checked={active.includes(s)} onChange={e=>apply(e.target.checked ? [...active,s] : active.filter(k=>k!==s))}/>
      </label>)}
      <div className="mt-4 flex justify-between gap-2">
        <button className="underline" type="button" onClick={()=>apply([])}>{t("reset")}</button>
        <button className="min-h-11 rounded-lg bg-[#14532D] px-5 text-white" type="button" onClick={()=>dialog.current?.close()}>{t("done")}</button>
      </div>
    </dialog>
  </footer>;
}
