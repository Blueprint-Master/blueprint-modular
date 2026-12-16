import React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AirportBoard, type AirportFlight } from "../../../components/bpm/AirportBoard";
import { BpmI18nProvider } from "../../../components/bpm/i18n";

afterEach(cleanup);
const a: AirportFlight = { id:"a", flightNumber:"AB 21", destination:"Montréal", scheduledTime:"23:50", direction:"arrival" };
const b: AirportFlight = { id:"b", flightNumber:"AB 22", destination:"Oslo", scheduledTime:"00:00", direction:"departure" };

it.each([a, { ...a, destination:"Paris" }, { ...a, flightNumber:"" }])("excludes every conflicting ID, including an invalid twin", twin => {
  const select = vi.fn();
  const ui = render(<AirportBoard flights={[a, b, twin]} onFlightSelect={select} />);
  expect(ui.queryByText("AB 21")).toBeNull();
  expect(ui.getByRole("status").textContent).toContain("2 ");
  fireEvent.click(ui.getByRole("button", {name:"AB 22"}));
  expect(select).toHaveBeenCalledTimes(1);
  expect(select).toHaveBeenCalledWith(b);
});

it.each([{id:" "}, {scheduledTime:" "}, {destination:""}, {flightNumber:" "}, {direction:"in"}, {status:{}}, {gate:42}])("refuses malformed rows %j", change => {
  const ui = render(<AirportBoard flights={[{...a,...change} as AirportFlight]} />);
  expect(ui.queryByRole("cell")).toBeNull();
  ui.getByRole("alert");
});
it("distinguishes malformed collections from empty results", () => {
  const ui = render(<AirportBoard flights={null as never} />);
  ui.getByRole("alert");
});
it("searches inside fields and accepts accents and padded input", () => {
  const ui = render(<AirportBoard flights={[a,b]} />);
  const find = (value:string) => fireEvent.change(ui.getByRole("searchbox"), {target:{value}});
  find("21 Mon");
  expect(ui.queryByText("AB 21")).toBeNull();
  find("  montreal ");
  ui.getByText("AB 21");
  expect(ui.queryByText("AB 22")).toBeNull();
});
it("labels the expected time and direction in English without inferring status", () => {
  const ui = render(<BpmI18nProvider locale="en"><AirportBoard direction="arrival" flights={[{...a,expectedTime:"23:55"},b]} /></BpmI18nProvider>);
  ui.getByRole("searchbox",{name:"Search flights"});
  ui.getByText("Expected 23:55");
  ui.getByText("Not provided");
  ui.getByText("Arrival");
  expect(ui.queryByText("AB 22")).toBeNull();
});
