import {notFound} from "next/navigation";
import {Link} from "@/i18n/routing";
import {NCERT_SYLLABUS} from "@/lib/data/ncertSyllabus";
import {getVideoChapter} from "@/lib/data/verifiedVideos";
import {ArrowLeft, ArrowRight, BookOpen, ChevronRight, ClipboardList, Clock, Download, FileText, Monitor, NotebookPen, Play, RotateCcw} from "lucide-react";
import {availability, slug, Sprig, subjectLabel} from "../../../Library";
import LessonPreview from "./LessonPreview";
import ChapterActions from "../../../ChapterActions";

type Params = {grade:string;subject:string;chapter:string;locale:string};

export function generateStaticParams() {
  return Object.entries(NCERT_SYLLABUS).flatMap(([name,subjects])=>
    Object.entries(subjects).flatMap(([title,chapters])=>chapters.map(c=>({
      grade:slug(name),subject:slug(title),chapter:"chapter-"+c.id,
    }))));
}

function chapterInfo({grade,subject,chapter,locale}:Params){
  const entry = getVideoChapter(grade,subject,chapter);
  if (!entry) notFound();
  const hi = locale === "hi";
  const {className,subjectName,info} = entry;
  const base = `/content/${grade}/${subject}/${chapter}`;
  const url = "https://teacher-sathi.online" + (hi ? "/hi" : "") + base;
  const classLabel = hi ? "कक्षा "+grade.slice(6) : className;
  const name = subjectLabel(subjectName,hi);
  const number = (hi?"अध्याय ":"Chapter ")+info.id;
  const heading = hi ? info.hi : info.en;
  const description = hi ? info.descHi : info.descEn;
  const title = `NCERT ${classLabel} ${name} · ${number} · ${heading}`;
  return {author:entry.video?.author,hi,info,base,url,className,subjectName,classLabel,name,number,heading,description,title};
}

export function generateMetadata({params}:{params:Params}) {
  const {title,description,url,heading,name,className} = chapterInfo(params);
  return {
    title,description,keywords:["NCERT",className,name,heading,"TeacherSathi"],
    openGraph:{title, description, url, siteName:"TeacherSathi",type:"article"},
  };
}

