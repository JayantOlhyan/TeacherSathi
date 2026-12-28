import ClassroomKiosk from "./ClassroomKiosk";
import { classroomSlides } from "@/lib/teaching/classroomSlides";
import investigation from "@/lib/teaching/packs/g8-science-1.json";
import nutrition from "@/lib/teaching/packs/g6-science-3.json";
import reactions from "@/lib/teaching/packs/science-1.json";

const PRESET_CHAPTERS = [
  { grade: "Class 8", chapter: "Chapter 1", pack: investigation },
  { grade: "Class 6", chapter: "Chapter 3", pack: nutrition },
  { grade: "Class 10", chapter: "Chapter 1", pack: reactions },
].map(({ grade, chapter, pack }) => ({
  grade, subject: "Science", chapter, title: pack.source.title,
  slides: classroomSlides(pack.source.title, pack.lesson),
}));

export default function ClassroomPage() {
  return <ClassroomKiosk presets={PRESET_CHAPTERS}/>;
}
