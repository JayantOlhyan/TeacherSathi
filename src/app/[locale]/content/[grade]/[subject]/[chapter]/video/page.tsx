"use client";

import { useState } from "react";
import { ArrowLeft, ExternalLink, Play } from "lucide-react";
import { Link } from "@/i18n/routing";
import { getVideoChapter } from "@/lib/data/verifiedVideos";

type Params = { grade: string; subject: string; chapter: string; locale: string };

export default function VideoPlayerPage({ params }: { params: Params }) {
  const { grade, subject, chapter, locale } = params;
  const lesson = getVideoChapter(grade, subject, chapter);
  const hi = locale === "hi";
  const title = hi ? lesson?.info.hi : lesson?.info.en;
  const back = lesson ? `/content/${grade}/${subject}/${chapter}` : "/content";
  const backLabel = lesson
    ? (hi ? "अध्याय पर लौटें" : "Back to chapter")
    : (hi ? "पाठ्यक्रम देखें" : "Browse chapters");

  return (
    <main className="min-h-screen bg-[#0B261A] px-5 py-8 text-white sm:px-10">
      <div className="mx-auto max-w-5xl">
        <Link href={back} className="inline-flex items-center gap-2 py-3 text-emerald-100 hover:underline">
          <ArrowLeft aria-hidden size={18} /> {backLabel}
        </Link>
        {lesson && (
          <p className="mt-6 text-sm text-emerald-200">
            {lesson.className} · {lesson.subjectName} · {hi ? "अध्याय" : "Chapter"} {lesson.info.id}
          </p>
        )}
        <h1 className="mb-6 mt-2 text-3xl font-semibold sm:text-4xl">
          {title ?? (hi ? "अध्याय नहीं मिला" : "Chapter not found")}
        </h1>
        {lesson?.videoId && title ? (
          <LessonPlayer key={lesson.videoId} videoId={lesson.videoId} title={title} hi={hi} />
        ) : lesson ? (
          <p role="status" className="rounded-xl bg-white/10 p-6 text-emerald-50">
            {hi ? "इस अध्याय के लिए अभी तक कोई पूर्ण वीडियो पाठ सत्यापित नहीं हुआ है।" :
              "We haven’t verified a full video lesson for this chapter yet."}
          </p>
        ) : null}
      </div>
    </main>
  );
}

function LessonPlayer({ videoId, title, hi }: { videoId: string; title: string; hi: boolean }) {
  const [loaded, setLoaded] = useState(false);
  function play() {
    setLoaded(true);
    try {
      localStorage.setItem("last_sathi_view", window.location.pathname);
      localStorage.setItem("last_sathi_view_title", `Video · ${title}`);
    } catch {
      // Lesson playback remains available when the browser blocks local storage.
    }
  }

  return (
    <section aria-label={title}>
      <div className="aspect-video overflow-hidden rounded-xl border border-white/20 bg-black">
        {loaded ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
            className="h-full w-full"
            title={title}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={play}
            className="flex h-full w-full items-center justify-center gap-3 bg-[#103D2A] text-lg font-semibold hover:bg-[#155136] focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4">
            <Play aria-hidden fill="currentColor" />
            {hi ? "YouTube पर पाठ चलाएँ" : "Play YouTube lesson"}
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-emerald-100">English Chatterbox</p>
        <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 py-3 font-medium underline underline-offset-4">
          {hi ? "YouTube पर अलग से खोलें" : "Open on YouTube"} <ExternalLink aria-hidden size={16} />
        </a>
      </div>
    </section>
  );
}
