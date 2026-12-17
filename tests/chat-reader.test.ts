// @vitest-environment node
import { expect, it } from "vitest";
import { readChatStream } from "@/components/AIChat/readChatStream";

const start = 'data: {"type":"start"}\n\n';
const part = 'data: {"type":"chunk","t":"Été 🪶"}\n\n';
const done = 'data: {"type":"done","discussion_id":"abc"}\n\n';
const failure = 'data: {"type":"error","message":"offline"}\n\n';

function fragmented(input: string) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const byte of new TextEncoder().encode(input)) controller.enqueue(Uint8Array.of(byte));
      controller.close();
    },
  });
}

it("reassembles split Unicode and CRLF, including several deltas", async () => {
  const values: string[] = [];
  const input = (start + part + part + done).replaceAll("\n", "\r\n");
  expect(await readChatStream(fragmented(input), (s) => values.push(s))).toBe("abc");
  expect(values).toEqual(["Été 🪶", "Été 🪶Été 🪶"]);
});

it.each(["", part + done, start + done, start + part, start + part + failure,
  start + part + done + failure, start + part + done + done, start + part + done.trim(),
  start + "data: {bad}\n\n" + part + done, start + part + done.replace("abc", " "),
  start + part.replace('"Été 🪶"', "42") + done])("rejects incomplete or invalid stream %#", async input => {
  await expect(readChatStream(fragmented(input), () => {})).rejects.toThrow();
});
