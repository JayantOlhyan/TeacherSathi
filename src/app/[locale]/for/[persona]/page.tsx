import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/routing";
import { CheckCircle2, ArrowRight, Zap } from "lucide-react";

interface PersonaData {
  title: string;
  badge: string;
  heroHeadline: string;
  heroSubheadline: string;
  benefits: string[];
  example: string;
}

const PERSONAS: Record<string, PersonaData> = {
  "kvs-teachers": {
    title: "TeacherSathi for KVS Teachers | NCERT Lesson Planning",
    badge: "Kendriya Vidyalaya",
    heroHeadline: "Plan one NCERT lesson for parallel KVS sections",
    heroSubheadline: "Prepare a common learning goal and exit question for two sections, then adapt the activity for the time and equipment in each room.",
    benefits: [
      "Check the chapter and edition against your school’s teaching schedule.",
      "Put the same prompt on a smartboard in one section and on paper in the other.",
      "Compare the errors on both exit tickets before deciding what to revisit."
    ],
    example: "Ask both sections to draw two rectangles with a perimeter of 24 cm. A 5 × 7 rectangle and a 4 × 8 rectangle have different areas, 35 and 32 square centimetres. Ask why the same length of fence encloses different amounts of land."
  },
  "cbse-teachers": {
    title: "AI Tools for CBSE Teachers | TeacherSathi",
    badge: "Classes 6–10",
    heroHeadline: "AI tools for CBSE lesson plans and classroom quizzes",
    heroSubheadline: "Use an NCERT topic to plan a classroom activity, practise a competency and check understanding with a short quiz in Hindi or English.",
    benefits: [
      "Choose a skill students can demonstrate, such as explaining a percentage change.",
      "Write one question that asks for a calculation and another that asks for the reasoning.",
      "Review the answer key and turn a common error into a discussion prompt."
    ],
    example: "A ₹500 bag goes up by 20% and then down by 20%. Is it back to ₹500? The new price is ₹600, so the discount is ₹120. Ask students to explain why the final price is ₹480 even though the percentages match."
  },
  "state-board-teachers": {
    title: "TeacherSathi for State Board Teachers | Bilingual Lessons",
    badge: "Hindi and English",
    heroHeadline: "Adapt NCERT activities to your state board textbook",
    heroSubheadline: "Match a lesson to your textbook by concept, check the terms in your edition and prepare a bilingual explanation for the classroom.",
    benefits: [
      "Match the learning goal first. Chapter numbers can differ across boards.",
      "Write the local textbook term next to its English equivalent.",
      "Replace unfamiliar examples with objects students see at home or in the market."
    ],
    example: "Write अनुपात and ratio side by side. A fruit seller packs 2 oranges for every 3 guavas. Ask how many guavas go with 8 oranges. Students can draw four groups to show why the answer is 12, then explain the grouping in their own words."
  }
};

export async function generateStaticParams() {
  return [
    { persona: "kvs-teachers" },
    { persona: "cbse-teachers" },
    { persona: "state-board-teachers" },
  ];
}

export async function generateMetadata({ params }: { params: { persona: string } }): Promise<Metadata> {
  const p = PERSONAS[params.persona];
  if (!p) return {};

  return {
    title: {absolute: p.title},
    description: p.heroSubheadline,
    openGraph: {
      title: p.title,
      description: p.heroSubheadline,
      url: `https://teacher-sathi.online/for/${params.persona}`,
      siteName: 'TeacherSathi',
    },
  };
}

export default function PersonaLandingPage({ params }: { params: { persona: string } }) {
  const p = PERSONAS[params.persona];
  if (!p) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-24">
      
      {/* Hero Header */}
      <div className="bg-[#14532D] text-white py-16 px-4 border-b border-emerald-800">
        <div className="max-w-5xl mx-auto space-y-4 text-center">
          <span className="inline-block px-3 py-1 bg-emerald-800 text-emerald-300 rounded-full text-xs font-extrabold uppercase tracking-wider border border-emerald-700">
            {p.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black font-serif tracking-tight">{p.heroHeadline}</h1>
          <p className="text-emerald-100 text-sm sm:text-base max-w-3xl mx-auto leading-relaxed">{p.heroSubheadline}</p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="px-8 py-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-full text-sm shadow-lg transition-transform active:scale-95 flex items-center gap-2 cursor-pointer border border-amber-400"
            >
              <span>Create a free account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-12 space-y-10">
        {/* Benefits Card */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-2xl font-black text-slate-900 font-serif flex items-center gap-2">
            <Zap className="w-6 h-6 text-amber-500" /> How to prepare the lesson
          </h2>

          <ul className="space-y-4">
            {p.benefits.map((b, idx) => (
              <li key={idx} className="flex items-center gap-3 text-slate-800 text-sm font-bold bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <section className="bg-emerald-900 rounded-3xl p-8 text-white space-y-4 leading-7">
          <h2 className="text-2xl font-semibold">Try this with your class</h2>
          <p>{p.example}</p>
          <p>Use the <Link className="underline" href="/resources/lesson-plans">lesson plan template</Link> to time the activity or prepare a follow-up with the <Link className="underline" href="/resources/quiz-generator">quiz generator</Link>.</p>
        </section>
      </div>
    </div>
  );
}
