import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

type Handler = (event: unknown) => void;

function dispatch(method: string, url: string, onLine: boolean) {
  const handlers: Record<string, Handler> = {};
  const self = {
    addEventListener: (type: string, handler: Handler) => { handlers[type] = handler; },
    navigator: { onLine },
    skipWaiting() {},
    clients: { claim() {} },
  };
  let answered: Promise<Response> | Response | undefined;
  const network = () => Promise.reject(new Error("the worker must not relay requests"));
  new Function("self", "fetch", "Response", readFileSync("public/sw.js", "utf8"))(self, network, Response);
  handlers.fetch({ request: { method, url }, respondWith: (r: Promise<Response>) => { answered = r; r?.catch?.(() => {}); } });
  return answered;
}

test("pages stay with the browser, online or not, so it can show and retry the real network error", () => {
  expect(dispatch("GET", "https://blueprint-modular.com/dashboard", true)).toBeUndefined();
  expect(dispatch("GET", "https://blueprint-modular.com/dashboard", false)).toBeUndefined();
  expect(dispatch("POST", "https://blueprint-modular.com/api/x", true)).toBeUndefined();
});

test("offline API writes still answer 503 for the local queue", async () => {
  const response = await dispatch("POST", "https://blueprint-modular.com/api/x", false);
  expect(response?.status).toBe(503);
  expect(await response?.json()).toEqual({ offline: true, queued: true });
});
