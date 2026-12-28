import {Link} from "@/i18n/routing";

export const metadata = {
  title: "Best Teaching Platform for CBSE Teachers? A Trial Guide",
  description: "Compare teaching platforms with a 20-minute NCERT lesson trial. Score Hindi and English support, worksheets, quiz quality and smartboard readiness.",
};

const checks = [
  ["Curriculum fit", "Match the objective and terminology to the current textbook. Can you correct the chapter or edition before generating materials?"],
  ["Hindi and English", "Ask for both versions of the same question. Read them aloud. Would both groups of students be solving the same problem?"],
  ["Quality of feedback", "Try a plausible wrong answer. Does the explanation identify the misunderstanding and give you a follow-up question?"],
  ["Classroom delivery", "Open the slides on the classroom display. Read the smallest label from the back row, then print one worksheet in black and white."],
  ["Teacher control", "Change a question, remove the answer key from the student copy and reopen the result. Check which edits survive."],
  ["Real cost", "Repeat the task for the number of sections you teach. Check download limits, language restrictions and the monthly price before committing."],
];

export default function PlatformGuide() {
  return <article className="mx-auto max-w-3xl px-4 py-14 sm:px-8 text-base leading-7 text-[#1A2E20] space-y-7">
    <h1 className="text-4xl font-bold leading-tight text-[#14532D]">How to choose the best teaching platform for your CBSE classroom</h1>
    <p>Start with tomorrow’s lesson. If you teach from NCERT books, try preparing the same chapter on two platforms and keep a record of what you have to fix. A tool that produces a deck in seconds can still cost you half an hour correcting the examples.</p>
    <h2 className="text-2xl font-semibold">A 20-minute trial for each platform</h2>
    <p><strong>Minutes 1–5.</strong> Pick one objective. For example, ask a Class 7 science group to explain why a metal spoon and a wooden spoon in the same room feel different. Use this prompt in both tools.</p>
    <blockquote className="border-l-4 border-[#14532D] pl-5">Plan a ten-minute demonstration using two spoons at room temperature. Ask for a prediction first. Include one question in Hindi and English, three plausible wrong answers and a short explanation for the teacher.</blockquote>
    <p><strong>Minutes 6–12.</strong> Check the science. Both spoons can be at the same temperature. Metal conducts heat away from a warm hand faster. If the tool tells students that the metal must be colder, record that error before editing.</p>
    <p><strong>Minutes 13–20.</strong> Show the question on a screen, make a paper copy and try changing one answer. Note how much preparation is still left. Use fictional examples throughout the trial.</p>
    <h2 className="text-2xl font-semibold">Printable comparison checklist</h2>
    <p>Give each tool 2 points for a pass, 1 if you needed a workaround and 0 if the task failed. Circle any requirement you cannot compromise on. A higher total cannot compensate for an inaccurate answer key.</p>
    <ol className="space-y-5">{checks.map(([title,task])=><li key={title} className="break-inside-avoid border-b border-[#dce4da] pb-4"><h3 className="font-bold">{title}</h3><p>{task}</p><p className="mt-2 text-sm">Tool A ____ / 2　 Tool B ____ / 2</p></li>)}</ol>
    <p><strong>Total</strong>　 Tool A ____ / 12　 Tool B ____ / 12</p>
    <h2 className="text-2xl font-semibold">Where TeacherSathi fits</h2>
    <div className="space-y-4 [&_a]:text-[#14532D] [&_a]:underline [&_a]:underline-offset-4">
      <p>TeacherSathi focuses on classroom preparation for Classes 6–10. Explore the <Link href="/resources/ncert">NCERT resource guide</Link>, try the <Link href="/resources/lesson-plans">lesson planner</Link> and compare the <Link href="/resources/quiz-generator">quiz generator</Link> with your existing process. Sign in to open the full chapter library.</p>
      <p>If you need to recruit tutoring clients or sell courses, evaluate those features separately. This checklist measures classroom preparation and delivery.</p>
      <p>Compare TeacherSathi with <Link href="/compare/teachersathi-vs-chatgpt">ChatGPT</Link>, <Link href="/compare/teachersathi-vs-magicschool-ai">MagicSchool AI</Link> or <Link href="/compare/teachersathi-vs-khanmigo">Khanmigo</Link>. Check <Link href="/pricing">current plans</Link> before choosing.</p>
    </div>
  </article>;
}
