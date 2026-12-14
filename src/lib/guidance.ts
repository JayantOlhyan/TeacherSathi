import { hasQuiz } from "./data/availableQuizzes";
import { NCERT_SYLLABUS } from "./data/ncertSyllabus";

type Request = { grade: string; subject: string; chapter: string; prompt: string };
type Guidance = { message: string; links: { href: string; label: string }[] };

// Contiguous chapter ranges in teaching/index.ts. Do not ship the question banks to the browser.
const lastPackedChapter: Record<string, number> = {
  "class-6/mathematics": 10,
  "class-10/mathematics": 14,
  "class-10/science": 13,
};

const tasks = [
  [/\b(?:quiz(?:zes)?|mcqs?)\b|क्विज़?|बहुविकल्पी|प्रश्नोत्तरी|एमसीक्यू/i, "quiz", "Quiz", "प्रश्नोत्तरी"],
  [/\bwork[ -]?sheets?\b|कार्य[ -]?पत्र|वर्कशीट|अभ्यास पत्रक/i, "worksheet", "Worksheet", "कार्यपत्रक"],
  [/\blesson[ -]?plans?\b|पाठ[ -]?योजना|लेसन प्लान/i, "lesson", "Lesson plan", "पाठ योजना"],
  [/\b(?:revision|revise|recap|review)\b|पुनरावृत्ति|दोहर|रिवीज़?न/i, "revision", "Revision", "पुनरावृत्ति"],
  [/\b(?:presentations?|pptx?|slides?|smartboard|powerpoint)\b|प्रस्तुति|पीपीटी|स्लाइड|स्मार्टबोर्ड/i, "board", "Presentation", "प्रस्तुति"],
  [/\b(?:papers?|tests?|mock exams?)\b|प्रश्न[ -]?पत्र|परीक्षा|पेपर|अभ्यास पत्र(?!क)/i, "paper", "Practice paper", "अभ्यास प्रश्नपत्र"],
  [/\bactivit(?:y|ies)\b|गतिविधि|क्रियाकलाप/i, "activity", "Pair activity in lesson plan", "पाठ योजना में जोड़ी गतिविधि"],
] as const;

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

export function getGuidance({ grade, subject, chapter, prompt }: Request): Guidance {
  const hi = /[\u0900-\u097f]/.test(prompt);
  const group = Object.keys(NCERT_SYLLABUS).find(name => slug(name) === grade);
  const subjects = group && NCERT_SYLLABUS[group];
  const name = subjects && Object.keys(subjects).find(key => slug(key) === subject);
  const info = subjects && name && subjects[name].find(item => chapter === `chapter-${item.id}`);
  if (!info) return {
    message: hi ? "कृपया सूची से कक्षा, विषय और अध्याय चुनें।" : "Choose a valid class, subject and chapter from the syllabus.",
    links: [],
  };

  const base = `/content/${grade}/${subject}/${chapter}`;
  const title = hi ? info.hi : info.en;
  const pack = info.id <= (lastPackedChapter[`${grade}/${subject}`] ?? 0);
  const links: Guidance["links"] = [];
  const missing: string[] = [];
  for (const [pattern, view, en, hindi] of tasks) {
    if (!pattern.test(prompt)) continue;
    const label = hi ? hindi : en;
    if (view === "quiz" ? !hasQuiz(grade, subject, chapter) : !pack) {
      missing.push(label);
      continue;
    }
    if (view === "quiz") {
      links.push({ href: base + "/quiz", label });
    } else if (view === "paper") {
      const choice = prompt.match(/(?:paper|पेपर|प्रश्नपत्र)\s*([abc])\b/i)?.[1].toUpperCase();
      for (const variant of choice ? [choice] : ["A", "B", "C"]) {
        links.push({ href: base + "/practice?view=" + variant, label: label + " " + variant });
      }
    } else {
      const href = base + "/practice?view=" + (view === "activity" ? "lesson" : view);
      if (!links.some(link => link.href === href)) links.push({ href, label });
    }
  }

  if (!links.length && !missing.length) return {
    message: hi ? "यह अनुरोध समझ नहीं आया। प्रश्नोत्तरी, कार्यपत्रक, पाठ योजना, पुनरावृत्ति, प्रस्तुति, अभ्यास प्रश्नपत्र या गतिविधि चुनें।"
      : "I couldn’t match that request. Try quiz, worksheet, lesson plan, revision, presentation, practice paper or activity.",
    links: [],
  };
  const message = missing.length
    ? (hi ? `${title} के लिए उपलब्ध नहीं है — ${missing.join(", ")}।` : `Unavailable for ${title} — ${missing.join(", ")}.`)
    : (hi ? `${title} के लिए नीचे दी गई सामग्री खोलें।` : `Open the requested materials for ${title}.`);
  return { message, links };
}
