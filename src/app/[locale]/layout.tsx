import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Source_Serif_4, Noto_Sans_Devanagari } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import SiteFrame from "@/components/SiteFrame";
import SEOLinks from "@/components/SEOLinks";
import "../globals.css";

export const dynamic = "force-dynamic";

const plex = IBM_Plex_Sans({
  subsets: ["latin"], weight: ["400", "500", "600", "700"],
  display: "swap", variable: "--font-plex",
});
const editorial = Source_Serif_4({
  subsets: ["latin"], display: "swap", variable: "--font-editorial",
});
const hindi = Noto_Sans_Devanagari({
  subsets: ["devanagari"], display: "swap", variable: "--font-hindi",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#14532D",
};

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const isHi = locale === 'hi';
  const title = isHi ? "TeacherSathi — कक्षा 6 से 10 के लिए शिक्षण सामग्री" : "TeacherSathi | AI Teaching Platform for CBSE Teachers";
  const description = isHi ? "अध्याय के अनुसार पाठ योजनाएँ, अभ्यास पत्र, प्रश्नोत्तरी और स्मार्टबोर्ड सामग्री खोजें।" : "Plan NCERT lessons for Classes 6–10, create CBSE worksheets and run classroom quizzes in Hindi and English. Explore TeacherSathi’s tools for Indian teachers.";
  
  return {
    metadataBase: new URL("https://teacher-sathi.online"),
    title: {
      template: '%s – TeacherSathi',
      default: title,
    },
    description,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: locale === 'hi' ? 'hi_IN' : 'en_IN',
      alternateLocale: locale === 'hi' ? ['en_IN'] : ['hi_IN'],
      url: isHi ? "https://teacher-sathi.online/hi" : "https://teacher-sathi.online/",
      siteName: 'TeacherSathi',
      title, description,
      images: [
        {
          url: 'https://teacher-sathi.online/logo-horizontal.png',
          width: 1200,
          height: 630,
          alt: 'TeacherSathi',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title, description,
      images: ['https://teacher-sathi.online/logo-horizontal.png'],
    },
    manifest: '/manifest.webmanifest',
    icons: {
      icon: '/favicon-green.png',
      shortcut: '/favicon-green.png',
      apple: '/icons/apple-touch-icon.png',
    },
    verification: {
      google: '-a0wyjaTybF3gldEtwwHLwq_ChLau7TLls8Q1KFF7lE',
      other: {
        'msvalidate.01': '8F5A67C29F944D12B18E6F01103E999E',
      },
    },
  };
}

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'hi' }];
}

export default async function RootLayout({
  children,
  params: {locale}
}: Readonly<{
  children: React.ReactNode;
  params: {locale: string};
}>) {
  setRequestLocale(locale === "hi" ? "hi" : "en");
  const messages = await getMessages();

  const organization = {
    "@context": "https://schema.org", "@type": "EducationalOrganization",
    name: "TeacherSathi", url: "https://teacher-sathi.online",
    logo: "https://teacher-sathi.online/logo-horizontal.png", areaServed: "IN",
  };
  const app = {
    "@context": "https://schema.org", "@type": "WebApplication", name: "TeacherSathi",
    applicationCategory: "EducationalApplication", operatingSystem: "Web",
    audience: {"@type": "EducationalAudience", educationalRole: "Teacher"},
    inLanguage: ["en-IN", "hi-IN"],
  };
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <SEOLinks />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([organization,app]) }}/>
      </head>
      <body className={`${plex.variable} ${editorial.variable} ${hindi.variable} font-sans antialiased bg-background text-foreground`}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <SiteFrame>{children}</SiteFrame>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
