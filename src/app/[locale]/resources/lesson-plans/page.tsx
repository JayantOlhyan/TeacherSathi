import { ArrowLeft, Clock, FileText } from "lucide-react";
import { Link } from "@/i18n/routing";
import SEOAuthorityLinks from "@/components/SEOAuthorityLinks";

type Props = { params: { locale: string } };

export function generateMetadata({ params }: Props) {
  return params.locale === "hi" ? {
    title: "CBSE पाठ योजना का प्रारूप और कक्षा 10 के उदाहरण",
    description: "कक्षा 10 के लिए 45 मिनट की गणित पाठ योजना, विज्ञान और सामाजिक विज्ञान की गतिविधियाँ और भरने योग्य प्रारूप।",
  } : {
    title: "CBSE Lesson Plan Format and Class 10 Examples",
    description: "Use a 45-minute Class 10 maths lesson plan with a worked example, exit ticket and answer key. Adapt the blank template for your next NCERT lesson.",
  };
}

const stages = [
  [5, "Draw 12 red and 18 blue flags. Ask whether three teams could each get the same mix of colours with no flags left over. Each team gets four red and six blue flags.",
    "बोर्ड पर 12 लाल और 18 नीले झंडे बनाएँ। क्या तीन टीमों में दोनों रंगों के झंडे बराबर बाँट सकते हैं? हर टीम को चार लाल और छह नीले झंडे मिलेंगे।"],
  [10, "Ask pairs to try four teams. Twelve red flags divide evenly, but two blue flags are left over. Ask why a team count has to divide both totals.",
    "जोड़ी बनाकर चार टीमों में झंडे बँटवाएँ। लाल झंडे बराबर बँट जाएँगे, पर दो नीले बचेंगे। पूछें कि टीमों की संख्या से दोनों संख्याएँ पूरी तरह क्यों कटनी चाहिए।"],
  [10, "List the factors of 12 (1, 2, 3, 4, 6, 12) and 18 (1, 2, 3, 6, 9, 18). Circle the common factors 1, 2, 3 and 6. The highest common factor (HCF) is 6. Each of six teams gets two red and three blue flags.",
    "12 के गुणनखंड (1, 2, 3, 4, 6, 12) और 18 के गुणनखंड (1, 2, 3, 6, 9, 18) लिखें। उभयनिष्ठ गुणनखंड 1, 2, 3 और 6 पर गोला लगाएँ। महत्तम समापवर्तक 6 है। छह टीमों में हर टीम को दो लाल और तीन नीले झंडे मिलेंगे।"],
  [15, "Give pairs 24 red and 36 blue flags on paper. One student finds the greatest number of teams and the other checks by multiplication. Look for 12 teams, with 12 × 2 = 24 red and 12 × 3 = 36 blue. Ask how they ruled out more teams.",
    "अब कागज़ पर 24 लाल और 36 नीले झंडे दें। एक विद्यार्थी टीमों की अधिकतम संख्या निकाले और दूसरा गुणा करके जाँचे। 12 टीमों के लिए 12 × 2 = 24 लाल और 12 × 3 = 36 नीले झंडे हैं। पूछें कि इससे अधिक टीमें क्यों नहीं बन सकतीं।"],
  [5, "Ask each student to work alone. With 20 pencils and 30 erasers, how many identical kits can you make at most using every item? Show what goes in each kit.",
    "हर विद्यार्थी अकेले हल करे। 20 पेंसिलों और 30 रबरों से बिना कुछ बचाए अधिकतम कितनी एक जैसी किट बनेंगी? हर किट में क्या होगा?"],
] as const;

