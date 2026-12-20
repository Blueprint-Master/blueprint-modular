export const mediaLimit = 1500000;
export const mediaTypes = {
  ui_audio: "audio/wav",
  ui_video: "video/webm",
  ui_pdfViewer: "application/pdf",
};

// Structural checks only. Playback still depends on the browser and codec.
function pcm(bytes) {
  const view = new DataView(Uint8Array.from(bytes, c => c.charCodeAt(0)).buffer);
  const u32 = i => view.getUint32(i, true);
  const u16 = i => view.getUint16(i, true);
  if (!bytes.startsWith("RIFF") || bytes.slice(8, 12) !== "WAVE" ||
      u32(4) !== bytes.length - 8) return false;
  let frame = 0, data = false, i = 12;
  while (i + 8 <= bytes.length) {
    const tag = bytes.slice(i, i + 4), size = u32(i + 4);
    i += 8;
    if (i + size > bytes.length) return false;
    if (tag === "fmt ") {
      if (frame || size < 16 || u16(i) !== 1) return false;
      const channels = u16(i + 2), rate = u32(i + 4), bits = u16(i + 14);
      if (!channels || !rate || ![8, 16, 24, 32].includes(bits)) return false;
      frame = channels * bits / 8;
      if (u16(i + 12) !== frame || u32(i + 8) !== frame * rate) return false;
    }
    if (tag === "data") {
      if (!frame || data || !size || size % frame) return false;
      data = true;
    }
    i += size + (size % 2);
  }
  return data && i === bytes.length;
}

export function localMedia(type, uri) {
  const prefix = "data:" + mediaTypes[type] + ";base64,";
  if (!mediaTypes[type] || typeof uri !== "string" || !uri.startsWith(prefix) ||
      uri.length > prefix.length + mediaLimit * 4 / 3)
    return false;
  const raw = uri.slice(prefix.length);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(raw) || raw.length % 4) return false;
  const bytes = atob(raw);
  if (btoa(bytes) !== raw) return false;
  if (type === "ui_audio") return pcm(bytes);
  if (type === "ui_pdfViewer")
    return bytes.startsWith("%PDF-") && bytes.trimEnd().endsWith("%%EOF") &&
      !/\/(?:JavaScript|JS|Launch|OpenAction|EmbeddedFile|RichMedia|XFA)\b/.test(bytes);
  return type === "ui_video" && bytes.startsWith("\x1a\x45\xdf\xa3") &&
    bytes.slice(0, 256).includes("\x42\x82\x84webm") &&
    bytes.includes("\x18\x53\x80\x67") && bytes.includes("\x1f\x43\xb6\x75") &&
    (bytes.includes("V_VP8") || bytes.includes("V_VP9"));
}

export function probeMedia(type, uri) {
  if (type === "ui_pdfViewer") return Promise.resolve();
  return new Promise((resolve, reject) => {
    const video = type === "ui_video";
    const el = document.createElement(video ? "video" : "audio");
    const timer = setTimeout(() => finish(false), 10000);
    function finish(ok) {
      clearTimeout(timer);
      el.onerror = el.onloadeddata = null;
      el.removeAttribute("src");
      el.load();
      if (ok) resolve();
      else reject(Error("Lecture impossible dans ce navigateur."));
    }
    el.onerror = () => finish(false);
    el.onloadeddata = () => finish(!video || el.videoWidth > 0);
    el.preload = "auto";
    el.src = uri;
  });
}
