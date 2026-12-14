import { ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "@/i18n/routing";
import PatternBoard from "@/components/landing/PatternBoard";
import ChapterPicker from "@/components/landing/ChapterPicker";

const lesson = "/content/class-6/mathematics/chapter-1";
const wrap = "mx-auto w-[90%] max-w-[1440px]";
const heading = "font-editorial text-[clamp(2rem,3.5vw,3.5rem)] font-bold leading-[1.15] tracking-[-.035em]";
const primary = "inline-flex min-h-14 items-center justify-center rounded-lg bg-[#ffb800] px-7 py-3 text-lg font-semibold text-[#102716] transition-colors hover:bg-[#f9c643]";
const underline = "inline-flex min-h-12 items-center gap-2 text-lg font-medium underline decoration-1 underline-offset-[6px] hover:text-[#28664a]";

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
    <div className="overflow-clip bg-[#faf8f2] text-[#103d28]">
      <section aria-labelledby="home-heading" className={wrap+" grid items-center gap-y-14 pb-16 pt-12 sm:pb-24 sm:pt-16 lg:grid-cols-[47%_49%] lg:justify-between lg:pb-[clamp(5rem,8vw,9rem)] lg:pt-[clamp(4.5rem,7vw,8rem)]"}>
        <div className="relative z-10">
          <h1 id="home-heading" className={"font-editorial font-bold text-[#0b371e] "+(hi ? "text-[clamp(2.6rem,5vw,5rem)] leading-[1.27]" : "text-[clamp(2.45rem,10.5vw,4.7rem)] leading-[1.03] tracking-[-.05em] lg:text-[clamp(3rem,5.35vw,5.35rem)]")}>
            {t("From chapter to", "अध्याय से")}<br/>{t("classroom.", "कक्षा तक।")}
          </h1>
          <p className="mt-6 max-w-[30em] text-[clamp(1.125rem,1.72vw,1.65rem)] leading-snug text-[#222c23]">
            {t("Find a lesson, worksheet or quiz for Classes 6–10.", "कक्षा 6 से 10 तक के लिए पाठ, कार्यपत्रक या प्रश्नोत्तरी खोजें।")}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
            <Link href={lesson+"/practice"} className={primary}>{t("Try a lesson", "एक पाठ आज़माएँ")}</Link>
            <a href="#resources" className={underline}>{t("Browse chapters", "अध्याय देखें")}</a>
          </div>
        </div>
        <div className="mx-auto w-[91%] max-w-[710px] lg:w-full"><PatternBoard hi={hi}/></div>
      </section>

      <section id="resources" className="scroll-mt-20 border-y border-[#cedac9] bg-[#eaf1e5] py-12 sm:py-16">
        <div className={wrap}>
          <h2 className={heading+" mb-7"}>{t("Find your chapter", "अपना अध्याय खोजें")}</h2>
          <ChapterPicker hi={hi}/>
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
        <div id="metamorphic-console" className="scroll-mt-24 rounded-2xl bg-[#123f30] p-6 text-[#fffdf3] sm:p-12">
          <p className="text-lg text-[#d2e6d5]">{t("Class 6 · Patterns in Mathematics", "कक्षा 6 · गणित में पैटर्न")}</p>
          <h3 className="font-editorial mt-5 text-3xl font-semibold sm:text-4xl">{t("What comes next?", "अगली संख्या क्या है?")}</h3>
          <p className="font-editorial my-8 flex justify-between text-[clamp(2rem,4vw,4rem)] font-semibold tabular-nums" dir="ltr">
            {[1,3,6,10].map(n => <span key={n}>{n}</span>)}<span className="text-[#ffcf61]">?</span>
          </p>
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

      <section id="about" className="relative isolate scroll-mt-20 overflow-hidden bg-[#103d28] px-6 py-16 text-center text-white sm:py-20">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[url('/jungle-bg.webp')] bg-cover bg-[center_80%] opacity-45"/>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,transparent,#103d28_34%,#103d28_66%,transparent)]"/>
        <h2 id="mission" className={heading}>{t("Ready for your next class?", "अगली कक्षा के लिए तैयार हैं?")}</h2>
        <p className="mx-auto mb-7 mt-4 max-w-xl text-lg leading-relaxed">{t("Choose a chapter and let the guided assistant find the materials you can use today.", "अध्याय चुनें और सहायक की मदद से आज की कक्षा के लिए सामग्री खोजें।")}</p>
        <Link href="/assistant" className={primary}>{t("Open assistant", "सहायक खोलें")}</Link>
      </section>
    </div>
  );
}
