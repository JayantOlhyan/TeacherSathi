"use client";

import { publicPages } from "@/lib/publicPages";
import { usePathname } from "next/navigation";

export default function SEOLinks() {
  const pathname = usePathname() || "/";
  const baseUrl = "https://teacher-sathi.online";

  // Strip leading /en or /hi if present to get clean route path
  const cleanPath = pathname.replace(/^\/(en|hi)(?=\/|$)/, "").replace(/\/$/, "");

  const enUrl = `${baseUrl}${cleanPath || "/"}`;
  const hiUrl = `${baseUrl}/hi${cleanPath}`;
  const page = publicPages.find(entry => entry.path === cleanPath);
  // Translated navigation alone does not make an English article a Hindi edition.
  if (page && !page.hindi) return <link rel="canonical" href={enUrl} />;
  const currentUrl = /^\/hi(?:\/|$)/.test(pathname) ? hiUrl : enUrl;

  if (!page) return <link rel="canonical" href={currentUrl} />;

  return (
    <>
      <link rel="canonical" href={currentUrl} />
      <link rel="alternate" hrefLang="en" href={enUrl} />
      <link rel="alternate" hrefLang="hi" href={hiUrl} />
      <link rel="alternate" hrefLang="x-default" href={enUrl} />
    </>
  );
}
