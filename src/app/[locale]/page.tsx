import { ArrowRight, ChevronDown, BookOpen, Presentation, Files, ListChecks } from "lucide-react";
import { Link } from "@/i18n/routing";
import PatternBoard from "@/components/landing/PatternBoard";
import ChapterPicker from "@/components/landing/ChapterPicker";

const lesson = "/content/class-6/mathematics/chapter-1";
const wrap = "mx-auto w-[90%] max-w-[1320px]";
const heading = "font-editorial text-[clamp(2rem,3.5vw,3.5rem)] font-bold leading-[1.15] tracking-[-.035em]";
const primary = "inline-flex min-h-14 items-center justify-center rounded-lg bg-[#FBBF24] px-7 py-3 text-lg font-semibold text-[#1A2E20] transition-colors hover:bg-[#F59E0B]";
const underline = "inline-flex min-h-12 items-center gap-2 text-lg font-medium underline decoration-1 underline-offset-[6px] hover:text-[#0F5B38]";

export default function Home({params}:{params:{locale:string}}) {
  const hi = params.locale === "hi";
  const t = (en:string, hn:string) => hi ? hn : en;
  const steps = [
    [t("Open the lesson", "पाठ खोलें"), t("Start with a 40-minute plan and a question to ask the class.", "40 मिनट की पाठ योजना और एक सवाल से कक्षा शुरू करें।"), "/practice?view=lesson"],
    [t("Teach on the board", "बोर्ड पर पढ़ाएँ"), t("Show the worked example one step at a time.", "हल किए गए उदाहरण को एक-एक चरण में दिखाएँ।"), "/practice?view=board"],
    [t("Check understanding", "समझ परखें"), t("Use the practice quiz or print a worksheet for each desk.", "अभ्यास प्रश्नोत्तरी खोलें या बच्चों के लिए कार्यपत्रक छापें।"), "/quiz"],
  ];
  const questions = [
    [t("Can I try a lesson without signing in?", "क्या बिना लॉग इन किए पाठ देख सकते हैं?"), t("Yes. Open the sample lesson above, try the quiz or print the worksheet without an account.", "हाँ। ऊपर दिया गया पाठ खोलें, प्रश्नोत्तरी आज़माएँ या बिना खाते के कार्यपत्रक छापें।")],
    [t("What if my classroom has no internet?", "अगर कक्षा में इंटरनेट न हो तो क्या करें?"), t("While connected, open a lesson and download its PowerPoint file or save the worksheet as a PDF. You can use those files offline.", "इंटरनेट उपलब्ध होने पर पाठ खोलें और PowerPoint डाउनलोड करें या कार्यपत्रक को PDF के रूप में सहेजें। ये फ़ाइलें बिना इंटरनेट के भी खुलेंगी।")],
    [t("Can students see the marking guide on a printed worksheet?", "क्या छपे हुए कार्यपत्रक पर उत्तर दिखते हैं?"), t("The student copy contains only the questions. Open the marking guide separately for solutions and marks.", "विद्यार्थी प्रति में सिर्फ़ सवाल हैं। हल और अंक देखने के लिए अलग से मूल्यांकन मार्गदर्शिका खोलें।")],
    [t("Are all resources available in Hindi?", "क्या सभी संसाधन हिंदी में हैं?"), t("You can browse chapters in Hindi or English. The language of each resource depends on the chapter.", "आप अध्याय हिंदी या अंग्रेज़ी में खोज सकते हैं। सामग्री की भाषा अध्याय के अनुसार अलग हो सकती है।")],
  ];

  return (
    <div className="overflow-clip bg-[#F8FAFC] text-[#14532D]">
      <section aria-labelledby="home-heading" className="relative isolate bg-[#E8F3EA]">
        <div aria-hidden className="absolute inset-0 -z-20 bg-[url('/jungle-bg.webp')] bg-cover bg-center" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(248,250,240,.96),rgba(232,243,234,.92)_40%,rgba(20,83,45,.12))] lg:bg-[linear-gradient(100deg,rgba(248,250,240,.97)_5%,rgba(244,249,231,.91)_34%,rgba(232,243,234,.38)_61%,rgba(20,83,45,.06))]" />
        <div className={wrap+" grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[46%_50%] lg:justify-between lg:gap-0 lg:py-[clamp(4rem,6vw,7rem)]"}>
          <div>
            <p className="mb-5 flex items-center gap-3 font-semibold text-[#0F5B38]">
              <BookOpen size={21} aria-hidden/>{t("NCERT · Classes 6–10 · English & Hindi", "एनसीईआरटी · कक्षा 6–10 · हिंदी और अंग्रेज़ी")}
            </p>
            <h1 id="home-heading" className={"font-editorial font-bold text-[#1A2E20] "+(hi ? "text-[clamp(2.6rem,5vw,5rem)] leading-[1.28]" : "text-[clamp(2.55rem,10vw,4.7rem)] leading-[1.04] tracking-[-.045em] lg:text-[clamp(3rem,5vw,4.9rem)]")}>
              {t("From chapter to", "अध्याय से")}<br/><span className="text-[#0F5B38]">{t("classroom.", "कक्षा तक।")}</span>
            </h1>
            <p className="mt-5 max-w-[25em] text-lg leading-relaxed text-[#1A2E20] sm:text-xl">
              {t("Choose a chapter, teach it on the smartboard and print a worksheet for your class.", "अध्याय चुनें, स्मार्टबोर्ड पर पढ़ाएँ और बच्चों के लिए कार्यपत्रक प्रिंट करें।")}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href={lesson+"/practice"} className={primary+" gap-3 shadow-md"}>{t("Try a lesson", "एक पाठ आज़माएँ")} <ArrowRight size={19} aria-hidden/></Link>
              <Link href="/assistant" className={underline}>{t("Ask the assistant", "सहायक से पूछें")}</Link>
            </div>
            <p className="mt-5 text-base text-[#1A2E20]">
              <Link href="/signup" className="font-semibold underline underline-offset-4">{t("Sign up", "खाता बनाएँ")}</Link>
              {t(" with ", " और ")}<strong className="font-mono tracking-wide">FREE100</strong>{t(" for lifetime teacher access.", " लिखकर आजीवन शिक्षक सुविधाएँ पाएँ।")}
            </p>
          </div>
          <div id="resources" className="min-w-0 scroll-mt-6 rounded-[1.6rem] border border-white/30 bg-[#101e18] p-2 shadow-[0_25px_60px_-15px_rgba(0,33,18,.55)] sm:p-3">
            <div className="rounded-[1.1rem] border border-white/15 bg-[radial-gradient(ellipse_at_top_right,#14532D,#1A2E20_80%)] px-4 py-6 text-white sm:p-8">
              <h2 className="mb-5 flex items-center gap-3 text-2xl font-semibold sm:text-3xl"><Presentation className="shrink-0 text-[#FBBF24]" aria-hidden/>{t("Find your chapter","अपना अध्याय खोजें")}</h2>
              <ChapterPicker hi={hi}/>
            </div>
          </div>
        </div>
      </section>
      <section className="border-b border-[#14532D]/15 bg-white">
        <div className={wrap+" flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6"}>
          <h2 className="text-lg font-semibold">{t("Free to try without signing in", "बिना लॉग इन किए मुफ़्त आज़माएँ")}</h2>
          <div className="flex flex-wrap gap-x-7 gap-y-1">
            {([
              [BookOpen, t("Lesson plan","पाठ योजना"), "/practice"],
              [Presentation, t("Smartboard","स्मार्टबोर्ड"), "/practice?view=board"],
              [Files, t("Worksheet","कार्यपत्रक"), "/practice?view=worksheet"],
              [ListChecks, t("Quiz","प्रश्नोत्तरी"), "/quiz"],
            ] as const).map(([Icon,label,path])=><Link key={path} href={lesson+path} prefetch={false} className="inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"><Icon size={20} aria-hidden/>{label}</Link>)}
          </div>
        </div>
      </section>

      <section id="how-it-works" className={wrap+" grid scroll-mt-20 items-center gap-10 py-16 sm:py-24 lg:grid-cols-[45%_47%] lg:justify-between"}>
        <div id="features" className="scroll-mt-24">
          <h2 className={heading}>{t("One chapter, one class period", "एक अध्याय, एक पीरियड")}</h2>
          <ol className="mt-7">
            {steps.map(([title,body,path],i) => (
              <li key={path} className="border-t border-[#c9d2c4]">
                <Link href={lesson+path} prefetch={false} className="group flex gap-4 py-5 sm:gap-6">
                  <span className="font-editorial text-xl text-[#57745a]">0{i+1}</span>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold group-hover:underline">{title}</h3>
                    <p className="mt-1 text-[1.0625rem] leading-relaxed text-[#394c3f]">{body}</p>
                  </div>
                  <ArrowRight size={20} aria-hidden className="mt-1.5"/>
                </Link>
              </li>
            ))}
          </ol>
        </div>
        <div id="metamorphic-console" className="scroll-mt-24 rounded-2xl bg-[#14532D] p-6 text-[#fffdf3] sm:p-9">
          <div className="mx-auto mb-6 w-[88%]"><PatternBoard hi={hi}/></div>
          <h3 className="font-editorial mb-4 text-3xl font-semibold">{t("What comes next?", "अगली संख्या क्या है?")}</h3>
          <details className="group border-t border-white/30">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-lg font-semibold text-[#ffda80] [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">{t("Reveal the answer", "उत्तर देखें")}</span>
              <span className="hidden group-open:block">{t("Hide the answer", "उत्तर छिपाएँ")}</span>
              <ChevronDown aria-hidden className="group-open:rotate-180"/>
            </summary>
            <p className="pb-4 text-lg leading-relaxed">{t("15. Each new row adds one more dot than the last. Add a row of 5 to the 10 dots already there.", "15। हर नई पंक्ति में पिछली पंक्ति से एक बिंदु ज़्यादा है। 10 बिंदुओं में 5 और जोड़ें।")}</p>
          </details>
          <Link href={lesson+"/practice?view=worksheet"} prefetch={false} className="mt-2 inline-flex min-h-11 items-center gap-3 underline underline-offset-4">{t("Open the worksheet", "कार्यपत्रक खोलें")} <ArrowRight size={18} aria-hidden/></Link>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 border-t border-[#d5dacd] bg-white">
        <div className={wrap+" grid gap-8 py-14 sm:py-20 lg:grid-cols-[1fr_1.65fr]"}>
          <h2 className={heading}>{t("Before class", "कक्षा से पहले")}</h2>
          <div>
            {questions.map(([question,answer]) => <details key={question} className="group border-b border-[#d6dfd2]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold sm:text-xl [&::-webkit-details-marker]:hidden">
                {question}<ChevronDown aria-hidden className="shrink-0 group-open:rotate-180"/>
              </summary>
              <p className="max-w-prose pb-6 text-lg leading-relaxed text-[#364d3d]">{answer}</p>
            </details>)}
          </div>
        </div>
      </section>

      <section id="about" className="relative isolate scroll-mt-20 overflow-hidden bg-[#14532D] px-6 py-16 text-center text-white sm:py-20">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[url('/jungle-bg.webp')] bg-cover bg-[center_80%] opacity-45"/>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,transparent,#14532D_34%,#14532D_66%,transparent)]"/>
        <h2 id="mission" className={heading}>{t("Ready for your next class?", "अगली कक्षा के लिए तैयार हैं?")}</h2>
        <p className="mx-auto mb-7 mt-4 max-w-xl text-lg leading-relaxed">{t("Choose a chapter and let the guided assistant find the materials you can use today.", "अध्याय चुनें और सहायक की मदद से आज की कक्षा के लिए सामग्री खोजें।")}</p>
        <Link href="/assistant" className={primary}>{t("Open assistant", "सहायक खोलें")}</Link>
      </section>
    </div>
  );
}
