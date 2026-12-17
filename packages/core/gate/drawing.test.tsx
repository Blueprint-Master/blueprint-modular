import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SignaturePad } from "../../../components/bpm/SignaturePad";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("keeps practice strokes in memory only, resets modes and preserves explicit PNG capture", () => {
  const ctx = { beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn(),
    fillRect: vi.fn(), clearRect: vi.fn() };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
  const encode = vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/png;base64,AA==");
  const notify = vi.fn();
  const view = render(<SignaturePad practice="fr" onChangeDataUrl={notify} />);
  const pad = screen.getByLabelText("Zone de dessin");
  fireEvent.mouseDown(pad);
  fireEvent.mouseMove(pad);
  fireEvent.mouseUp(pad);
  expect(ctx.stroke).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "Effacer" }));
  expect(ctx.clearRect).toHaveBeenCalledOnce();
  expect(screen.getAllByRole("button")).toHaveLength(1);
  fireEvent.touchStart(pad, { touches: [{clientX: 1, clientY: 2}] });
  fireEvent.touchCancel(pad);
  fireEvent.touchMove(pad, { touches: [{clientX: 4, clientY: 3}] });
  expect(ctx.stroke).toHaveBeenCalledOnce();
  expect(encode).not.toHaveBeenCalled();
  expect(notify).not.toHaveBeenCalled();
  view.rerender(<SignaturePad onChangeDataUrl={notify} />);
  const capture = view.container.querySelector("canvas")!;
  expect(capture).not.toBe(pad);
  fireEvent.mouseLeave(capture);
  expect(encode).not.toHaveBeenCalled();
  fireEvent.mouseDown(capture);
  fireEvent.mouseMove(capture);
  fireEvent.mouseUp(capture);
  expect(encode).toHaveBeenCalledOnce();
  expect(notify).toHaveBeenCalledWith("data:image/png;base64,AA==");
  fireEvent.click(screen.getByRole("button", { name: "Effacer" }));
  expect(notify).toHaveBeenLastCalledWith(null);
});
