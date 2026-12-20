import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { bpm } from "../src/essentials";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function ask(question: string) {
  fireEvent.change(screen.getByPlaceholderText("Question fournie…"), {
    target: { value: question },
  });
  fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));
}

it("answers only supplied demo questions without network access", () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  render(bpm.chat({
    mode: "demo",
    placeholder: "Question fournie…",
    demoAnswers: { "Quel statut ?": "Prêt pour relecture locale." },
  }));
  ask("  QUEL STATUT ?  ");
  expect(screen.getByText("Prêt pour relecture locale.")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

it("abstains explicitly when no supplied demo answer matches", () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  render(bpm.chat({ mode: "demo", placeholder: "Question fournie…" }));
  ask("Invente une réponse");
  expect(screen.getByText(/aucune réponse fournie ne correspond/)).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});
