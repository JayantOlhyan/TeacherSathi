'use client';

import { useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { FileText, Users, Check, ArrowRight, BookOpen, ClipboardList, Files, Presentation, RotateCcw } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { NCERT_SYLLABUS } from '@/lib/data/ncertSyllabus';
import { getGuidance } from '@/lib/guidance';

const tasks = [
  ['Quiz', 'क्विज़', ClipboardList],
  ['Worksheet', 'कार्यपत्रक', Files],
  ['Lesson plan', 'पाठ योजना', BookOpen],
  ['Revision', 'पुनरावृत्ति', RotateCcw],
  ['Presentation', 'प्रस्तुति', Presentation],
  ['Practice paper', 'अभ्यास प्रश्नपत्र', FileText],
  ['Activity', 'गतिविधि', Users],
] as const;

const subjectNames: Record<string, string> = {
  Mathematics: 'गणित', Science: 'विज्ञान', Hindi: 'हिंदी', English: 'अंग्रेज़ी', 'Social Science': 'सामाजिक विज्ञान',
};
const slug = (name: string) => name.toLowerCase().replace(/\s+/g, '-');
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#103D28]';
const field = 'mt-2 block min-h-12 w-full min-w-0 rounded-lg border border-[#87978A] bg-white px-3 py-2 text-base font-normal text-[#17291E] ' + focus;

export default function GuidedAssistant() {
  const hi = useLocale() === 'hi';
  const [grade, setGrade] = useState('Class 6');
  const [subject, setSubject] = useState('Mathematics');
  const [chapter, setChapter] = useState(1);
  const [task, setTask] = useState(0);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<ReturnType<typeof getGuidance> | null>(null);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const subjects = NCERT_SYLLABUS[grade];
  const chapters = subjects[subject];
  const current = chapters.find(item => item.id === chapter) ?? chapters[0];

  function selectCourse(nextGrade: string, nextSubject: string) {
    const courses = NCERT_SYLLABUS[nextGrade];
    const name = courses[nextSubject]?.length ? nextSubject : Object.keys(courses).find(key => courses[key].length)!;
    setGrade(nextGrade);
    setSubject(name);
    setChapter(courses[name][0].id);
    setResult(null);
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-3 py-6 text-[#17291E] sm:px-6 sm:py-10" aria-labelledby="guide-title">
      <header className="relative isolate overflow-hidden rounded-t-2xl border border-b-0 border-[#D0DDCA] bg-[#E7F1DF] px-5 py-6 sm:px-8 sm:py-8">
        <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 hidden w-[28%] bg-[url('/jungle-bg.webp')] bg-cover bg-center opacity-80 [mask-image:linear-gradient(to_right,transparent,black_85%)] md:block" />
        <div className="md:w-[76%]">
          <p className="mb-2 flex items-center gap-2 text-base font-medium text-[#385C42]">
            <BookOpen size={20} aria-hidden />{hi ? 'शिक्षण सामग्री · कक्षा ६–१०' : 'Resource finder · Classes 6–10'}
          </p>
          <h1 id="guide-title" className="text-balance font-editorial text-3xl font-semibold leading-tight text-[#103D28] sm:text-[2.625rem]">
            {hi ? 'आज क्या पढ़ाना है?' : 'What are you teaching today?'}
          </h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-[#344D3B]">
            {hi ? 'अध्याय चुनें और उसके लिए उपलब्ध सामग्री ढूँढें।' : 'Choose a chapter to find teaching materials for your class.'}
          </p>
        </div>
      </header>
      <form className="space-y-6 rounded-b-2xl border border-[#D0DDCA] bg-white p-5 sm:p-8"
        onChange={() => setResult(null)}
        onSubmit={event => {
          event.preventDefault();
          setResult(getGuidance({
            grade: slug(grade), subject: slug(subject), chapter: 'chapter-' + current.id,
            prompt: prompt.trim() || tasks[task][hi ? 1 : 0].toLowerCase(),
          }));
          requestAnimationFrame(() => resultTitle.current?.focus());
        }}>
        <div className="flex flex-wrap gap-3 sm:gap-4">
          <label className="min-w-0 flex-[1_1_7rem] font-semibold">{hi ? 'कक्षा' : 'Class'}
            <select className={field} value={grade} onChange={event => selectCourse(event.target.value, subject)}>
              {[6, 7, 8, 9, 10].map(n => <option key={n} value={'Class ' + n}>{hi ? 'कक्षा ' : 'Class '}{n}</option>)}
            </select>
          </label>
          <label className="min-w-0 flex-[2_1_10rem] font-semibold">{hi ? 'विषय' : 'Subject'}
            <select className={field} value={subject} onChange={event => selectCourse(grade, event.target.value)}>
              {Object.keys(subjects).filter(name => subjects[name].length).map(name =>
                <option key={name} value={name}>{hi ? subjectNames[name] ?? name : name}</option>)}
            </select>
          </label>
          <label className="min-w-0 flex-[4_1_20rem] font-semibold">{hi ? 'अध्याय' : 'Chapter'}
            <select className={field} value={current.id} onChange={event => setChapter(Number(event.target.value))}>
              {chapters.map(item => <option key={item.id} value={item.id}>{item.id}. {hi ? item.hi : item.en}</option>)}
            </select>
          </label>
        </div>
        <fieldset className="min-w-0">
          <legend className="mb-3 font-semibold">{hi ? 'सामग्री चुनें' : 'Choose a resource'}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))]">
            {tasks.map(([en, hindi, Icon], i) => (
              <label key={en} className="relative min-w-0 cursor-pointer">
                <input className="peer sr-only" type="radio" name="resource" checked={!prompt.trim() && task === i}
                  onChange={() => { setTask(i); setPrompt(''); }} />
                <span className="flex h-full min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-center sm:flex-row sm:justify-start sm:gap-2 sm:text-left border border-[#ADBEA9] bg-white px-2 py-2 text-base font-medium text-[#103D28] hover:border-[#103D28] peer-checked:border-[#103D28] peer-checked:bg-[#E7F1DF] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#103D28] sm:px-3">
                  <Icon className="shrink-0" size={19} aria-hidden="true" /><span className="min-w-0 [overflow-wrap:anywhere]">{hi ? hindi : en}</span>
                  {!prompt.trim() && task === i && <Check aria-hidden className="absolute right-2 top-2 ml-auto shrink-0 sm:static" size={16} />}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block font-semibold">
          {hi ? 'या अपना सवाल लिखें (वैकल्पिक)' : 'Or ask in English or Hindi (optional)'}
          <textarea className={field} rows={2} dir="auto" maxLength={600} value={prompt}
            placeholder={hi ? 'इस अध्याय का कार्यपत्रक कहाँ मिलेगा?' : 'Where can I find a worksheet for this chapter?'}
            onChange={event => setPrompt(event.target.value)} />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-sm leading-relaxed text-[#485C4C]">
            {hi ? 'आपका सवाल इसी डिवाइस पर रहता है।' : 'Your question stays on this device.'}
          </p>
          <button className={'inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-lg bg-[#103D28] px-6 py-3 font-semibold text-white hover:bg-[#1A5135] sm:w-auto ' + focus} type="submit">
            {hi ? 'सामग्री खोजें' : 'Find resources'} <ArrowRight size={19} aria-hidden="true" />
          </button>
        </div>
      </form>
      <div aria-live="polite" aria-atomic="true">
        {result && <div className="mt-5 rounded-2xl border border-[#D0DDCA] bg-[#FAF8F2] p-5 sm:p-8">
          <h2 ref={resultTitle} tabIndex={-1} className="scroll-mt-28 text-2xl font-semibold text-[#103D28]">{hi ? current.hi : current.en}</h2>
          <p dir="auto" className="mt-2 whitespace-pre-line break-words leading-7">{result.message}</p>
          {result.links.length > 0 && <ul className="mt-4 space-y-2">
            {result.links.map(({href, label}) => <li key={href + label}>
              <Link href={href} className={'flex min-h-14 items-center justify-between gap-4 rounded-lg border border-[#ADBEA9] bg-white px-4 py-3 font-semibold text-[#103D28] hover:bg-[#E7F1DF] ' + focus}>
                {label}<ArrowRight className="shrink-0" size={18} aria-hidden="true" />
              </Link>
            </li>)}
          </ul>}
        </div>}
      </div>
    </section>
  );
}
