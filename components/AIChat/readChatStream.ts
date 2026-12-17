// The chat route sends one JSON data line per event. Transport chunks can
// split a code point, line or event. Only a completed turn can be persisted.
export async function readChatStream(body: ReadableStream<Uint8Array> | null, onText: (text: string) => void) {
  if (!body) throw new Error("Missing chat body");
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let pending = "";
  let started = false;
  let text = "";
  let id = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      pending += decoder.decode(value, { stream: !done });
      const frames = pending.split(/\r?\n\r?\n/);
      pending = frames.pop()!;
      for (const frame of frames) {
        if (id || !frame.startsWith("data:")) throw new Error("Unexpected chat frame");
        const event = JSON.parse(frame.slice(5));
        if (!started && event.type === "start") {
          started = true;
        } else if (started && event.type === "chunk" && typeof event.t === "string") {
          text += event.t;
          onText(text);
        } else if (started && event.type === "done" && text.trim() &&
                   typeof event.discussion_id === "string" && event.discussion_id.trim()) {
          id = event.discussion_id;
        } else {
          throw new Error("Chat stream failed");
        }
      }
      if (done) break;
    }
    if (pending.trim() || !id) throw new Error("Incomplete chat stream");
    return id;
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
}
