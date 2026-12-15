import { expect, it } from "vitest";
import { preparePracticeQuiz, type QuizQuestion } from "@/lib/data/quizData";

const example: QuizQuestion = {
  id: "1", question: "What is 3 × 4?", difficulty: "Easy",
  options: ["12", "6", "7", "9"].map((text, i) => ({ id: "ABCD"[i], text })),
  correctAnswerId: "A", explanation: "Three groups of four make twelve.",
};

it("separates display position from the original scoring key without mutating the bank", () => {
  const {questions: [question]} = preparePracticeQuiz({questions:[example]}, () => 0);
  expect(question.options.map(o => o.text)).toEqual(["6", "7", "9", "12"]);
  expect(question.options.find(o => o.id === question.correctAnswerId)?.text).toBe("12");
  expect(example.options[0].text).toBe("12");
});

it("preserves questions referencing letters or positions in either language", () => {
  for (const text of ["All of the above", "Both A and C", "उपरोक्त सभी", "विकल्प (ख)", "Option D"]) {
    const q = {...example, options: [...example.options.slice(0, 3), {id: "D", text}]};
    expect(preparePracticeQuiz({questions: [q]}, () => 0).questions[0]).toBe(q);
  }
});

it("leaves existing balanced quizzes unchanged", () => {
  const bank = {questions: [example, {...example, id: "2", correctAnswerId: "B"}]};
  expect(preparePracticeQuiz(bank)).toBe(bank);
});
