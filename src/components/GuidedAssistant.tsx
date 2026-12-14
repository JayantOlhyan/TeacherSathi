'use client';

import { useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { FileText, Users, ArrowRight, BookOpen, ClipboardList, Files, Presentation, RotateCcw } from 'lucide-react';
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
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand';
const field = 'mt-2 block min-h-12 w-full rounded-xl border border-stone-400 bg-white px-3 py-2 text-base font-normal text-brand-dark ' + focus;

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
    <section className="mx-auto w-full max-w-4xl px-4 py-12 text-brand-dark sm:px-8" aria-labelledby="guide-title">
      <p className="mb-3 text-sm font-semibold text-brand">{hi ? 'शिक्षक साथी · कक्षा ६–१०' : 'Teacher Sathi · Classes 6–10'}</p>
      <h1 id="guide-title" className="text-3xl font-bold tracking-tight sm:text-5xl">
        {hi ? 'आज क्या पढ़ाना है?' : 'What are you teaching today?'}
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-stone-700">
        {hi ? 'अध्याय और काम चुनें। यह सहायक इसी डिवाइस पर उपलब्ध संसाधनों के लिंक खोजता है।' : 'Choose a chapter and a task to find matching teaching resources. Your question stays on this device.'}
      </p>
      <form className="mt-7 space-y-7 rounded-3xl border border-brand-border bg-white p-5 shadow-sm sm:p-8"
        onChange={() => setResult(null)}
        onSubmit={event => {
          event.preventDefault();
          setResult(getGuidance({
            grade: slug(grade), subject: slug(subject), chapter: 'chapter-' + current.id,
            prompt: prompt.trim() || tasks[task][hi ? 1 : 0].toLowerCase(),
          }));
          requestAnimationFrame(() => resultTitle.current?.focus());
        }}>
        <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
          <label className="min-w-0 font-semibold">{hi ? 'कक्षा' : 'Class'}
            <select className={field} value={grade} onChange={event => selectCourse(event.target.value, subject)}>
              {[6, 7, 8, 9, 10].map(n => <option key={n} value={'Class ' + n}>{hi ? 'कक्षा ' : 'Class '}{n}</option>)}
            </select>
          </label>
          <label className="min-w-0 font-semibold">{hi ? 'विषय' : 'Subject'}
            <select className={field} value={subject} onChange={event => selectCourse(grade, event.target.value)}>
              {Object.keys(subjects).filter(name => subjects[name].length).map(name =>
                <option key={name} value={name}>{hi ? subjectNames[name] ?? name : name}</option>)}
            </select>
          </label>
          <label className="min-w-0 font-semibold sm:col-span-2">{hi ? 'अध्याय' : 'Chapter'}
            <select className={field} value={current.id} onChange={event => setChapter(Number(event.target.value))}>
              {chapters.map(item => <option key={item.id} value={item.id}>{item.id}. {hi ? item.hi : item.en}</option>)}
            </select>
          </label>
        </div>
        <fieldset className="min-w-0">
          <legend className="mb-3 font-semibold">{hi ? 'सामग्री चुनें' : 'Choose a resource'}</legend>
          <div className="flex flex-wrap gap-2">
            {tasks.map(([en, hindi, Icon], i) => (
              <label key={en} className="cursor-pointer">
                <input className="peer sr-only" type="radio" name="resource" checked={!prompt.trim() && task === i}
                  onChange={() => { setTask(i); setPrompt(''); }} />
                <span className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-brand-300 px-3 text-sm font-medium hover:border-brand peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
                  <Icon size={17} aria-hidden="true" />{hi ? hindi : en}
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
        <button className={'inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-dark sm:w-auto ' + focus} type="submit">
          {hi ? 'सामग्री खोजें' : 'Find resources'} <ArrowRight size={19} aria-hidden="true" />
        </button>
      </form>
      <div aria-live="polite" aria-atomic="true">
        {result && <div className="mt-5 rounded-3xl border border-brand-border bg-brand-50 p-5 sm:p-8">
          <h2 ref={resultTitle} tabIndex={-1} className="scroll-mt-28 text-xl font-semibold">{hi ? current.hi : current.en}</h2>
          <p dir="auto" className="mt-2 whitespace-pre-line break-words leading-7">{result.message}</p>
          {result.links.length > 0 && <ul className="mt-4 space-y-2">
            {result.links.map(({href, label}) => <li key={href + label}>
              <Link href={href} className={'flex min-h-12 items-center justify-between gap-4 rounded-xl border border-brand-border bg-white px-4 py-3 font-semibold text-brand hover:underline ' + focus}>
                {label}<ArrowRight className="shrink-0" size={18} aria-hidden="true" />
              </Link>
            </li>)}
          </ul>}
        </div>}
      </div>
    </section>
  );
}
