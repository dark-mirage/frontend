"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import type { Question, Answer } from "@/types";

interface Props {
  questions: Question[];
  onSubmit: (answers: Answer[]) => void;
  loading?: boolean;
}

export default function QuestionForm({ questions, onSubmit, loading = false }: Props) {
  const [values, setValues] = useState<Record<number, string>>(
    () => Object.fromEntries(questions.map((q) => [q.id, ""]))
  );

  const handleChange = (id: number, text: string) => {
    setValues((prev) => ({ ...prev, [id]: text }));
  };

  const allAnswered = questions.every((q) => values[q.id]?.trim().length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered || loading) return;
    const answers: Answer[] = questions.map((q) => ({
      question_id: q.id,
      text: values[q.id].trim(),
    }));
    onSubmit(answers);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8 w-full">
      {questions.map((q, i) => (
        <div key={q.id} className="flex flex-col gap-2">
          <label
            htmlFor={`question-${q.id}`}
            className="text-sm font-medium text-brown leading-relaxed"
          >
            <span className="mr-2 text-brown-light">{i + 1}.</span>
            {q.text}
          </label>
          <textarea
            id={`question-${q.id}`}
            rows={3}
            value={values[q.id]}
            onChange={(e) => handleChange(q.id, e.target.value)}
            disabled={loading}
            placeholder="Поделитесь тем, что приходит на ум…"
            className={[
              "w-full resize-none rounded-xl border px-4 py-3 text-sm text-brown",
              "placeholder:text-brown-light leading-relaxed",
              "transition-colors focus:outline-none focus:ring-2 focus:ring-sepia focus:border-transparent",
              loading
                ? "border-tan bg-parchment cursor-not-allowed"
                : "border-tan bg-cream hover:border-tan-dark",
            ].join(" ")}
          />
        </div>
      ))}

      <button
        type="submit"
        disabled={!allAnswered || loading}
        className={[
          "flex items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-semibold",
          "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sepia",
          allAnswered && !loading
            ? "bg-sepia text-cream hover:bg-sepia-hover"
            : "bg-tan text-brown-light cursor-not-allowed",
        ].join(" ")}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Создаём вашу историю…
          </>
        ) : (
          "Рассказать мою историю"
        )}
      </button>
    </form>
  );
}
