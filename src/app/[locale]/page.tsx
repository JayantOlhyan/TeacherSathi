"use client";

import { useLocale } from "next-intl";
import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { 
  ArrowRight, 
  PlayCircle,
  CheckCircle2,
  Heart,
  Monitor,
  BookOpen
} from "lucide-react";
import JungleBackground from "@/components/landing/JungleBackground";
import SmartboardFrame from "@/components/landing/SmartboardFrame";
import HeroSmartboardSurface from "@/components/landing/HeroSmartboardSurface";
import TensionComparison from "@/components/landing/TensionComparison";
import MetamorphicBoardConsole from "@/components/landing/MetamorphicBoardConsole";
import TrustStrip from "@/components/landing/TrustStrip";
import HowItWorksSteps from "@/components/landing/HowItWorksSteps";
import {gateUrl, checkerUrl} from "@/lib/schoolLinks";
import {brandGraph} from "@/lib/brandGraph";
import SampleResourcesExplorer from "@/components/landing/SampleResourcesExplorer";
import CurriculumCoverage from "@/components/landing/CurriculumCoverage";
import TimeSavedCalculator from "@/components/landing/TimeSavedCalculator";
import FooterMission from "@/components/landing/FooterMission";

export default function Home() {
  const hi = useLocale() === "hi";
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const ctx = gsap.context(() => {
      // Hero text entrance
      gsap.fromTo(".hero-element", 
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.12, ease: "power3.out", delay: 0.15 }
      );

      // Smartboard UI entrance
      gsap.fromTo(".sb-animate",
        { y: 20, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "power2.out", delay: 0.4 }
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col font-sans text-ink overflow-x-hidden selection:bg-brand selection:text-white">
      
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(brandGraph)}} />
      {/* 1. Global Atmospheric Mesh Background */}
      <JungleBackground />

      <main className="relative flex-1 w-full z-10 pt-16 sm:pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto">

        {/* 2. Act 1: Dimensional Hero Surface */}
        <section ref={heroRef} className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center min-h-[85vh] mb-12">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-5 space-y-7 z-20 relative">
            <div className="flex flex-wrap items-center gap-2">
              <div className="hero-element inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAFAFA]/90 backdrop-blur-md border border-brand-200/60 text-brand-900 font-extrabold text-[11px] uppercase tracking-widest shadow-sm">
                <Heart className="w-3.5 h-3.5 fill-brand text-brand" /> 🇮🇳 {hi ? "शिक्षकों के लिए एआई" : "NEP 2020 Aligned AI for Teachers"}
              </div>
              <div className="hero-element inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-900 font-extrabold text-[11px] uppercase tracking-widest shadow-sm">
                <span>द्विभाषी हिंदी &amp; English</span>
              </div>
            </div>

            <div className="space-y-5">
              <h1 className={`hero-element text-4xl sm:text-5xl md:text-6xl font-black text-[#1A2E20] ${hi ? "leading-snug" : "tracking-tighter leading-[1.08]"}`}>
                TeacherSathi <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#0F5B38] to-[#1a935b]">{hi ? "सीबीएसई शिक्षकों के लिए पाठ योजना और अभ्यास" : "AI tools for CBSE teachers"}</span>
              </h1>
              
              <p className="hero-element text-base sm:text-lg text-[#2C4A35] font-semibold leading-relaxed max-w-lg">
                {hi ? (<>
                  कक्षा 6 से 10 तक का कोई <a className="underline underline-offset-4" href="/hi/resources/ncert">एनसीईआरटी अध्याय</a> चुनें। हिंदी या अंग्रेज़ी में <a className="underline underline-offset-4" href="/hi/resources/lesson-plans">पाठ योजना</a>, प्रिंट करने योग्य अभ्यास पत्र और <a className="underline underline-offset-4" href="/hi/resources/quiz-generator">प्रश्नोत्तरी</a> तैयार करें।
                </>) : (<>
                  Turn an <a className="underline underline-offset-4" href="/resources/ncert">NCERT chapter</a> for Classes 6–10 into a <a className="underline underline-offset-4" href="/resources/lesson-plans">lesson plan</a>, printable worksheets and a <a className="underline underline-offset-4" href="/resources/quiz-generator">classroom quiz</a>. Teach in Hindi or English, on a smartboard or on paper.
                </>)}
              </p>
            </div>

            <div className="hero-element space-y-2 pt-1">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <a 
                  href={hi ? "/hi/signup" : "/signup"}
                  className="group relative w-full sm:w-auto px-7 py-4 rounded-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm shadow-[0_8px_25px_-5px_rgba(217,119,6,0.5)] hover:shadow-[0_12px_30px_-5px_rgba(217,119,6,0.6)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 overflow-hidden cursor-pointer border border-amber-400"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-in-out"></div>
                  <span className="relative z-10">{hi ? "मुफ़्त पाठ सामग्री बनाएँ" : "Generate Free NCERT Lesson Kit Now 🚀"}</span>
                  <ArrowRight className="relative z-10 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>

                <a 
                  href="#metamorphic-console"
                  className="w-full sm:w-auto px-6 py-4 rounded-full bg-white/90 backdrop-blur-md border border-brand-950/10 text-brand-950 font-extrabold text-sm hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  {hi ? "डेमो देखें" : "Explore Live Console"} <PlayCircle className="w-4 h-4 text-brand" />
                </a>
              </div>

              {/* Trust Statement (Free Forever) */}
              <p className="text-[11px] font-bold text-emerald-800 flex items-center gap-1.5 pl-2 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {hi ? "शिक्षकों के लिए व्यक्तिगत खाता मुफ़्त है। क्रेडिट कार्ड की ज़रूरत नहीं है।" : "100% Free Forever for Individual Teachers (No Credit Card Required)"}
              </p>
            </div>

            <p className="hero-element text-sm font-semibold text-brand">
              <a className="underline underline-offset-4" href={hi ? "/" : "/hi"} lang={hi ? "en" : "hi"}>{hi ? "English" : "हिंदी में पढ़ें"}</a> · <a className="underline underline-offset-4" href="/about">{hi ? "Teacher Sathi के बारे में" : "About Teacher Sathi"}</a> · <a className="underline underline-offset-4" href="/pricing">{hi ? "शिक्षकों और स्कूलों के लिए शुल्क" : "Plans for teachers and schools"}</a>
            </p>

            {/* Hardware Compatibility & Low Bandwidth Micro-copy */}
            <div className="hero-element flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 border-t border-brand-900/10 text-xs font-bold text-[#1A2E20]">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-brand" /> {hi ? "एनसीईआरटी और एनईपी 2020 के अनुरूप" : "NCERT & NEP 2020 Aligned"}</span>
              <span className="flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-brand" /> {hi ? "हिंदी और अंग्रेज़ी" : "Bilingual (Hindi & English)"}</span>
              <span className="flex items-center gap-1.5 bg-emerald-100/70 text-emerald-950 px-2.5 py-1 rounded-full border border-emerald-300/60">
                <Monitor className="w-3.5 h-3.5 text-emerald-700" /> {hi ? "स्मार्ट बोर्ड, लैपटॉप या मोबाइल पर पढ़ाएँ" : "Works natively on any 75-inch Smart Screen, Laptop, or Mobile device"}
              </span>
            </div>
          </div>

          {/* Hero Right: 75-inch Smartboard Hardware Live Surface */}
          <div className="lg:col-span-7 z-10 relative sb-animate">
            <SmartboardFrame>
              <HeroSmartboardSurface />
            </SmartboardFrame>
          </div>
        </section>

        {/* 3. Verified Boards & Trust Strip */}
        <section id="about" className="mb-14 relative z-20">
          <TrustStrip />
          <p className="mt-5 text-center text-sm font-semibold text-brand">
            <a className="underline underline-offset-4" href="/about#founder">
              {hi ? "TeacherSathi के संस्थापक Jayant Olhyan के बारे में पढ़ें" : "Meet Jayant Olhyan, founder of TeacherSathi"}
            </a>
          </p>
        </section>

        {/* 4. Act 2: The Honest Tension (Empirical Manual vs AI Comparison) */}
        <section className="mb-16 relative z-20">
          <TensionComparison />
          <a href="/best-teaching-platform" className="block mt-6 text-center font-semibold text-[#14532D] underline underline-offset-4">{hi ? "अपनी कक्षा के लिए सही शिक्षण प्लेटफ़ॉर्म कैसे चुनें?" : "How to choose the best teaching platform for your classroom"}</a>
        </section>

        {/* 5. Act 3: The Engineered Peak (The Metamorphic Live Smartboard Console) */}
        <div id="features" className="mb-20">
          <MetamorphicBoardConsole />
        </div>

        {/* 6. Act 4: How It Works (Pedagogical Workflow Steps) */}
        <section id="how-it-works" className="mb-24 relative z-20">
          <HowItWorksSteps hi={hi} />
        </section>

        <section id="teacher-tested" className="mx-auto max-w-3xl mb-24 relative z-20 space-y-4 text-lg leading-8 [&_a]:underline [&_a]:underline-offset-4">
          {hi ? (<>
            <h2 className="text-3xl font-bold text-[#14532D]">बच्चे कैसे समझाएँगे कि 12 समूह बन सकते हैं, लेकिन 18 नहीं?</h2>
            <p>कक्षा 10 में बोर्ड पर 24 लाल और 36 नीली झंडियाँ बनाइए। बच्चों से कहिए कि वे सभी झंडियाँ इस तरह बाँटें कि हर समूह में लाल झंडियों की संख्या बराबर हो और नीली झंडियों की भी।</p>
            <p>12 समूह बनाने पर हर समूह को 2 लाल और 3 नीली झंडियाँ मिलती हैं। 18 समूहों में नीली झंडियाँ बराबर बँटती हैं, लेकिन एक-एक लाल झंडी बाँटने पर 6 बचती हैं। पूछिए कि 12 से ज़्यादा समूह क्यों नहीं बन सकते। बच्चे <a href="/resources/mind-maps">माइंड मैप</a> में दोनों संख्याओं के गुणनखंड लिखकर सबसे बड़ा उभयनिष्ठ गुणनखंड पहचानें।</p>
            <p><a href="/hi/resources/lesson-plans">हिंदी में 45 मिनट की पाठ योजना और खाली प्रारूप देखें</a>। इसे <a href="/for/cbse-teachers">सीबीएसई</a>, <a href="/for/kvs-teachers">केंद्रीय विद्यालय</a> या <a href="/for/state-board-teachers">राज्य बोर्ड</a> की कक्षा के अनुसार बदलें। <a href="/compare/teachersathi-vs-chatgpt">पाठ योजना के लिए TeacherSathi और ChatGPT की तुलना करें</a>।</p>
          </>) : (<>
            <h2 className="text-3xl font-bold text-[#14532D]">What should students be able to explain by the bell?</h2>
            <p>Take a Class 10 maths lesson. Can students explain why 24 red flags and 36 blue flags can make 12 identical sets, but not 18? Try the <a href="/resources/lesson-plans">45-minute CBSE lesson plan and blank template</a>. Then draw a <a href="/resources/mind-maps">mind map</a> connecting factors, common factors and equal groups.</p>
            <p>Adapt the activity for <a href="/for/cbse-teachers">CBSE classes</a>, <a href="/for/kvs-teachers">Kendriya Vidyalayas</a> or <a href="/for/state-board-teachers">state board classrooms</a>. If you already use a chatbot, compare <a href="/compare/teachersathi-vs-chatgpt">TeacherSathi and ChatGPT for lesson planning</a>.</p>
          </>)}
        </section>

        {/* 8. Act 6: Interactive Sample Resources Explorer */}
        <section id="resources" className="mb-24 relative z-20">
          <SampleResourcesExplorer />
        </section>

        <section className="mx-auto max-w-3xl mb-16 relative z-20 space-y-3 text-lg leading-8 [&_a]:underline [&_a]:underline-offset-4">
          {hi ? (<>
            <h2 className="text-3xl font-bold text-[#14532D]">पूरे स्कूल के लिए सॉफ़्टवेयर चुन रहे हैं?</h2>
            <p>पहले दो शिक्षकों से एक ही अध्याय की हिंदी और अंग्रेज़ी में सामग्री बनवाएँ। प्रिंट और स्मार्ट बोर्ड पर उसे जाँचें। फिर <a href="/pricing">TeacherSathi के स्कूल प्लान और शुल्क</a> देखें।</p>
            <p>उत्तर पुस्तिकाओं की जाँच के लिए <a href={checkerUrl}>CheckerSathi</a> देखें। आगंतुकों का रिकॉर्ड रखने और बच्चों को लेने आए व्यक्ति के लिए अनुमति दर्ज करने के लिए <a href={gateUrl}>GateSathi</a> देखें।</p>
          </>) : (<>
            <h2 className="text-3xl font-bold text-[#14532D]">Planning for a whole school?</h2>
            <p>Compare <a href="/pricing">TeacherSathi school plans</a> for classroom teaching. For answer sheet review, explore <a href={checkerUrl}>CheckerSathi</a>. For a digital visitor register and pickup approvals, visit <a href={gateUrl}>GateSathi</a>.</p>
          </>)}
        </section>

        {/* 9. Act 7: Full Curriculum Coverage */}
        <section className="mb-16 relative z-20">
          <CurriculumCoverage />
        </section>

        {/* 10. Act 8: Interactive Time Saved Calculator */}
        <section className="mb-24 relative z-20">
          <TimeSavedCalculator />
        </section>

      </main>

      {/* 11. Resolved Mission & Free Commitment Close */}
      <FooterMission />
    </div>
  );
}

