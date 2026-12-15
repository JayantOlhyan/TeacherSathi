"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import { ArrowRight, Check, X, Loader2 } from "lucide-react";
import { useLocale } from "next-intl";
import { getChapterDetails } from "@/lib/data/chapters";
import { SavePractice } from "@/components/dashboard/LastPractice";
import { preparePracticeQuiz, type QuizData } from "@/lib/data/quizData";

export default function QuickQuizPage() {
  const hi = useLocale() === "hi";
  const prompt = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const params = useParams();
  const router = useRouter();
  const grade = params.grade as string;
  const subject = params.subject as string;
  const chapter = params.chapter as string;

  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [incorrect, setIncorrect] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined" && grade && subject && chapter) {
      const cleanSubject = subject.charAt(0).toUpperCase() + subject.slice(1);
      const cleanChapter = chapter.replace("chapter-", "");
      try {
        localStorage.setItem("last_sathi_view", window.location.pathname);
        localStorage.setItem("last_sathi_view_title", `Quiz - ${cleanSubject} (Ch. ${cleanChapter})`);
      } catch { /* Storage can be unavailable on shared devices. */ }
      const controller = new AbortController();
      setQuizData(null);
      setLoading(true);
      setCurrentQuestionIndex(0);
      setSelectedAnswerId(null);
      setIsAnswerRevealed(false);
      setScore(0);
      setIncorrect(0);
      const filename = `${grade}-${subject}-${chapter}.json`.toLowerCase();
      fetch(`/quizzes/${encodeURIComponent(filename)}`, {signal: controller.signal})
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (!controller.signal.aborted && Array.isArray(data?.questions)) setQuizData(preparePracticeQuiz(data));
        })
        .catch(() => { if (!controller.signal.aborted) setQuizData(null); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
      return () => controller.abort();
    }
  }, [grade, subject, chapter]);

  const handleQuit = () => {
    if (typeof window !== "undefined" && window.confirm(hi ? "क्विज़ छोड़ें? बिना सहेजी हुई प्रगति मिट जाएगी।" : "Quit this quiz? Unsaved progress will be lost.")) {
      router.push(`/content/${grade}/${subject}/${chapter}`);
    }
  };

  const handleOptionClick = (optionId: string) => {
    if (isAnswerRevealed) return;
    setSelectedAnswerId(optionId);
    setIsAnswerRevealed(true);
    
    if (quizData && optionId === quizData.questions[currentQuestionIndex].correctAnswerId) {
      setScore(prev => prev + 1);
    } else {
      setIncorrect(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (isAnswerRevealed && quizData && currentQuestionIndex < quizData.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswerId(null);
      setIsAnswerRevealed(false);
    }
  };

  useEffect(() => {
    if (isAnswerRevealed) feedback.current?.focus();
    else if (currentQuestionIndex > 0) {
      prompt.current?.focus({ preventScroll: true });
      prompt.current?.scrollIntoView({ block: "nearest" });
    }
  }, [currentQuestionIndex, isAnswerRevealed]);

  const back = () => router.push(`/content/${grade}/${subject}/${chapter}`);
  const primary = "inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#14532D] px-5 py-3 text-lg font-semibold text-white hover:bg-brand";

  if (loading) {
    return (
      <div role="status" className="flex min-h-[90dvh] items-center justify-center gap-3 text-lg text-[#14532D]">
        <Loader2 className="motion-safe:animate-spin" aria-hidden />{hi ? "क्विज़ खुल रहा है…" : "Loading quiz…"}
      </div>
    );
  }

  if (!quizData || quizData.questions.length === 0) {
    return (
      <div className="flex min-h-[90dvh] flex-col items-center justify-center gap-4 px-4 text-center text-[#14532D]">
        <h1 className="font-editorial text-3xl font-semibold">{hi ? "क्विज़ उपलब्ध नहीं है" : "Quiz unavailable"}</h1>
        <p className="max-w-md text-lg">{hi ? "अभी प्रश्न नहीं मिल सके। कनेक्शन जाँचें या अध्याय पर लौटें।" : "We couldn’t load these questions. Check your connection or return to the chapter."}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <button onClick={() => window.location.reload()} className={primary}>{hi ? "फिर से प्रयास करें" : "Try again"}</button>
          <button onClick={back} className="rounded-lg border border-[#14532D] px-4 py-3 font-semibold">{hi ? "अध्याय पर लौटें" : "Go Back"}</button>
        </div>
      </div>
    );
  }

  const currentQuestion = quizData.questions[currentQuestionIndex];
  const progressPercent = Math.round(((currentQuestionIndex + Number(isAnswerRevealed)) / quizData.questions.length) * 100);
  const isFinished = isAnswerRevealed && currentQuestionIndex === quizData.questions.length - 1;
  const details = getChapterDetails(grade, subject, chapter);
  const correctIndex = currentQuestion.options.findIndex(o => o.id === currentQuestion.correctAnswerId);
  const correct = currentQuestion.options[correctIndex];
  const right = currentQuestion.correctAnswerId === selectedAnswerId;
  const language = /[\u0900-\u097f]/.test(currentQuestion.question) ? "hi" : "en";
  const difficulty = currentQuestion.difficulty;
  const shortAnswers = currentQuestion.options.every(o => o.text.length < 64);

  return (
    <div className="min-h-[100dvh] bg-[#F8FAFC] px-4 py-5 text-[#152D21] sm:px-8 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-medium text-[#3A624B]">TeacherSathi · {hi ? "कक्षा" : "Class"} {grade.slice(6)} · {hi ? "अभ्यास क्विज़" : "Practice quiz"}</p>
            <h1 className="font-editorial mt-1 text-2xl font-semibold leading-tight text-[#14532D] sm:text-4xl">{hi && details.titleHi ? details.titleHi : details.title}</h1>
          </div>
          <button type="button" onClick={handleQuit} className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-[#9FB2A6] px-3 font-medium hover:bg-white">
            <X size={18} aria-hidden />{hi ? "बाहर जाएँ" : "Quit Quiz"}
          </button>
        </div>
        <div className="mb-3 mt-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-base font-medium tabular-nums sm:text-lg">
          <p>{hi ? `प्रश्न ${currentQuestionIndex + 1} / ${quizData.questions.length}` : `Q ${currentQuestionIndex + 1} of ${quizData.questions.length}`}
            {difficulty && <span className="text-[#42604E]"> · {hi ? ({Easy:"सरल",Medium:"मध्यम",Hard:"कठिन"}[difficulty] || difficulty) : difficulty}</span>}
          </p>
          <p className="flex gap-4">
            <span className="text-[#14532D]">{score} {hi ? "सही" : "correct"}</span>
            <span className="text-[#863722]">{incorrect} {hi ? "गलत" : "incorrect"}</span>
          </p>
        </div>
        <div role="progressbar" aria-label={hi ? "प्रगति" : "Progress"} aria-valuenow={progressPercent} className="mb-6 h-2 overflow-hidden rounded-full bg-[#DCE6D9]">
          <div className="h-full rounded-full bg-[#255D41] motion-safe:transition-[width]" style={{ width: `${progressPercent}%` }} />
        </div>

        <section aria-labelledby="quiz-prompt" className="rounded-2xl border border-brand-border bg-white p-4 sm:p-8 lg:p-10">
          <h2 ref={prompt} tabIndex={-1} id="quiz-prompt" lang={language} className="mb-6 scroll-mt-8 whitespace-pre-line text-[clamp(1.375rem,2.45vw,2.375rem)] font-semibold leading-snug [overflow-wrap:anywhere]">
            {currentQuestion.question}
          </h2>
          <div className={"grid gap-3 " + (shortAnswers ? "md:grid-cols-2" : "")}>
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswerId === option.id;
              const isCorrect = option.id === currentQuestion.correctAnswerId;
              const state = !isAnswerRevealed ? "border-[#BBCCBF] hover:border-[#285A40] hover:bg-[#F3F8EF]"
                : isCorrect ? "border-[#285A40] bg-[#E8F3EA] text-[#14532D]"
                : isSelected ? "border-[#A44829] bg-[#FFF1EA] text-[#76321C]" : "border-brand-border text-[#485B50]";
              return (
                <button type="button" key={option.id} disabled={isAnswerRevealed} onClick={() => handleOptionClick(option.id)}
                  className={`flex min-h-16 w-full items-center gap-3 rounded-xl border p-3 text-left text-lg font-medium leading-snug sm:min-h-20 sm:gap-4 sm:p-4 sm:text-xl lg:text-2xl ${state}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#F0F3EE] text-lg font-semibold text-[#14532D]">{String.fromCharCode(65 + index)}</span>
                  <span className="min-w-0 flex-1 whitespace-pre-line [overflow-wrap:anywhere]" lang={language}>{option.text}</span>
                  {isAnswerRevealed && isCorrect && <Check aria-label={hi ? "सही" : "Correct"} className="shrink-0" />}
                  {isAnswerRevealed && isSelected && !isCorrect && <X aria-label={hi ? "गलत" : "Incorrect"} className="shrink-0" />}
                </button>
              );
            })}
          </div>
          {isAnswerRevealed && <div className="mt-6 border-t border-brand-border pt-5">
            <div role="status" ref={feedback} tabIndex={-1} className="scroll-my-6 space-y-2 text-lg sm:text-xl">
              <p className={"font-semibold " + (right ? "text-[#14532D]" : "text-[#863722]")}>
                {right ? (hi ? "सही उत्तर!" : "Correct!") : (hi ? "गलत। सही उत्तर है " : "Incorrect. The correct answer is ")}
                {!right && <span lang={language}>{String.fromCharCode(65 + correctIndex)} · {correct?.text}</span>}
              </p>
              <p lang={language} className="whitespace-pre-line leading-relaxed [overflow-wrap:anywhere]">{currentQuestion.explanation}</p>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              {isFinished && <p className="text-xl font-semibold">{hi ? "कुल अंक" : "Final score"} · {score} / {quizData.questions.length}</p>}
              <button type="button" onClick={isFinished ? back : handleNextQuestion} className={primary + " ml-auto"}>
                {isFinished ? <>{hi ? "क्विज़ समाप्त करें" : "Finish Quiz"} <Check aria-hidden /></> : <>{hi ? "अगला प्रश्न" : "Next Question"} <ArrowRight aria-hidden /></>}
              </button>
            </div>
          </div>}
          <div className="[&:not(:empty)]:mt-5 [&:not(:empty)]:rounded-xl [&:not(:empty)]:bg-[#14532D] [&:not(:empty)]:p-5 [&>div]:mt-0">
            <SavePractice key={`${grade}/${subject}/${chapter}`} result={isFinished ? {grade, subject, chapter, score, total:quizData.questions.length} : null} />
          </div>
        </section>
        <p className="mt-5 text-base text-[#45614E]">
          {hi ? "केवल अभ्यास के लिए। अंक विद्यार्थी के मूल्यांकन में इस्तेमाल नहीं होते।" : "Personal practice only. Scores are never used for grading or student assessment."}
        </p>
      </div>
    </div>
  );
}
