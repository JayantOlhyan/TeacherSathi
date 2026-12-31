"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import SEOAuthorityLinks from "@/components/SEOAuthorityLinks";
import { 
  ArrowLeft, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  HelpCircle, 
  Settings, 
  Trophy, 
  ChevronRight,
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface QuizQuestion {
  qEn: string;
  qHi: string;
  optionsEn: string[];
  optionsHi: string[];
  answerIndex: number;
  explanationEn: string;
  explanationHi: string;
}

const scienceQuestions: QuizQuestion[] = [
  {
    qEn: "Which combination supplies the raw materials and energy for photosynthesis?",
    qHi: "प्रकाश संश्लेषण के लिए कच्ची सामग्री और ऊर्जा का स्रोत मिलकर किस विकल्प में दिए गए हैं?",
    optionsEn: ["Carbon Dioxide", "Water", "Sunlight", "All of the above"],
    optionsHi: ["कार्बन डाइऑक्साइड", "पानी", "सूर्य का प्रकाश", "उपरोक्त सभी"],
    answerIndex: 3,
    explanationEn: "Photosynthesis requires carbon dioxide, water, and sunlight in the presence of chlorophyll to synthesize glucose.",
    explanationHi: "प्रकाश संश्लेषण के लिए क्लोरोफिल की उपस्थिति में ग्लूकोज का संश्लेषण करने के लिए कार्बन डाइऑक्साइड, पानी और सूर्य के प्रकाश की आवश्यकता होती है।"
  },
  {
    qEn: "What is the pH value of a neutral solution (like pure water) at room temperature?",
    qHi: "कमरे के तापमान पर एक उदासीन विलयन (जैसे शुद्ध पानी) का pH मान क्या होता है?",
    optionsEn: ["Less than 7", "Exactly 7", "Greater than 7", "Zero"],
    optionsHi: ["7 से कम", "ठीक 7", "7 से अधिक", "शून्य"],
    answerIndex: 1,
    explanationEn: "A neutral solution has a pH value of exactly 7. Values below 7 are acidic, and values above 7 are basic.",
    explanationHi: "उदासीन विलयन का pH मान ठीक 7 होता है। 7 से नीचे के मान अम्लीय होते हैं, और 7 से ऊपर के मान क्षारीय होते हैं।"
  },
  {
    qEn: "Which gas is released during the process of photosynthesis?",
    qHi: "प्रकाश संश्लेषण की प्रक्रिया के दौरान कौन सी गैस निकलती है?",
    optionsEn: ["Carbon Dioxide", "Oxygen", "Nitrogen", "Hydrogen"],
    optionsHi: ["कार्बन डाइऑक्साइड", "ऑक्सीजन", "नाइट्रोजन", "हाइड्रोजन"],
    answerIndex: 1,
    explanationEn: "During photosynthesis, plants take in carbon dioxide and release oxygen as a byproduct of water photolysis.",
    explanationHi: "प्रकाश संश्लेषण के दौरान, पौधे कार्बन डाइऑक्साइड लेते हैं और पानी के प्रकाश अपघटन के सह-उत्पाद के रूप में ऑक्सीजन छोड़ते हैं।"
  }
];

const mathsQuestions: QuizQuestion[] = [
  {
    qEn: "What is the HCF of two co-prime numbers a and b?",
    qHi: "दो सह-अभाज्य (co-prime) संख्याओं a और b का HCF क्या होता है?",
    optionsEn: ["0", "1", "a * b", "a + b"],
    optionsHi: ["0", "1", "a * b", "a + b"],
    answerIndex: 1,
    explanationEn: "Co-prime numbers have no common factors other than 1. Therefore, their Highest Common Factor (HCF) is always 1.",
    explanationHi: "सह-अभाज्य संख्याओं का 1 के अलावा कोई अन्य उभयनिष्ठ गुणनखंड नहीं होता है। इसलिए, उनका महत्तम समापवर्तक (HCF) हमेशा 1 होता है।"
  },
  {
    qEn: "The decimal expansion of the rational number 14587/1250 will terminate after how many decimal places?",
    qHi: "परिमेय संख्या 14587/1250 का दशमलव प्रसार कितने दशमलव स्थानों के बाद समाप्त होगा?",
    optionsEn: ["1 decimal place", "2 decimal places", "3 decimal places", "4 decimal places"],
    optionsHi: ["1 दशमलव स्थान", "2 दशमलव स्थान", "3 दशमलव स्थान", "4 दशमलव स्थान"],
    answerIndex: 3,
    explanationEn: "1250 can be written as 2^1 * 5^4. The exponent of 5 is 4, which is larger, so it terminates after 4 decimal places.",
    explanationHi: "1250 को 2^1 * 5^4 के रूप में लिखा जा सकता है। 5 की घात 4 है, जो बड़ी है, इसलिए यह 4 दशमलव स्थानों के बाद समाप्त होता है।"
  },
  {
    qEn: "If one zero of the quadratic polynomial x² + 3x + k is 2, then what is the value of k?",
    qHi: "यदि द्विघात बहुपद x² + 3x + k का एक शून्यक 2 है, तो k का मान क्या है?",
    optionsEn: ["10", "-10", "-7", "-2"],
    optionsHi: ["10", "-10", "-7", "-2"],
    answerIndex: 1,
    explanationEn: "Substitute x = 2: (2)² + 3(2) + k = 0 => 4 + 6 + k = 0 => k = -10.",
    explanationHi: "x = 2 प्रतिस्थापित करें: (2)² + 3(2) + k = 0 => 4 + 6 + k = 0 => k = -10।"
  }
];

export default function QuizGeneratorPage() {
  const locale = useLocale();
  const isHi = locale === "hi";

  // Sidebar parameters
  const [subject, setSubject] = useState("science");
  const quizQuestions = subject === "maths" ? mathsQuestions : scienceQuestions;

  // Playable quiz states
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const handleOptionSelect = (optIdx: number) => {
    if (isChecked) return; // Prevent changing after checking
    setSelectedOpt(optIdx);
  };

  const handleCheckAnswer = () => {
    if (selectedOpt === null || isChecked) return;
    setIsChecked(true);
    const correctIdx = quizQuestions[currentIdx].answerIndex;
    if (selectedOpt === correctIdx) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < quizQuestions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOpt(null);
      setIsChecked(false);
    } else {
      setQuizDone(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsChecked(false);
    setScore(0);
    setQuizDone(false);
  };

  const currentQuestion = quizQuestions[currentIdx];
  const totalQuestions = quizQuestions.length;
  const progressPercent = ((currentIdx + (isChecked ? 1 : 0)) / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-[#F7F9F4] text-[#1C2B1C] font-sans pb-20">
      
      {/* Top Banner */}
      <div className="max-w-[1200px] mx-auto px-4 pt-8">
        <Link href="/" className="inline-flex items-center gap-2 text-[#166534] hover:underline font-semibold text-sm">
          <ArrowLeft className="w-4 h-4" /> 
          {isHi ? "मुख्य पृष्ठ पर वापस जाएं" : "Back to Home"}
        </Link>
      </div>

      {/* Hero */}
      <section className="max-w-[900px] mx-auto px-4 py-12 text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-[#166534]/5 border border-[#166534]/10 px-4 py-1.5 rounded-full text-xs font-bold text-[#166534] uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse-slow" /> {isHi ? "तीन प्रश्न" : "Three questions"}
        </div>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-[#166534] leading-tight">
          {isHi ? "कक्षा 10 की विज्ञान और गणित प्रश्नोत्तरी" : "Class 10 science and maths quiz demo"}
        </h1>
        <p className="text-lg text-[#3C4B3A]/80 max-w-2xl mx-auto leading-relaxed">
          {isHi
            ? "विज्ञान या गणित चुनें। तीन सवालों के जवाब दें और हर सवाल की व्याख्या पढ़ें। विषय बदलने पर अंक फिर से शून्य हो जाएँगे।"
            : "Choose science or maths for a three-question practice quiz. Check each answer and read the explanation. Switching subjects resets your score."}
        </p>
      </section>

      {/* Main Grid */}
      <section className="max-w-[1100px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Sidebar Quiz Customizer */}
        <div className="lg:col-span-4 bg-white border border-[#DCE4D7] rounded-3xl p-6 shadow-sm h-fit space-y-6">
          <h2 className="text-base font-bold text-[#1C2B1C] border-b border-[#DCE4D7] pb-3 flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#166534]" />
            {isHi ? "प्रश्नोत्तरी सेटिंग्स" : "Quiz Engine Settings"}
          </h2>

          {/* Subject */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#5E6C5A] block">
              {isHi ? "विषय" : "Subject"}
            </label>
            <select 
              value={subject} 
              aria-label={isHi ? "विषय" : "Subject"}
              onChange={(e) => {
                setSubject(e.target.value);
                handleRestart();
              }}
              className="w-full bg-[#EEF2EA]/60 border border-[#DCE4D7] rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-none focus:border-[#166534] text-ink"
            >
              <option value="science">Science / विज्ञान</option>
              <option value="maths">Mathematics / गणित</option>
            </select>
          </div>
          <p className="leading-7">{isHi ? "पहले सभी बच्चों से कागज़ पर उत्तर लिखवाएँ। फिर एक विकल्प चुनें और उत्तर जाँचें।" : "Ask everyone to write down an answer before you select an option and check it together."}</p>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#DCE4D7] rounded-3xl p-8 shadow-card min-h-[440px] flex flex-col justify-between relative overflow-hidden">
          
          {!quizDone ? (
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              
              {/* Question Header & Live Progress */}
              <div>
                <div className="flex justify-between items-center text-xs font-bold text-[#5E6C5A] uppercase tracking-wider mb-2">
                  <span>
                    {isHi ? `प्रश्न ${currentIdx + 1} का ${totalQuestions}` : `Question ${currentIdx + 1} of ${totalQuestions}`}
                  </span>
                  <span className="text-[#166534] bg-[#166534]/10 px-2.5 py-1 rounded-lg">
                    {isHi ? `स्कोर: ${score}/${totalQuestions}` : `Score: ${score}/${totalQuestions}`}
                  </span>
                </div>
                
                {/* Progress bar */}
                <div className="w-full bg-[#EEF2EA] h-2 rounded-full overflow-hidden mb-6">
                  <div 
                    className="bg-[#16A34A] h-full transition-all duration-300 ease-out" 
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {/* Question Text */}
                <div className="flex gap-3 items-start">
                  <div className="w-8 h-8 rounded-full bg-[#166534]/10 text-[#166534] flex items-center justify-center shrink-0 mt-0.5">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-brand leading-snug">
                    {isHi ? currentQuestion.qHi : currentQuestion.qEn}
                  </h2>
                </div>
              </div>

              {/* Options Stack */}
              <div className="grid grid-cols-1 gap-3.5 my-6">
                {(isHi ? currentQuestion.optionsHi : currentQuestion.optionsEn).map((opt, idx) => {
                  const isSelected = selectedOpt === idx;
                  const isCorrect = currentQuestion.answerIndex === idx;
                  
                  // Style variables
                  let optionClass = "bg-white hover:bg-[#EEF2EA]/40 border-[#DCE4D7] text-ink-2";
                  let iconElement = null;

                  if (isChecked) {
                    if (isCorrect) {
                      optionClass = "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold shadow-xs";
                      iconElement = <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />;
                    } else if (isSelected) {
                      optionClass = "bg-rose-50 border-rose-500 text-rose-950 font-bold shadow-xs";
                      iconElement = <XCircle className="w-5 h-5 text-rose-600 shrink-0" />;
                    } else {
                      optionClass = "bg-white border-[#DCE4D7]/50 text-white/40 opacity-60";
                    }
                  } else if (isSelected) {
                    optionClass = "bg-[#166534]/5 border-[#166534] text-[#166534] font-bold shadow-xs";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleOptionSelect(idx)}
                      disabled={isChecked}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-150 flex items-center justify-between min-h-[52px] cursor-pointer ${optionClass}`}
                    >
                      <span className="text-sm font-semibold">{opt}</span>
                      {iconElement}
                    </button>
                  );
                })}
              </div>

              {/* Explanation Panel if checked */}
              {isChecked && (
                <div className="bg-[#EEF2EA] border-l-4 border-brand p-4 rounded-r-xl space-y-1 my-4 animate-fadeIn">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-brand">
                    {isHi ? "व्याख्या" : "Explanation"}
                  </h4>
                  <p className="text-sm text-ink-2 font-semibold">
                    {isHi ? currentQuestion.explanationHi : currentQuestion.explanationEn}
                  </p>
                </div>
              )}

              {/* Bottom Actions */}
              <div className="flex justify-end pt-4 border-t border-[#DCE4D7]">
                {!isChecked ? (
                  <Button
                    onClick={handleCheckAnswer}
                    disabled={selectedOpt === null}
                    className="bg-[#166534] hover:bg-[#114E27] text-white px-8 py-3 rounded-xl font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {isHi ? "उत्तर जांचें" : "Check Answer"}
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    className="bg-[#16A34A] hover:bg-[#128A3E] text-white px-8 py-3 rounded-xl font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
                  >
                    {currentIdx + 1 === totalQuestions 
                      ? (isHi ? "परिणाम देखें" : "View Results")
                      : (isHi ? "अगला प्रश्न" : "Next Question")
                    }
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                )}
              </div>

            </div>
          ) : (
            
            // Score Summary Card
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 py-6 animate-fadeIn">
              <div className="w-20 h-20 bg-emerald-50 border border-emerald-100 rounded-3xl flex items-center justify-center text-[#16A34A] shadow-inner">
                <Trophy className="w-10 h-10 animate-bounce" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-brand">
                  {isHi ? "क्विज़ संपन्न हुआ!" : "Quiz Completed!"}
                </h2>
                <p className="text-sm font-bold text-[#5E6C5A] uppercase tracking-wider">
                  {isHi ? "आपका अंतिम परिणाम" : "Your Final Result Summary"}
                </p>
              </div>

              {/* Final Score Board */}
              <div className="bg-[#EEF2EA] border border-[#DCE4D7] px-8 py-6 rounded-2xl flex flex-col items-center justify-center space-y-1 min-w-[240px]">
                <span className="text-5xl font-black text-[#166534]">
                  {score} / {totalQuestions}
                </span>
                <span className="text-xs font-bold text-[#5E6C5A] uppercase tracking-wider">
                  {score === totalQuestions 
                    ? (isHi ? "उत्कृष्ट प्रदर्शन!" : "Perfect score! Brilliant.") 
                    : score >= 2 
                      ? (isHi ? "अच्छा प्रयास!" : "Good job! Keep learning.")
                      : (isHi ? "और अभ्यास करें!" : "Need more review.")}
                </span>
              </div>

              <p className="text-sm text-ink-2 max-w-sm font-semibold">
                {isHi 
                  ? "इस प्रकार के प्रश्न छात्रों के कॉन्सेप्ट्स को स्पष्ट करते हैं और बोर्ड परीक्षा में सफलता दिलाते हैं।" 
                  : "Perfect for testing student comprehension on large displays in real-time or creating exit slips."}
              </p>

              <div className="flex flex-wrap gap-4 pt-4 w-full justify-center sm:w-auto">
                <Button
                  onClick={handleRestart}
                  className="bg-white border border-[#DCE4D7] text-brand hover:bg-[#EEF2EA]/40 px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  {isHi ? "पुनः प्रयास करें" : "Retake Quiz"}
                </Button>
                <Link
                  href="/signup"
                  className="bg-[#16A34A] hover:bg-[#128A3E] text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-brand"
                >
                  <BookOpen className="w-4 h-4" />
                  {isHi ? "मुफ़्त खाता खोलें" : "Access For Free"}
                </Link>
              </div>
            </div>

          )}

        </div>

      </section>

      <section className="mx-auto max-w-[900px] px-4 mt-16 space-y-4 leading-7">
        <h2 className="text-2xl font-bold text-[#166534]">{isHi ? "उत्तर जाँचने के बाद क्या पूछें?" : "What should you ask after checking the answer?"}</h2>
        <p>{isHi
          ? "विज्ञान में पूछें कि क्या सूर्य का प्रकाश भी पानी की तरह कच्ची सामग्री है। प्रकाश ऊर्जा देता है। पानी और कार्बन डाइऑक्साइड से पौधा शर्करा बनाता है।"
          : "For science, ask whether sunlight is a raw material like water. Light provides energy. Water and carbon dioxide supply the materials the plant uses to make sugar."}</p>
        <p>{isHi
          ? "गणित में पूछें कि क्या 8 और 9 सह-अभाज्य हैं। दोनों भाज्य हैं, फिर भी 1 के अलावा उनका कोई उभयनिष्ठ गुणनखंड नहीं है।"
          : "For maths, ask whether 8 and 9 are co-prime. Both numbers are composite, yet their only common factor is 1. Ask the class to find another such pair."}</p>
        <Link className="underline" href="/resources/lesson-plans">{isHi ? "पाठ योजना के अंत में एक सवाल जोड़ें" : "Add a final question to your lesson plan"}</Link>
      </section>

      <SEOAuthorityLinks />
    </div>
  );
}
