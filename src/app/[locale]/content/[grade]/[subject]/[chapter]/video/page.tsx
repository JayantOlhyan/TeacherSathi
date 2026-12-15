import { getPack } from "@/lib/teaching";
import LessonPlayer from "./LessonPlayer";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/routing";
import { getVideoChapter } from "@/lib/data/verifiedVideos";

type Params = { grade: string; subject: string; chapter: string; locale: string };

export default function VideoPlayerPage({ params }: { params: Params }) {
  const { grade, subject, chapter, locale } = params;
  const lesson = getVideoChapter(grade, subject, chapter);
  const checkpoint = getPack(grade, subject, chapter)?.lesson;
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
        {lesson?.video && title ? (
          <>
            <LessonPlayer key={lesson.video.videoId} video={lesson.video} title={title} hi={hi} />
            {checkpoint && (
              <section className="mt-8 border-t border-white/20 pt-6">
                <h2 className="text-xl font-semibold">{hi ? "अपनी समझ जाँचें" : "Check your understanding"}</h2>
                <p className="my-4">{checkpoint.exit}</p>
                <details>
                  <summary className="cursor-pointer text-emerald-200 underline">{hi ? "उत्तर देखें" : "Reveal answer"}</summary>
                  <p className="my-3">{checkpoint.answer}</p>
                </details>
                <Link href={back + "/quiz"} className="mt-5 inline-block underline">
                  {hi ? "अध्याय की क्विज़ हल करें" : "Take the chapter quiz"}
                </Link>
              </section>
            )}
          </>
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
