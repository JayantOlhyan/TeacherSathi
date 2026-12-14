"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link } from "@/i18n/routing";
import { supabase } from "@/lib/supabase";
import { preparePromo } from "@/lib/teacherPromo";
import { teacherDestination } from "@/lib/teacherAuthDestination";

type Mode = "login" | "signup" | "forgot-password" | "reset-password";
const field = "mt-1.5 block w-full min-h-12 rounded-lg border border-[#87978A] bg-white px-3 py-2 text-base font-normal text-[#1A2E20] focus:border-[#14532D]";
const link = "font-semibold text-[#14532D] underline decoration-[#779881] underline-offset-4 hover:decoration-current";
const action = "min-h-12 w-full rounded-lg px-3 py-2 text-base font-semibold disabled:opacity-60 disabled:cursor-not-allowed";

export default function TeacherAuthForm({ mode, onSuccess, onNavigate }: {
  mode: Mode;
  onSuccess?: () => void;
  onNavigate?: () => void;
}) {
  const hi = useLocale() === "hi";
  const attempt = useRef("");
  const numeric = process.env.NEXT_PUBLIC_EMAIL_OTP_ENABLED === "true";
  const login = mode === "login";
  const signup = mode === "signup";
  const reset = mode === "reset-password";
  const forgot = mode === "forgot-password";
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [useCode, setUseCode] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [promo, setPromo] = useState("");
  const [seconds, setSeconds] = useState(0);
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

  useEffect(() => {
    if (!seconds) return;
    const timer = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  const disabled = !ready || !supabase || busy || (reset && !verified);
  const callback = () => {
    const url = new URL("/api/auth/callback", window.location.origin);
    if (forgot) url.searchParams.set("flow", "recovery");
    else url.searchParams.set("redirectTo", destination);
    if (signup && attempt.current) url.searchParams.set("attempt", attempt.current);
    return url.toString();
  };

  const throttled = hi ? "बहुत अधिक अनुरोध। थोड़ी देर बाद फिर प्रयास करें।" : "Too many requests. Please wait before trying again.";

  async function prepareSignup() {
    if (!signup) return true;
    const id = await preparePromo(promo.trim());
    if (id !== false) { attempt.current = id; return true; }
    setError(hi ? "प्रोमो कोड अमान्य है। कोड जाँचें या खाली छोड़ें।" : "Invalid promo code. Check it or leave it blank.");
    return false;
  }

  function finish() {
    if (signup) window.location.assign("/api/auth/finish?redirectTo=" + encodeURIComponent(destination) + "&attempt=" + attempt.current);
    else if (onSuccess) onSuccess();
    else window.location.assign(destination);
  }

  async function sendCode(email: string) {
    if (!supabase) return;
    const options = { emailRedirectTo: callback() };
    const { error } = signup && !useCode
      ? await supabase.auth.resend({ type: "signup", email, options })
      : await supabase.auth.signInWithOtp({ email, options: { ...options, shouldCreateUser: signup } });
    if (error) {
      setError(error.status === 429 ? throttled : login
        ? (hi ? "कोड नहीं भेज सके। ईमेल जाँचें या नया खाता बनाएँ।" : "Could not send a code. Check your email address or create an account.")
        : failed);
      return;
    }
    if (!numeric) { setNotice(hi ? "ईमेल में मिला लिंक इसी ब्राउज़र में खोलें।" : "Open the emailed link in this browser."); return; }
    setSentTo(email);
    setSeconds(60);
  }

  async function resend() {
    if (disabled || !sentTo || seconds) return;
    setBusy(true);
    setError("");
    try {
      await sendCode(sentTo);
    } catch {
      setError(failed);
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    if (disabled || !supabase) return;
    setBusy(true);
    setError("");
    try {
      if (!(await prepareSignup())) {
        setBusy(false);
        return;
      }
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
      if (sentTo) {
        const token = String(values.get("otp") ?? "").trim();
        const { data, error } = await supabase.auth.verifyOtp({ email: sentTo, token, type: "email" });
        if (error || !data.session || !data.user) {
          setError(error?.status === 429 ? throttled : (hi ? "कोड गलत है या समय समाप्त हो गया है। नया कोड माँगें।" : "That code is invalid or expired. Try the latest code or request another."));
          return;
        }
        finish();
        return;
      }
      if (!(await prepareSignup())) return;
      if (useCode) {
        await sendCode(email);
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
        if (!numeric) { setNotice(hi ? "ईमेल में मिला लिंक इसी ब्राउज़र में खोलें।" : "Open the emailed link in this browser."); return; }
        setSentTo(email);
        setSeconds(60);
        return;
      }
      if (!data.session || !data.user) throw new Error();
      finish();
    } catch {
      setError(failed);
    } finally {
      setBusy(false);
    }
  }

  const next = destination === "/dashboard" ? "" : "?redirectTo=" + encodeURIComponent(destination);
  return (
    <section className="mx-auto w-full min-w-0 max-w-[30rem] rounded-2xl bg-white p-5 text-[#1A2E20] sm:p-8">
      <h1 className="mb-5 text-balance text-3xl font-semibold leading-snug text-[#14532D] sm:text-[2.125rem]">{title}</h1>
      {!supabase && <p role="alert" className="mb-4 rounded-lg border-l-4 border-red-700 bg-red-50 p-3 text-red-900">{hi ? "खाता सेवा अभी उपलब्ध नहीं है।" : "Account services are currently unavailable."}</p>}
      {error && <p role="alert" className="mb-4 rounded-lg border-l-4 border-red-700 bg-red-50 p-3 text-red-900">{error}</p>}
      {notice ? <p role="status" className="rounded-lg bg-[#E8F3EA] p-4 leading-7 text-[#14532D]">{notice}</p> : (
        <form method="post" onSubmit={submit} aria-busy={busy} className="space-y-3.5">
          {(login || signup) && !sentTo && <>
            {signup && <label className="block text-[0.9375rem] font-semibold">{hi ? "प्रोमो कोड (वैकल्पिक)" : "Promo code (optional)"}
              <input placeholder="FREE100" className={field+" placeholder:text-[#67816e]/70"} value={promo} onChange={event => setPromo(event.target.value)} maxLength={64} autoComplete="off" spellCheck={false} disabled={disabled} />
              {!promo.trim() ? <span className="mt-1.5 block text-sm font-normal leading-5 text-[#405C4C]">
                {hi ? "आजीवन शिक्षक सुविधाओं के लिए FREE100 लिखें।" : "Enter FREE100 for lifetime teacher access."}
              </span> : <span className="mt-1.5 block text-sm font-normal leading-5 text-[#405C4C]">{hi ? "खाता सत्यापन के बाद मान्य कोड से आजीवन शिक्षक सुविधाएँ मिलेंगी।" : "A valid code unlocks lifetime teacher access after verification. Complete signup here within 24 hours."}</span>}
            </label>}
            {process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED !== "false" && <button type="button" disabled={disabled} onClick={google} className={action + " border border-[#14532D] bg-[#14532D] text-white hover:bg-[#1A5135]"}>{hi ? "Google से जारी रखें" : "Continue with Google"}</button>}
            {!numeric && <p className="text-sm leading-5 text-[#485C4C]">{hi ? "नए खातों के लिए Google चुनें। ईमेल अभी केवल प्रोजेक्ट टीम के लिए उपलब्ध है।" : "New here? Choose Google. Email delivery is currently limited to the project team."}</p>}
            <div className="grid grid-cols-2 rounded-xl bg-[#F2F4EF] p-1" role="group" aria-label={hi ? "ईमेल सत्यापन का तरीका" : "Email verification method"}>
              {[false, true].map(code => <button key={String(code)} type="button" disabled={disabled} aria-pressed={useCode === code}
                className={action + (useCode === code ? " border border-[#8EA589] bg-[#E8F3EA] text-[#14532D]" : " text-[#405C4C]")}
                onClick={() => { setUseCode(code); setError(""); setShow(false); }}>
                {code ? (numeric ? (hi ? "ईमेल OTP" : "Email OTP") : (hi ? "ईमेल लिंक" : "Email link")) : (hi ? "पासवर्ड" : "Password")}
              </button>)}
            </div>
          </>}
          {sentTo && <>
            <p role="status" className="break-words">{hi ? `कोड के लिए ${sentTo} का इनबॉक्स और स्पैम फ़ोल्डर जाँचें। यदि लिंक मिला है, तो उसे इसी ब्राउज़र में खोलें।` : `Check ${sentTo} for your code, including the spam folder. If you receive a link, open it in this browser.`}</p>
            <label className="block text-[0.9375rem] font-semibold">{hi ? "ईमेल पर मिला कोड" : "One-time code"}
              <input className={field} type="text" name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required disabled={disabled} />
            </label>
          </>}
          {!reset && !sentTo && <label className="block text-[0.9375rem] font-semibold">{hi ? "शिक्षक का ईमेल" : "Teacher email"}
            <input className={field} name="email" type="email" autoComplete="email" required disabled={disabled} />
          </label>}
          {!forgot && !useCode && !sentTo && <label className="block text-[0.9375rem] font-semibold">{hi ? "पासवर्ड" : "Password"}
            <span className="relative block">
              <input className={field + " pr-14"} name="password" type={show ? "text" : "password"} autoComplete={login ? "current-password" : "new-password"} minLength={login ? undefined : 8} required disabled={disabled} />
              <button className="absolute inset-y-0 right-0 px-4" type="button" aria-label={hi ? "पासवर्ड दिखाएँ" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
            </span>
            {!login && <span className="text-sm font-normal">{hi ? "कम से कम 8 अक्षर" : "Use at least 8 characters."}</span>}
          </label>}
          {reset && <label className="block text-[0.9375rem] font-semibold">{hi ? "पासवर्ड दोहराएँ" : "Confirm password"}
            <input className={field} name="confirm" type="password" autoComplete="new-password" required disabled={disabled} />
          </label>}
          {login && !useCode && !sentTo && <Link onClick={onNavigate} className={link + " inline-block"} href="/forgot-password">{hi ? "पासवर्ड भूल गए?" : "Forgot password?"}</Link>}
          <button type="submit" disabled={disabled} className={action + " border border-[#14532D] text-[#14532D] hover:bg-[#E8F3EA]"}>{busy ? "…" : sentTo ? (hi ? "कोड सत्यापित करें" : "Verify code") : useCode ? (numeric ? (hi ? "ईमेल पर कोड भेजें" : "Email me a code") : (hi ? "लिंक भेजें" : "Email me a link")) : button}</button>
          {sentTo && <div className="flex flex-wrap justify-between gap-3 text-sm">
            <button type="button" disabled={disabled || seconds > 0} className={link + " disabled:opacity-60"} onClick={resend}>
              {hi ? "कोड फिर भेजें" : "Resend code"}{seconds > 0 && ` (${seconds}s)`}
            </button>
            <button type="button" className={link} disabled={disabled} onClick={() => { setSentTo(""); setSeconds(0); setError(""); setShow(false); }}>
              {hi ? "ईमेल बदलें" : "Change email"}
            </button>
          </div>}
        </form>
      )}
      <div className="my-5 flex flex-wrap justify-center gap-4 text-base">
        {reset && !notice && <Link className={link} href="/forgot-password">{hi ? "नया लिंक भेजें" : "Request another link"}</Link>}
        <Link onClick={onNavigate} className={link} href={reset && notice ? "/dashboard" : (login ? "/signup" : "/login") + next}>
          {reset && notice ? (hi ? "डैशबोर्ड खोलें" : "Open dashboard") : login ? (hi ? "शिक्षक खाता बनाएँ" : "Create a teacher account") : (hi ? "लॉग इन करें" : "Back to sign in")}
        </Link>
      </div>
      <p className="flex gap-2 border-t border-[#DCE5D9] pt-4 text-sm leading-5 text-[#485C4C]">
        <LockKeyhole aria-hidden size={15} className="mt-0.5 shrink-0" />
        {hi ? "विद्यार्थियों की निजी जानकारी साझा न करें। कक्षा में उपयोग से पहले सामग्री जाँचें।" : "Keep student details private. Review materials before classroom use."}
      </p>
      <div className="mt-3 flex justify-center gap-5 text-sm">
        <Link onClick={onNavigate} href="/terms" className={link}>{hi ? "शर्तें" : "Terms"}</Link>
        <Link onClick={onNavigate} href="/privacy" className={link}>{hi ? "गोपनीयता" : "Privacy"}</Link>
      </div>
    </section>
  );
}

/** Shared by the four standalone screens. The login modal uses just the form. */
export function TeacherAuthPage({ mode }: {mode: Mode}) {
  return (
    <div className="grid min-h-[76vh] place-items-center bg-[#F8FAFC] px-3 py-6 sm:px-6 sm:py-12">
      <div className="grid w-full min-w-0 max-w-[30rem] overflow-hidden rounded-2xl border border-[#D3DECE] bg-white shadow-[0_10px_40px_rgba(16,61,40,0.05)] md:max-w-4xl md:grid-cols-[minmax(0,1fr)_minmax(24rem,30rem)]">
        <div aria-hidden="true" className="h-20 bg-[#E8F3EA] bg-[url('/jungle-bg.webp')] bg-cover bg-[center_57%] md:h-auto md:bg-center" />
        <TeacherAuthForm mode={mode} />
      </div>
    </div>
  );
}
