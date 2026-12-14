"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.reviewCard
 * @description Présenter la question avant la réponse et proposer un rappel actif.
 * @example
 * bpm.reviewCard({question:"Capitale du Japon ?",answer:"Tokyo"})
 * @associated bpm.progress
 */
export interface ReviewCardProps {
  question: string;
  answer: string;
  onReview?: (recalled: boolean) => void;
}

export function ReviewCard(p: ReviewCardProps) {
  const en = useBpmLocale() === "en";

  const id = React.useId(),
    [shown, set] = React.useState<string | null>(null);
  const signature = JSON.stringify([p.question, p.answer]);
  const open = shown === signature;
  return (
    <section className="bpm-portable bpm-review">
      <strong>{p.question}</strong>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => set(open ? null : signature)}
      >
        {open
          ? en
            ? "Hide answer"
            : "Masquer la réponse"
          : en
            ? "Reveal answer"
            : "Voir la réponse"}
      </button>
      <div id={id} hidden={!open}>
        {open ? p.answer : null}
      </div>
      {open &&
        p.onReview &&
        [false, true].map((ok) => (
          <button
            type="button"
            key={String(ok)}
            onClick={() => {
              set(null);
              p.onReview?.(ok);
            }}
          >
            {ok
              ? en
                ? "Recalled"
                : "Retenu"
              : en
                ? "Review again"
                : "À revoir"}
          </button>
        ))}
    </section>
  );
}
