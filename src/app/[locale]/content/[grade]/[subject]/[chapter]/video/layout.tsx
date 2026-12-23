import type { Metadata } from "next";
import { getVideoChapter } from "@/lib/data/verifiedVideos";

export function generateMetadata({ params }: {
  params: { grade: string; subject: string; chapter: string; locale: string };
}): Metadata {
  const { grade, subject, chapter, locale } = params;
  const lesson = getVideoChapter(grade, subject, chapter);
  if (!lesson) return { robots: { index: false } };
  const hi = locale === "hi";
  const title = hi ? lesson.info.hi : lesson.info.en;
  return {
    title: hi ? `${title} | वीडियो पाठ` : `${title} | Video lesson`,
    description: hi
      ? `${title} का वीडियो देखें, मुख्य बिंदु पढ़ें और अभ्यास प्रश्न हल करें।`
      : `Watch the ${lesson.className} ${lesson.subjectName} lesson on ${title}, review the key ideas and try the chapter quiz.`,
  };
}

export default function VideoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
