import {aboutGraph, founder} from "@/lib/brandGraph";
import {gateUrl, checkerUrl, gameUrl} from "@/lib/schoolLinks";
import {Link} from "@/i18n/routing";

const title = "Jayant Olhyan, Founder of TeacherSathi";
const description = "Meet Jayant Olhyan, the founder of TeacherSathi. See how teachers use the platform to plan NCERT lessons and check understanding in Hindi and English.";

export const metadata = {
  title: {absolute: title},
  description,
  openGraph: {title, description, url: "https://teacher-sathi.online/about", siteName: "TeacherSathi"},
  twitter: {card: "summary", title, description},
};

export default function AboutUsPage() {
  return <article className="mx-auto max-w-3xl px-4 sm:px-8 py-14 space-y-6 leading-7 text-[#1A2E20] [&_a]:underline [&_a]:underline-offset-4">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(aboutGraph)}} />
    <h1 className="text-4xl font-bold text-[#14532D]">About TeacherSathi and its founder Jayant Olhyan</h1>
    <p>TeacherSathi (Teacher Sathi) helps teachers in India prepare NCERT lessons for Classes 6–10 in Hindi and English. The official website is <a href="https://teacher-sathi.online/">teacher-sathi.online</a>.</p>
    <h2 id="founder" className="scroll-mt-24 text-2xl font-semibold">Who founded TeacherSathi?</h2>
    <p><a href={founder.sameAs[0]}>{founder.name}</a> founded TeacherSathi to give teachers more time to teach. He built the bilingual interface and the classroom tools that let teachers move from a lesson plan to a quiz on a smartboard.</p>
    <p>For example, a teacher can draw a <Link href="/resources/mind-maps">map of photosynthesis</Link>, then ask which arrow represents energy entering the process. A student who chooses water instead of sunlight gives the teacher a specific idea to revisit before the <Link href="/resources/quiz-generator">science quiz</Link>.</p>
    <h2 className="text-2xl font-semibold">From a textbook page to a class discussion</h2>
    <p>Start with one idea from your edition of the textbook. Decide what a student should be able to explain, choose an activity and finish with a question students can answer on their own. Our <Link href="/resources/lesson-plans">worked lesson plan</Link> shows how to do this with coloured flags and common factors. You can download a blank template without signing in.</p>
    <p>For a bilingual class, ask students to explain their method in the language they use at home. Then pair the English and Hindi terms on the board. Check the wording and the answer key against your book before sharing any AI-generated material.</p>
    <h2 className="text-2xl font-semibold">What requires an account?</h2>
    <p>The <Link href="/best-teaching-platform">teaching platform checklist</Link>, <Link href="/resources/ncert">NCERT guide</Link> and <Link href="/pricing">pricing</Link> are public. <Link href="/login">Sign in to TeacherSathi</Link> for the chapter library and classroom files.</p>
    <h2 className="text-2xl font-semibold">Which tool does your school need?</h2>
    <ul className="list-disc pl-5 space-y-3">
      <li><Link href="/">TeacherSathi</Link> helps teachers plan lessons, prepare activities and run classroom quizzes.</li>
      <li><a href={gateUrl}>GateSathi</a> helps school staff record visitors and request a teacher’s approval for a pickup.</li>
      <li><a href={checkerUrl}>CheckerSathi</a> helps teachers review photographed answer sheets against a marking scheme. The teacher decides the final marks.</li>
    </ul>
    <h2 className="text-2xl font-semibold">A separate classroom game</h2>
    <p>In <a href={gameUrl}>Last Bench</a>, your challenge is to pass a secret note to Meera before the bell rings. Play it in your browser.</p>
    <h2 className="text-2xl font-semibold">Contact the team</h2>
    <p>Find <a href="https://www.linkedin.com/company/teacher-sathi/">Teacher Sathi on LinkedIn</a> or <Link href="/support/contact">contact support</Link>. To report a lesson error, include the class, subject, textbook edition and question number. Leave out student details.</p>
  </article>;
}
