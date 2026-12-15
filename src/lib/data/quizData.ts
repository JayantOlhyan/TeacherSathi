export interface QuizOption {
  id: string; // "A", "B", "C", "D"
  text: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctAnswerId: string;
  explanation: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

export interface QuizData {
  questions: QuizQuestion[];
}

export async function getQuizData(grade: string, subject: string, chapter: string): Promise<QuizData | null> {
  try {
    const filename = `${grade}-${subject}-${chapter}.json`.toLowerCase();
    
    // Fetch from the public directory
    const response = await fetch(`/quizzes/${filename}`);
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return data as QuizData;
  } catch (error) {
    console.error("Error loading quiz data:", error);
    return null;
  }
}

// Some imported banks put nearly every correct answer in the same slot.
// Reorder once per attempt, keeping the original IDs for selection and scoring.
export function preparePracticeQuiz(data: QuizData, random = Math.random): QuizData {
  const counts = new Map<string, number>();
  for (const q of data.questions) {
    counts.set(q.correctAnswerId, (counts.get(q.correctAnswerId) ?? 0) + 1);
  }
  if (Math.max(...Array.from(counts.values())) <= data.questions.length / 2) return data;

  const positional = /\b(?:above|below|preceding|following options in order|option[s]?\s*\(?[a-d]\b|both\s+\(?[a-d]\)?\s+and\s+\(?[a-d]\b)|\([a-d]\)|उपर्युक्त|उपरोक्त|ऊपर|नीचे|विकल्प\s*[(कखगघA-D]/i;
  const questions = data.questions.map(q => {
    if ([q.question, q.explanation, ...q.options.map(o => o.text)].some(text => positional.test(text))) return q;
    const options = [...q.options];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { ...q, options };
  });
  return { ...data, questions };
}
