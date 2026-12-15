import type { PresentationSlide } from "@/lib/validations/resources";
import type { Lesson } from "./pptx";

export function classroomSlides(title: string, lesson: Lesson): PresentationSlide[] {
  return [
    { type: "TITLE", title, body: lesson.objective },
    { type: "CONTENT", title: "Key ideas", bullets: lesson.revision },
    { type: "CONTENT", title: "Discuss", body: lesson.example },
    { type: "CONTENT", title: "Reasoning", bullets: lesson.steps },
    { type: "CONTENT", title: "Check your understanding", body: lesson.misconception },
    { type: "ACTIVITY", title: "Class activity", activity_prompt: lesson.activity },
    { type: "CONTENT", title: "Exit question", body: lesson.exit },
    { type: "CONTENT", title: "Suggested answer", body: lesson.answer },
  ];
}