export default function ChapterPage({params}:{params:Params}){
  const {grade,subject,chapter}=params;
  const {author,hi,info,base,url,className,subjectName,classLabel,name,number,heading,description,title} = chapterInfo(params);
  const {quiz,video,pack,qa}=availability(grade,subject,chapter);
  const otherTitle = hi ? info.en : info.hi;
  const subjectUrl = `/content/${grade}/${subject}`;
  const t = (en:string,hindi:string) => hi ? hindi : en;
  const course = {grade,subject,chapter,gradeName:className,subjectName,chapterNumber:info.id,chapterTitle:info.en,chapterTitleHi:info.hi};
  const slides = `/api/teaching/${subject}/${chapter}?grade=${grade}`;
  const resources: {icon:typeof BookOpen;label:string;href:string;detail:string}[] = [];
  if (pack) resources.push(
    {icon:BookOpen,label:t("Lesson plan","पाठ योजना"),detail:t("40 min · Pair activity","40 मिनट · जोड़ी गतिविधि"),href:base+"/practice?view=lesson"},
    {icon:Monitor,label:t("Smartboard","स्मार्टबोर्ड"),detail:t("Present in class","कक्षा में दिखाएँ"),href:base+"/practice?view=board"},
    {icon:FileText,label:t("Worksheet","कार्यपत्रक"),detail:t("Print or save PDF","प्रिंट या PDF"),href:base+"/practice?view=worksheet"},
    {icon:RotateCcw,label:t("Revision","पुनरावृत्ति"),detail:t("Key ideas","मुख्य बिंदु"),href:base+"/practice?view=revision"},
    {icon:NotebookPen,label:t("Written questions","लिखित प्रश्न"),detail:t("30 questions","30 प्रश्न"),href:base+"/practice?view=bank"},
    {icon:ClipboardList,label:t("Practice papers","अभ्यास प्रश्नपत्र"),detail:"A · B · C",href:base+"/practice?view=A"},
  );
  if (quiz) resources.push(
    {icon:ClipboardList,label:t("Start quiz","प्रश्नोत्तरी शुरू करें"),detail:t("Instant feedback","तुरंत प्रतिक्रिया"),href:base+"/quiz"},
    {icon:Clock,label:t("Timed practice","समयबद्ध अभ्यास"),detail:t("30 min","30 मिनट"),href:base+"/test"},
  );
  if (video) resources.push({icon:Play,label:t("Watch lesson","वीडियो पाठ"),detail:author ?? "YouTube",href:base+"/video"});
  if (qa) resources.push({icon:BookOpen,label:t("Questions and answers","प्रश्न और उत्तर"),detail:t("Read or present","पढ़ें या दिखाएँ"),href:base+"/qa"});
  const sequence = NCERT_SYLLABUS[className][subjectName];
  const position = sequence.findIndex(c => c.id === info.id);
  const adjacent = sequence.filter((_, index) => Math.abs(index - position) === 1);
  const schema = {"@context":"https://schema.org","@type":"LearningResource",name:title,description,url,educationalLevel:className,about:subjectName,
    hasPart:resources.map(r=>({"@type":"LearningResource",name:r.label,url:"https://teacher-sathi.online"+(hi?"/hi":"")+r.href}))};
  return <article className="min-h-[70vh] bg-[#F8FAFC] text-[#14532D]">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-3 sm:px-8 sm:pt-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5">
        <nav className="flex flex-wrap items-center gap-2 font-medium" aria-label={t("Chapter path","अध्याय का पथ")}>
          <Link className="py-3 hover:underline" href={`/content/${grade}`}>{classLabel}</Link>
          <ChevronRight size={16} aria-hidden/><Link className="py-3 hover:underline" href={subjectUrl}>{name}</Link>
          <ChevronRight size={16} aria-hidden/>{number}
        </nav>
        <ChapterActions course={course} hi={hi}/>
      </div>
      <header className="relative overflow-hidden rounded-2xl bg-[#E8F3EA] p-5 sm:p-8 md:pr-60">
        <Sprig/>
        <h1 className="font-editorial text-3xl font-semibold leading-tight sm:text-5xl">{heading}</h1>
        {heading!==otherTitle && <p className="mt-2 text-xl leading-relaxed text-[#415e49]">{otherTitle}</p>}
        <p className="mt-3 max-w-2xl text-base leading-relaxed sm:text-lg">{description}</p>
        {pack && <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link className="rounded-xl bg-[#14532D] px-5 py-3 font-semibold text-white hover:bg-[#245638]" href={base+"/practice"}>{t("Open teaching materials","शिक्षण सामग्री खोलें")}</Link>
          <a href={slides} download className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"><Download aria-hidden size={18}/>{t("Download PPTX","PPTX डाउनलोड करें")}</a>
          <a href="#lesson" className="py-3 font-semibold underline underline-offset-4">{t("Lesson overview","पाठ का सार")}</a>
        </div>}
      </header>

      <h2 className="mb-3 mt-8 text-2xl font-semibold">{t("Lesson materials","पाठ की सामग्री")}</h2>
      {pack && hi && subject !== "hindi" && <p className="mb-3">पाठ योजना, लिखित अभ्यास और स्लाइड अंग्रेज़ी में हैं।</p>}
      {resources.length ? <ul className="divide-y divide-[#dce4da] overflow-hidden rounded-xl border border-[#dce4da] bg-white">
        {resources.map(({icon:Icon,href,label,detail})=><li key={href}>
          <Link href={href} prefetch={false} className="flex items-center gap-4 px-4 py-4 hover:bg-[#E8F3EA] focus-visible:-outline-offset-4 sm:px-6">
            <Icon size={22} strokeWidth={1.7} aria-hidden/>
            <span className="flex flex-1 flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <span className="text-lg font-semibold">{label}</span>
              <span className="text-[#526456]">{detail}</span>
            </span>
            <ChevronRight size={19} aria-hidden/>
          </Link>
        </li>)}
      </ul> : <p className="rounded-xl border border-[#dce4da] bg-white p-5">
        {t("Only the syllabus is available for this chapter. ","इस अध्याय के लिए अभी केवल पाठ्यक्रम उपलब्ध है। ")}
        <Link href={subjectUrl} className="font-semibold underline">{t("Browse other chapters","दूसरे अध्याय देखें")}</Link>
      </p>}
      <nav aria-label={t("Classroom tools","कक्षा के साधन")} className="mt-5 flex flex-wrap gap-x-6 font-semibold">
        {[
          [`/classroom?grade=${grade}&subject=${subject}&chapter=${chapter}&title=${encodeURIComponent(info.en)}&returnUrl=${encodeURIComponent(base)}`,t("Classroom","कक्षा")],
          ["/dashboard/whiteboard",t("Whiteboard","व्हाइटबोर्ड")],
          ["/assistant",t("Guided assistant","शिक्षक सहायक")],
          [`/dashboard/analytics?grade=${grade}&subject=${subject}`,t("Analytics","विश्लेषण")],
        ].map(([href,label])=><Link key={href} href={href} rel={href.startsWith("/dashboard/") ? "nofollow" : undefined} prefetch={false} className="py-3 underline underline-offset-4">{label}</Link>)}
      </nav>
      {pack && <LessonPreview grade={grade} subject={subject} chapter={chapter} hi={hi} heading={heading}/>}
      <nav className="mt-5 flex flex-col justify-between gap-4 border-t border-[#cbd6cb] pt-4 sm:flex-row" aria-label={t("More chapters","अन्य अध्याय")}>
        {adjacent.map(c=><Link key={c.id} href={subjectUrl+"/chapter-"+c.id} className="inline-flex items-center gap-2 py-3 font-medium hover:underline">
          {c.id<info.id && <ArrowLeft size={18} className="shrink-0"/>}{c.id}. {hi?c.hi:c.en}{c.id>info.id && <ArrowRight size={18} className="shrink-0"/>}
        </Link>)}
      </nav>
    </div>
  </article>;
}
