import {getPack} from "@/lib/teaching";
import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/routing";
import { NCERT_SYLLABUS } from "@/lib/data/ncertSyllabus";
import { BookOpen, ArrowRight, HelpCircle } from "lucide-react";

interface HubParams {
  subjectHub: string;
  locale: string;
}

// Helper to parse slugs like 'ncert-class-8-science'
function parseSubjectHubSlug(slug: string) {
  const match = slug.match(/^ncert-class-(\d+)-(.+)$/i);
  if (!match) return null;
  const gradeNum = match[1]; // e.g. "8"
  const subjectSlug = match[2].toLowerCase(); // e.g. "science" or "social-science"

  const className = `Class ${gradeNum}`;
  const ncertClass = NCERT_SYLLABUS[className];
  if (!ncertClass) return null;

  const matchedSubjectKey = Object.keys(ncertClass).find(
    k => k.toLowerCase().replace(/[-\s]/g, "") === subjectSlug.replace(/[-\s]/g, "")
  );

  if (!matchedSubjectKey) return null;

  return {
    className,
    gradeNum,
    subjectName: matchedSubjectKey,
    subjectSlug,
    chapters: ncertClass[matchedSubjectKey],
  };
}

export async function generateStaticParams() {
  const params: Array<{ subjectHub: string }> = [];

  Object.keys(NCERT_SYLLABUS).forEach(className => {
    const gradeNum = className.replace(/Class\s*/i, '');
    const subjects = NCERT_SYLLABUS[className];

    Object.keys(subjects).forEach(subjectName => {
      const subjectSlug = subjectName.toLowerCase().replace(/\s+/g, '-');
      params.push({ subjectHub: `ncert-class-${gradeNum}-${subjectSlug}` });
    });
  });

  return params;
}

export async function generateMetadata({ params }: { params: HubParams }): Promise<Metadata> {
  const info = parseSubjectHubSlug(params.subjectHub);
  if (!info) return {};

  const title = `NCERT ${info.className} ${info.subjectName} Lesson Plans & Worksheets`;
  const description = `Free NCERT ${info.className} ${info.subjectName} lesson objectives, classroom activities, printable worksheets and practice papers by chapter.`;

  return {
    title,
    description,
    keywords: [
      `ncert ${info.className.toLowerCase()} ${info.subjectSlug} lesson plan pdf`,
      `class ${info.gradeNum} ${info.subjectSlug} ncert mind map`,
      `cbse class ${info.gradeNum} ${info.subjectSlug} question paper generator`,
      `teachersathi ncert class ${info.gradeNum} ${info.subjectSlug}`,
    ],
    openGraph: {
      title,
      description,
      url: `https://teacher-sathi.online/${params.subjectHub}`,
      siteName: 'TeacherSathi',
      type: 'article',
    },
  };
}

export default function SubjectHubPage({ params }: { params: HubParams }) {
  const info = parseSubjectHubSlug(params.subjectHub);
  if (!info) {
    notFound();
  }

  const subjectPath = `/content/class-${info.gradeNum}/${info.subjectSlug}`;
  const questions = [
    {
      question: `How can I print a ${info.subjectName} practice paper?`,
      answer: "Choose a chapter, open Practice papers and select A, B or C. Use the print control to print the paper or save a PDF.",
    },
    {
      question: "How can I prepare a lesson for the smartboard?",
      answer: "Open a chapter and choose Smartboard to present the lesson, or select Download PPTX to save slides for offline use.",
    },
  ];
  const jsonLdFaq = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: questions.map(({question, answer}) => ({
      "@type": "Question", name: question, acceptedAnswer: {"@type": "Answer", text: answer},
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}/>
      {/* Header Banner */}
      <div className="bg-[#14532D] text-white py-14 px-4 border-b border-emerald-800">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <span>NCERT Curriculum Hub</span> &bull; <span>{info.className}</span> &bull; <span>{info.subjectName}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-serif tracking-tight">
            NCERT {info.className} {info.subjectName} Lesson Plans &amp; Worksheets
          </h1>
          <p className="text-emerald-100 text-sm sm:text-base max-w-3xl leading-relaxed">
            Compare learning goals for each chapter, then open a lesson for activities, worksheets and slides. <Link className="underline" href={subjectPath}>Search the chapter library</Link>
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-10 space-y-10">
        {/* Chapters Grid */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-700" /> NCERT {info.className} {info.subjectName} Chapters ({info.chapters.length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {info.chapters.map((ch) => (
              <div key={ch.id} className="bg-white border border-slate-200 hover:border-emerald-600/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="flex justify-between items-start">
                  <span className="w-8 h-8 rounded-lg bg-emerald-800 text-white font-black text-xs flex items-center justify-center">
                    {ch.id.toString().padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    Smartboard Ready
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-base">{ch.en}</h3>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">{ch.hi}</p>
                  <p className="text-sm text-slate-600 mt-2" lang={info.subjectSlug === "hindi" ? "hi" : "en"}>{getPack("class-"+info.gradeNum, info.subjectSlug, "chapter-"+ch.id)?.lesson.objective ?? ch.descEn}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-400">Chapter {ch.id}</span>
                  <Link
                    href={`${subjectPath}/chapter-${ch.id}`} aria-label={`Open teaching kit for ${ch.en}`}
                    className="text-emerald-800 hover:text-emerald-900 flex items-center gap-1 group"
                  >
                    Open Teaching Kit <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Voice Search FAQ Section (Targeting Item 20) */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-500" /> Frequently Asked Questions ({info.className} {info.subjectName})
          </h2>

          <div className="space-y-4">
            {questions.map(({question, answer}) => (
              <div key={question} className="border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-sm">{question}</h3>
                <p className="text-sm text-slate-600 mt-1">{answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
