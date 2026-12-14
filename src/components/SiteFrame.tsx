"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/routing";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Breadcrumbs from "./Breadcrumbs";
import NetworkStatusIndicator from "./NetworkStatusIndicator";

export default function SiteFrame({children}:{children:React.ReactNode}) {
  const path = usePathname();
  const hi = useLocale() === "hi";
  const workspace = /^\/(dashboard|admin|classroom|demo|student)(\/|$)/.test(path) || /\/(video|test|quiz)$/.test(path);
  const auth = /^\/(auth|login|signup|reset-password|forgot-password)(\/|$)/.test(path);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (workspace) return;
    const sub = supabase?.auth.onAuthStateChange((_, session) => setSignedIn(Boolean(session?.user)));
    return () => sub?.data.subscription.unsubscribe();
  }, [workspace]);
  const crumbs = /^\/(support|about|compare|for)\//.test(path);
  return <>
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-brand focus:p-3 focus:text-white">
      {hi ? "मुख्य सामग्री पर जाएँ" : "Skip to main content"}
    </a>
    {!workspace && <Navbar signedIn={signedIn} />}
    {crumbs && <Breadcrumbs/>}
    <div id="main-content" tabIndex={-1} role={workspace ? undefined : "main"} className="w-full">
      {children}
    </div>
    {!workspace && !auth && !path.endsWith("/practice") && <Footer signedIn={signedIn}/>}
    <NetworkStatusIndicator />
  </>;
}
