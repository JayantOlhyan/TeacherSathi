import { notFound } from "next/navigation";
import { getQAData } from "@/lib/data/qaData";
import supplements from "@/lib/teaching/supplements.json";
import QuestionBank from "./QuestionBank";

export default function Questions({params}: {params: {grade: string; subject: string; chapter: string}}) {
  const {grade, subject, chapter} = params;
  const bank = getQAData(grade, subject, chapter);
  if (!bank) notFound();
  const path = [grade, subject, chapter].join("-");
  return <QuestionBank key={path} bank={bank} supplement={supplements.includes(path)} />;
}
