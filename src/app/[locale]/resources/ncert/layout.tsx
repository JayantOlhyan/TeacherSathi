import { Metadata } from "next";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return params.locale === "hi" ? {
    title: "कक्षा 6 से 10 की एनसीईआरटी शिक्षण सामग्री",
    description: "विषय चुनें और देखें कि पाठ के लिए सवाल, गतिविधि और समझ की जाँच कैसे तैयार करें।",
  } : {
    title: "NCERT Teaching Resources for Classes 6–10",
    description: "Browse subject examples and plan an NCERT class with a starter question, a short activity and an exit ticket. Sign in for the chapter library.",
  };
}

export default function NcertLayout({ children }: { children: React.ReactNode }) {
  return children;
}
