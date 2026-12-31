import { Metadata } from "next";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return params.locale === "hi" ? {
    title: "गोपनीयता नीति",
    description: "जानें कि TeacherSathi आपकी जानकारी का उपयोग कैसे करता है और गोपनीयता से जुड़े प्रश्न कहाँ भेजें।",
  } : {
    title: "Privacy Policy",
    description: "Read the TeacherSathi Privacy Policy. Learn how we safeguard educator and student data, protect classroom privacy, and uphold strict government standards.",
  };
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
