import { Metadata } from "next";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return params.locale === "hi" ? {
    title: "शिक्षकों के लिए सहायता और संपर्क",
    description: "खाते, कक्षा में उपयोग या तकनीकी सवालों के लिए TeacherSathi टीम से संपर्क करें।",
  } : {
    title: "Contact Support",
    description: "Get in touch with the TeacherSathi team. Reach out for classroom onboarding assistance, technical queries, institutional partnerships, or educator support.",
  };
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