const template = {
  en: `Date ___   Class ___   Subject ___   Minutes ___
NCERT topic and page in my edition ___
By the end, students will be able to ___
Prior knowledge and materials ___
Opening question (___ min) ___
Worked example (___ min) ___
Student task (___ min) ___
Likely mistake and follow-up question ___
Exit ticket (___ min) ___
Expected answer and evidence of understanding ___
Homework ___
What to revisit next lesson ___`,
  hi: `तारीख ___   कक्षा ___   विषय ___   अवधि ___
मेरी NCERT पुस्तक में विषय और पृष्ठ ___
पाठ के अंत तक विद्यार्थी कर सकेंगे ___
पूर्व ज्ञान और सामग्री ___
प्रारंभिक प्रश्न (___ मिनट) ___
हल किया हुआ उदाहरण (___ मिनट) ___
विद्यार्थियों की गतिविधि (___ मिनट) ___
संभावित गलती और अगला प्रश्न ___
अंतिम प्रश्न (___ मिनट) ___
अपेक्षित उत्तर और समझ का प्रमाण ___
गृहकार्य ___
अगली कक्षा में दोहराने योग्य बिंदु ___`,
};

export default function LessonPlansPage({ params }: Props) {
  const hi = params.locale === "hi";
  const blank = hi ? template.hi : template.en;
  const link = "font-semibold text-[#166534] underline underline-offset-4";

  return (
    <article lang={hi ? "hi" : "en"} className="bg-[#F7F9F4] text-[#1C2B1C] font-sans pb-12">
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-2 text-[#166534] hover:underline font-semibold text-sm">
          <ArrowLeft className="w-4 h-4" aria-hidden /> TeacherSathi
        </Link>
        <header className="mx-auto max-w-3xl py-10 text-center space-y-4">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#166534] leading-tight">
            {hi ? "CBSE पाठ योजना का प्रारूप और कक्षा 10 के उदाहरण" : "CBSE lesson plan format and Class 10 examples"}
          </h1>
          <p className="text-lg leading-relaxed">
            {hi ? "TeacherSathi के इस उदाहरण में झंडे बाँटकर महत्तम समापवर्तक समझाएँ। अपने स्कूल के प्रारूप और NCERT पुस्तक के अनुसार गतिविधियाँ बदलें।"
              : "Use this TeacherSathi lesson plan to teach the highest common factor with paper flags. Adapt the timings and headings to your school diary and the NCERT edition your class uses."}
          </p>
          <a className={link} href="#template">{hi ? "खाली प्रारूप पर जाएँ" : "Jump to the blank lesson plan template"}</a>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-3 text-base leading-7">
          <section className="bg-white border border-[#DCE4D7] rounded-3xl p-5 sm:p-8 shadow-sm space-y-5 lg:col-span-2">
            <h2 className="text-2xl font-semibold text-[#14532D]">
              {hi ? "कक्षा 10 गणित · समान समूह बनाना" : "Class 10 maths lesson plan · Making equal groups"}
            </h2>
            <p className="flex gap-2 items-center font-semibold text-[#166534]">
              <Clock className="w-5 h-5" aria-hidden /> {hi ? "45 मिनट" : "45 minutes"}
            </p>
            <p>{hi ? "विद्यार्थी गुणनखंडों की सूची से समझाएँगे कि बिना कुछ बचाए अधिकतम कितने एक जैसे समूह बन सकते हैं। पहले जाँचें कि वे गुणनखंड पहचानते हैं। बोर्ड, कॉपी और दो रंगों की पेंसिलें रखें।"
              : "Students will use factor lists to justify the greatest number of identical groups they can make without leftovers. Check that they can list factors first. Bring two coloured pencils, notebooks and a board."}</p>
            <h3 className="text-xl font-semibold">{hi ? "कक्षा की गतिविधियाँ" : "Teaching sequence"}</h3>
            <ol className="space-y-4">
              {stages.map(([minutes, english, hindi]) => (
                <li key={english} className="border-l-4 border-[#DCE4D7] pl-4">
                  <strong className="block text-[#166534]">{minutes} {hi ? "मिनट" : "minutes"}</strong>
                  {hi ? hindi : english}
                </li>
              ))}
            </ol>
            <details className="bg-[#EEF2EA] p-4 rounded-xl">
              <summary className="cursor-pointer font-semibold text-[#14532D]">{hi ? "अंतिम प्रश्न का उत्तर और दोहराव" : "Exit ticket answer and follow-up"}</summary>
              <p className="mt-2">{hi ? "10 किट बनेंगी। हर किट में दो पेंसिलें और तीन रबर होंगे। यदि किसी ने पाँच किट बनाई हैं तो पूछें कि क्या हर किट को दो बराबर भागों में बाँटा जा सकता है।"
                : "Ten kits, each with two pencils and three erasers. If someone answers five kits, ask them to split each kit into two identical smaller kits. Which word in the question did they miss?"}</p>
            </details>
            <h3 className="text-xl font-semibold">{hi ? "गृहकार्य" : "Homework"}</h3>
            <p>{hi ? "ऐसी दो संख्याएँ चुनें जिनका महत्तम समापवर्तक छह हो। दोनों के गुणनखंड लिखकर अपना उत्तर सिद्ध करें।"
              : "Choose two different numbers whose HCF is six. Prove your choice by listing all the factors of each number."}</p>
          </section>

          <section id="template" className="scroll-mt-28 min-w-0 bg-white border border-[#DCE4D7] rounded-3xl p-5 shadow-sm space-y-4">
            <h2 className="text-2xl font-semibold text-[#14532D]">
              <label htmlFor="lesson-draft">{hi ? "पाठ योजना का खाली प्रारूप" : "Blank lesson plan template"}</label>
            </h2>
            <p id="draft-help">{hi ? "यहाँ लिखें और पेज छोड़ने से पहले अपनी कॉपी सुरक्षित कर लें। बदलाव अपने आप सेव नहीं होते।"
              : "Type here and copy your draft into your diary before leaving. Edits are temporary."}</p>
            <textarea id="lesson-draft" aria-describedby="draft-help" defaultValue={blank} rows={15}
              className="block w-full rounded-xl border border-[#DCE4D7] bg-[#EEF2EA]/60 p-3 text-base leading-7 focus:outline-[#166534]" />
            <a className={link + " inline-flex items-center gap-2"} download="TeacherSathi-lesson-plan.txt"
              href={"data:text/plain;charset=utf-8," + encodeURIComponent(blank)}>
              <FileText className="h-5 w-5 shrink-0" aria-hidden />
              {hi ? "खाली प्रारूप डाउनलोड करें (.txt)" : "Download blank template (.txt)"}
            </a>
          </section>
        </div>

        <section className="max-w-3xl mx-auto pt-10 space-y-4 text-base leading-7">
          <h2 className="text-2xl font-semibold text-[#14532D]">{hi ? "दूसरे विषयों के उदाहरण" : "How to adapt the format for other subjects"}</h2>
          <h3 className="text-xl font-semibold">{hi ? "विज्ञान · पोषण" : "Science · Nutrition"}</h3>
          <p>{hi ? "एक हरे पौधे और मशरूम का चित्र बनाएँ। पूछें कि दोनों को भोजन कैसे मिलता है। विद्यार्थी समझाएँ कि हरा पौधा प्रकाश संश्लेषण से भोजन बनाता है और मशरूम कार्बनिक पदार्थों से पोषक तत्व सोखता है।"
            : "Sketch a green plant and a mushroom. Ask pairs how each gets food. Listen for two ideas in the exit answer. The plant makes sugars by photosynthesis. The mushroom absorbs nutrients from organic matter."}</p>
          <h3 className="text-xl font-semibold">{hi ? "सामाजिक विज्ञान · रोजगार" : "Social science · Employment"}</h3>
          <p>{hi ? "गेहूँ उगाने, आटा बनाने और आटा बेचने के चित्रों को क्रम में लगवाएँ। विद्यार्थी हर काम को प्राथमिक, द्वितीयक या तृतीयक क्षेत्र से जोड़कर कारण बताएँ।"
            : "Ask students to order three picture cards showing wheat farming, milling and retail. Have them explain why farming belongs to the primary sector, milling to the secondary sector and retail to the tertiary sector."}</p>
          <p>
            <Link className={link} href="/resources/mind-maps">{hi ? "माइंड मैप से विचार जोड़ें" : "Connect the ideas with a mind map"}</Link>
            {hi ? " और " : " or "}
            <Link className={link} href="/resources/quiz-generator">{hi ? "एक छोटी प्रश्नोत्तरी बनाएँ" : "prepare a short revision quiz"}</Link>
            {hi ? "।" : "."}
          </p>
        </section>
      </div>
      <SEOAuthorityLinks />
    </article>
  );
}
