import Image from "next/image";
import {getPack} from "@/lib/teaching";
import routes from "@/lib/teaching/routes.json";

type Props = {grade: string; subject: string; chapter: string; hi: boolean; heading: string};

export default function LessonPreview({grade, subject, chapter, hi, heading}: Props) {
  const pack = getPack(grade, subject, chapter);
  if (!pack) return null;
  const {lesson, source} = pack;
  const diagram = routes[`${grade}/${subject}/${chapter}` as keyof typeof routes];
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const lang = subject === "hindi" ? "hi" : "en";
  const subhead = "mt-6 mb-2 text-xl font-semibold";
  return (
    <section id="lesson" aria-labelledby="lesson-title" className="mt-6 scroll-mt-24 border-t border-[#dce4da] pt-6 leading-7 [overflow-wrap:anywhere]">
      <h2 id="lesson-title" className="mb-2 text-2xl font-semibold">{t("Lesson overview", "पाठ का सार")}</h2>
      <p lang={lang}>{lesson.objective}</p>
      <h3 className={subhead}>{t("Key ideas", "मुख्य बातें")}</h3>
      <ul lang={lang} className="list-disc space-y-1 pl-6">
        {lesson.revision.map(point => <li key={point}>{point}</li>)}
      </ul>
      {diagram && <a className="mt-5 block font-semibold underline underline-offset-4" href={`/teaching/${diagram}.svg`}>
        <Image unoptimized width={900} height={420} src={`/teaching/${diagram}.svg`} alt={heading}
          className="mb-2 h-auto w-full rounded-xl border border-[#dce4da]" />
        {t("Open the full-size concept map", "पूरा अवधारणा चित्र खोलें")}
      </a>}
      <h3 className={subhead}>{t("Worked example", "हल सहित उदाहरण")}</h3>
      <p lang={lang}>{lesson.example}</p>
      <ol lang={lang} className="mt-2 list-decimal space-y-1 pl-6">
        {lesson.steps.map(step => <li key={step}>{step}</li>)}
      </ol>
      <h3 className={subhead}>{t("Classroom activity", "कक्षा गतिविधि")}</h3>
      <p lang={lang}>{lesson.activity}</p>
      <h3 className={subhead}>{t("Check understanding", "समझ की जाँच")}</h3>
      <p lang={lang}>{lesson.exit}</p>
      <details>
        <summary className="cursor-pointer py-3 font-semibold underline underline-offset-4">{t("Show answer", "उत्तर देखें")}</summary>
        <p lang={lang}>{lesson.answer}</p>
      </details>
      <p className="mt-4">{t("NCERT textbook", "एनसीईआरटी पाठ्यपुस्तक")} · <a className="font-semibold underline underline-offset-4" href={source.url}>{source.book} (PDF)</a></p>
    </section>
  );
}
