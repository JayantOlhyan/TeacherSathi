"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { GraduationCap, Eye, EyeOff } from "lucide-react";
import { Link } from "@/i18n/routing";
import { supabase } from "@/lib/supabase";
import { teacherDestination } from "@/lib/teacherAuthDestination";

type Mode = "login" | "signup" | "forgot-password" | "reset-password";
const field = "mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 font-normal text-slate-950 focus:outline-2 focus:outline-green-800";
const link = "font-semibold text-green-800 underline underline-offset-4";
const action = "w-full rounded-xl px-4 py-3 font-bold disabled:opacity-60 disabled:cursor-not-allowed";

export default function TeacherAuthForm({ mode, onSuccess, onNavigate }: {
  mode: Mode;
  onSuccess?: () => void;
  onNavigate?: () => void;
}) {
  const hi = useLocale() === "hi";
  const login = mode === "login";
  const signup = mode === "signup";
  const reset = mode === "reset-password";
  const forgot = mode === "forgot-password";
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [verified, setVerified] = useState(false);
  const [destination, setDestination] = useState("/dashboard");
  const title = {
    login: hi ? "शिक्षक लॉग इन" : "Teacher sign in",
    signup: hi ? "शिक्षक खाता बनाएँ" : "Create a teacher account",
    "forgot-password": hi ? "पासवर्ड भूल गए?" : "Forgot your password?",
    "reset-password": hi ? "नया पासवर्ड चुनें" : "Choose a new password",
  }[mode];
  const button = login ? (hi ? "लॉग इन करें" : "Sign in") : signup ? (hi ? "खाता बनाएँ" : "Create account")
    : forgot ? (hi ? "लिंक भेजें" : "Send reset link") : (hi ? "पासवर्ड बदलें" : "Update password");
  const failed = hi ? "अनुरोध पूरा नहीं हुआ। विवरण जाँचें और फिर प्रयास करें।" : "Request failed. Check your details and try again.";
  const expired = hi ? "लिंक अमान्य है या समाप्त हो गया है। इसी ब्राउज़र में नया लिंक खोलें।" : "This link is invalid or expired. Request a fresh link and open it in this browser.";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setDestination(teacherDestination(params.get("redirectTo")));
    setReady(true);
    if (params.has("error")) setError(expired);
    if (!reset || !supabase) return;
    let active = true;
    supabase.auth.getUser().then(({data, error}) => {
      if (!active) return;
      if (error || !data.user) setError(expired);
      else setVerified(true);
    }).catch(() => { if (active) setError(expired); });
    return () => { active = false; };
  }, [reset, expired]);

  const disabled = !ready || !supabase || busy || (reset && !verified);
  const callback = () => {
    const url = new URL("/api/auth/callback", window.location.origin);
    if (forgot) url.searchParams.set("flow", "recovery");
    else url.searchParams.set("redirectTo", destination);
    return url.toString();
  };

  async function google() {
    if (disabled || !supabase) return;
    setBusy(true);
    setError("");
    try {
      const result = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
      if (!result.error && result.data.url) return;
    } catch { /* Leave the session unchanged on provider failure. */ }
    setBusy(false);
    setError(hi ? "Google लॉग इन उपलब्ध नहीं है। ईमेल से प्रयास करें।" : "Google sign-in is unavailable. Try your email and password.");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || !supabase) return;
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") ?? "").trim();
    const password = String(values.get("password") ?? "");
    setBusy(true);
    setError("");
    try {
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: callback() });
        if (error) throw error;
        setNotice(hi ? "यदि खाता मौजूद है तो ईमेल में मिला लिंक इसी ब्राउज़र में खोलें।" : "If the account exists, open the link in your email in this browser.");
        return;
      }
      if (reset) {
        if (password !== values.get("confirm")) {
          setError(hi ? "पासवर्ड मेल नहीं खाते।" : "The passwords do not match.");
          return;
        }
        const { data, error } = await supabase.auth.updateUser({ password });
        if (error || !data.user) throw error;
        setNotice(hi ? "पासवर्ड बदल गया है।" : "Your password has been updated.");
        return;
      }
      const { data, error } = signup
        ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: callback() } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.status === 429 ? (hi ? "कुछ देर बाद फिर प्रयास करें।" : "Too many requests. Please wait and try again.")
          : login ? (hi ? "लॉग इन नहीं हुआ। ईमेल और पासवर्ड जाँचें।" : "Could not sign in. Check your email, password and email confirmation.") : failed);
        return;
      }
      if (signup && !data.session && data.user) {
        setNotice(hi ? "पुष्टि के लिए अपना ईमेल जाँचें और लिंक इसी ब्राउज़र में खोलें।" : "Check your inbox for a confirmation link and open it in this browser.");
        return;
      }
      if (!data.session || !data.user) throw new Error();
      if (onSuccess) onSuccess();
      else window.location.assign(destination);
    } catch {
      setError(failed);
    } finally {
      setBusy(false);
    }
  }

  const next = destination === "/dashboard" ? "" : "?redirectTo=" + encodeURIComponent(destination);
  return (
    <section className="mx-auto w-full max-w-md rounded-3xl border border-green-950/10 bg-white p-6 text-slate-900 shadow-lg sm:p-8">
      <div className="mb-5 flex items-center gap-2 font-bold text-green-800"><GraduationCap aria-hidden /> Teacher Sathi</div>
      <h1 className="mb-5 text-2xl font-bold">{title}</h1>
      {!supabase && <p role="alert" className="mb-4 text-red-800">{hi ? "खाता सेवा अभी उपलब्ध नहीं है।" : "Account services are currently unavailable."}</p>}
      {error && <p role="alert" className="mb-4 text-red-800">{error}</p>}
      {notice ? <p role="status">{notice}</p> : (
        <form method="post" onSubmit={submit} aria-busy={busy} className="space-y-4">
          {!reset && <label className="block font-semibold">{hi ? "शिक्षक का ईमेल" : "Teacher email"}
            <input className={field} name="email" type="email" autoComplete="email" required disabled={disabled} />
          </label>}
          {!forgot && <label className="block font-semibold">{hi ? "पासवर्ड" : "Password"}
            <span className="relative block">
              <input className={field + " pr-14"} name="password" type={show ? "text" : "password"} autoComplete={login ? "current-password" : "new-password"} minLength={login ? undefined : 8} required disabled={disabled} />
              <button className="absolute inset-y-0 right-0 px-4" type="button" aria-label={hi ? "पासवर्ड दिखाएँ" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
            </span>
            {!login && <span className="text-sm font-normal">{hi ? "कम से कम 8 अक्षर" : "Use at least 8 characters."}</span>}
          </label>}
          {reset && <label className="block font-semibold">{hi ? "पासवर्ड दोहराएँ" : "Confirm password"}
            <input className={field} name="confirm" type="password" autoComplete="new-password" required disabled={disabled} />
          </label>}
          {login && <Link onClick={onNavigate} className={link + " inline-block"} href="/forgot-password">{hi ? "पासवर्ड भूल गए?" : "Forgot password?"}</Link>}
          <button type="submit" disabled={disabled} className={action + " bg-green-800 text-white hover:bg-green-900"}>{busy ? "…" : button}</button>
          {(login || signup) && process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true" && <button type="button" disabled={disabled} onClick={google} className={action + " border border-slate-300 hover:bg-green-50"}>{hi ? "Google से जारी रखें" : "Continue with Google"}</button>}
        </form>
      )}
      <div className="my-5 flex flex-wrap gap-4 text-sm">
        {reset && !notice && <Link className={link} href="/forgot-password">{hi ? "नया लिंक भेजें" : "Request another link"}</Link>}
        <Link onClick={onNavigate} className={link} href={reset && notice ? "/dashboard" : (login ? "/signup" : "/login") + next}>
          {reset && notice ? (hi ? "डैशबोर्ड खोलें" : "Open dashboard") : login ? (hi ? "शिक्षक खाता बनाएँ" : "Create a teacher account") : (hi ? "लॉग इन करें" : "Back to sign in")}
        </Link>
      </div>
      <p className="border-t pt-4 text-sm text-slate-600">
        {hi ? "AI से बनी सामग्री में गलतियाँ हो सकती हैं। कक्षा में उपयोग से पहले जाँचें। विद्यार्थियों की निजी जानकारी साझा न करें।" : "AI can make mistakes. Review materials before classroom use. Do not enter student information."}
      </p>
      <div className="mt-3 flex gap-4 text-sm">
        <Link onClick={onNavigate} href="/terms" className={link}>{hi ? "शर्तें" : "Terms"}</Link>
        <Link onClick={onNavigate} href="/privacy" className={link}>{hi ? "गोपनीयता" : "Privacy"}</Link>
      </div>
    </section>
  );
}
