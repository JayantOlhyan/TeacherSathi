import { Metadata } from "next";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return params.locale === "hi" ? {
    title: "उपयोग की शर्तें",
    description: "TeacherSathi के खाते, शिक्षण सामग्री और उपयोग से जुड़ी शर्तें पढ़ें।",
  } : {
    title: "Terms of Service",
    description: "Review the TeacherSathi Terms of Service. Understand our user guidelines, AI content licensing, educator responsibilities, and platform usage policies.",
  };
}

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
