import { notFound } from "next/navigation";
import { Link } from "@/i18n/routing";
import { NCERT_SYLLABUS } from "@/lib/data/ncertSyllabus";
import { getVideoId } from "@/lib/data/verifiedVideos";
import { getPack } from "@/lib/teaching";
import { hasQuiz } from "@/lib/data/availableQuizzes";
import Directory from "./Directory";

export const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
const subjectsHi: Record<string,string> = {
  Mathematics: "गणित", Science: "विज्ञान", Hindi: "हिंदी", English: "अंग्रेज़ी", "Social Science": "सामाजिक विज्ञान",
};
export function subjectLabel(name: string, hi: boolean) {
  return hi ? subjectsHi[name] || name : name;
}

export function availability(grade:string, subject:string, chapter:string) {
  return {
    quiz: hasQuiz(grade, subject, chapter),
    video: Boolean(getVideoId(grade, subject, chapter)),
    pack: Boolean(getPack(grade, subject, chapter)),
    // public/qa contains these four books. Do not link the generic fallback.
    qa: (grade === "class-6" && ["hindi","science","mathematics"].includes(subject)) ||
      (grade === "class-10" && (subject === "hindi" || (subject === "mathematics" && chapter !== "chapter-5"))),
  };
}

export function Sprig() {
  return (
    <svg viewBox="0 0 220 160" fill="none" className="pointer-events-none absolute -bottom-3 right-3 hidden h-44 text-[#46764c] opacity-80 md:block" aria-hidden="true">
      <path d="M36 165 Q121 74 184 27" stroke="currentColor" strokeWidth="2"/>
      {[[62,138,-72],[79,120,22],[107,94,-69],[127,75,20],[144,60,-60],[158,49,3],[170,39,-35]].map(([x,y,a],i)=>(
        <g key={x} transform={`translate(${x} ${y}) rotate(${a}) scale(${1-i*.066})`}>
          <path d="M0 0Q19 -31 75 -12Q39 16 0 0Z" fill="currentColor" fillOpacity={i%2 ? .66 : 1}/>
          <path d="M0 0Q37 -10 68 -11M23 -5l8 -10M33 -7l7 7M44 -9l8 -6" stroke="#e7f1df" strokeWidth="1.1"/>
        </g>
      ))}
    </svg>
  );
}

export type LibraryParams = { grade:string; subject?:string; locale:string };
export function Library({grade, subject, locale}:LibraryParams) {
  const hi = locale === "hi";
  const grades = Object.keys(NCERT_SYLLABUS);
  const name = grades.find(item=>slug(item)===grade);
  if (!name) notFound();
  const books = Object.entries(NCERT_SYLLABUS[name]).map(([title, chapters]) => ({
    subject: slug(title), name:title, hindi:subjectLabel(title,true),
    chapters: chapters.map(({id,en,hi})=>({id,en,hi,...availability(grade,slug(title),`chapter-${id}`)})),
  }));
  const selected = books.find(book=>book.subject===subject);
  if (subject && !selected) notFound();

  return <div className="min-h-[70vh] bg-[#faf8f2] text-[#103d28]">
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-8 sm:pt-10">
      <header className="relative overflow-hidden rounded-2xl bg-[#e7f1df] px-5 py-6 sm:p-8 md:pr-60">
        <Sprig/>
        <p className="mb-2 font-medium">
          {selected ? <Link href={`/content/${grade}`} className="underline underline-offset-4">{hi?"सभी विषय":"All subjects"}</Link> : "NCERT"}
          {"  /  "}{hi?"कक्षा":"Class"} {grade.slice(6)}
        </p>
        <h1 className="font-editorial text-4xl font-semibold leading-tight sm:text-5xl">
          {selected ? (hi?selected.hindi:selected.name) : (hi?"पाठ्य सामग्री":"Teaching library")}
        </h1>
        <nav aria-label={hi?"कक्षा":"Class"} className="mt-6 flex flex-wrap gap-2">
          {grades.map(item=><Link key={item} prefetch={false}
            href={`/content/${slug(item)}${subject?"/"+subject:""}`}
            aria-current={item===name?"page":undefined}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-3 font-semibold ${item===name?"bg-[#103d28] text-white":"bg-white/90 hover:underline"}`}>
              <span className="sr-only sm:not-sr-only">{hi?"कक्षा":"Class"}&nbsp;</span>{item.slice(6)}
          </Link>)}
        </nav>
      </header>
      <Directory key={grade+"/"+subject} grade={grade} hi={hi} books={books} subject={subject}/>
    </div>
  </div>;
}
