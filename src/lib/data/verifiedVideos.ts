import { NCERT_SYLLABUS } from "./ncertSyllabus";

import sources from "./videoLessons.json";

export type VideoSource = (typeof sources)[keyof typeof sources];
const lessons: Record<string, VideoSource> = sources;

// Match the title too, since a new edition can reuse a chapter number.
const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

export function getVideoChapter(grade: string, subject: string, chapter: string) {
  const className = Object.keys(NCERT_SYLLABUS).find(name => slug(name) === grade);
  if (!className) return;
  const subjects = NCERT_SYLLABUS[className];
  const subjectName = Object.keys(subjects).find(name => slug(name) === subject);
  if (!subjectName) return;
  const info = subjects[subjectName].find(item => chapter === `chapter-${item.id}`);
  if (!info) return;
  const lesson = lessons[`${grade}/${subject}/${chapter}`];
  const video = lesson?.chapterTitle === info.en ? lesson : undefined;
  return { className, subjectName, info, video, videoId: video?.videoId };
}

export function getVideoId(grade: string, subject: string, chapter: string): string | undefined {
  return getVideoChapter(grade, subject, chapter)?.videoId;
}
