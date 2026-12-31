import { Metadata } from "next";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return params.locale === "hi" ? {
    title: "कक्षा 10 की विज्ञान और गणित प्रश्नोत्तरी",
    description: "तीन बहुविकल्पीय प्रश्न हल करें। हर उत्तर की व्याख्या पढ़ें और कक्षा में अगला सवाल पूछें।",
  } : {
    title: "CBSE Quiz Generator Demo for Class 10 Teachers",
    description: "Try three science or maths questions in English or Hindi. Check each answer, read the explanation and use a follow-up question in class.",
  };
}

export default function QuizGeneratorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
