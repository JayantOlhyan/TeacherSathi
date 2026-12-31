import { Metadata } from "next";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return params.locale === "hi" ? {
    title: "एनसीईआरटी पाठ के लिए माइंड मैप",
    description: "पाठ के मुख्य विचारों को जोड़ने का उदाहरण देखें और उन पर आधारित प्रश्न तैयार करें।",
  } : {
    title: "Mind Map Maker for NCERT Chapters",
    description: "Explore a visual concept map, follow the connections between ideas and use them to prepare a lesson or a revision quiz.",
  };
}

export default function MindMapsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
