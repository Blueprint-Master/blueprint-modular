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
  return <ReviewCardSession key={JSON.stringify([p.question, p.answer])} {...p} />;
}

function ReviewCardSession(p: ReviewCardProps) {
  const en = useBpmLocale() === "en";

  const id = React.useId(),
    [open, set] = React.useState(false);
  return (
    <section className="bpm-portable bpm-review">
      <strong>{p.question}</strong>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => set(!open)}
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
              set(false);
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
