/** A small, pure contract shared by web, native resource generators and editors.
 * Values from a file cross this boundary as unknown. No CSS fragments or selectors
 * from the file are interpolated into the stylesheet. */
export type Mode = "light" | "dark";
export type Platform = "site" | "desktop" | "app" | "extension";
export interface Palette {
  background: string;
  surface: string;
  ink: string;
  accent: string;
  detail: string;
}
export interface ProductIdentity {
  version: 1;
  id: string;
  platform: Platform;
  fonts: { body: string; heading: string; numbers: string };
  scale: { body: number; spacing: number; radius: number; target: number };
  motion: "system" | "reduced";
  light: Palette;
  dark: Palette;
}
export interface Finding {
  path: string;
  message: string;
  ratio?: number;
  minimum?: number;
}
export const identityExample: ProductIdentity = {
  version: 1,
  id: "modular",
  platform: "app",
  motion: "system",
  fonts: { body: "system-ui", heading: "system-ui", numbers: "system-ui" },
  scale: { body: 16, spacing: 16, radius: 10, target: 48 },
  light: {
    background: "#f7f9fc",
    surface: "#ffffff",
    ink: "#10243b",
    accent: "#144d73",
    detail: "#b17030",
  },
  dark: {
    background: "#0c1b2c",
    surface: "#142a40",
    ink: "#f3f6fb",
    accent: "#a6dcf3",
    detail: "#f8c784",
  },
};
const modes = ["light", "dark"] as const;
const validHex = (s: unknown): s is string =>
  typeof s === "string" && /^#[a-fA-F0-9]{6}$/.test(s);
const rgb = (s: string) =>
  [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
function luminance(s: string) {
  if (!validHex(s)) throw new TypeError("Expected #RRGGBB");
  const [r, g, b] = rgb(s)
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export const foregroundOn = (c: string) =>
  contrastRatio(c, "#ffffff") >= contrastRatio(c, "#000000")
    ? "#ffffff"
    : "#000000";
export function mixColor(a: string, b: string, weight: number) {
  if (!validHex(a) || !validHex(b) || !(weight >= 0 && weight <= 1))
    throw new TypeError("Invalid colour blend");
  const y = rgb(b);
  return (
    "#" +
    rgb(a)
      .map((v, i) =>
        Math.round(v * (1 - weight) + y[i] * weight)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
function shape(v: unknown, keys: string[]): v is Record<string, unknown> {
  return (
    !!v &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    Object.keys(v).length === keys.length &&
    keys.every((k) => Object.prototype.hasOwnProperty.call(v, k))
  );
}
function wellFormed(v: unknown): v is ProductIdentity {
  if (
    !shape(v, [
      "version",
      "id",
      "platform",
      "fonts",
      "scale",
      "motion",
      "light",
      "dark",
    ]) ||
    v.version !== 1 ||
    typeof v.id !== "string" ||
    !/^[a-z][a-z0-9-]{0,47}$/.test(v.id)
  )
    return false;
  if (
    (v.motion !== "system" && v.motion !== "reduced") ||
    !["app", "site", "desktop", "extension"].some((p) => v.platform === p)
  )
    return false;
  if (
    !shape(v.fonts, ["body", "heading", "numbers"]) ||
    !Object.values(v.fonts).every(
      (f) =>
        typeof f === "string" &&
        /^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]{0,78}$/u.test(f),
    )
  )
    return false;
  if (!shape(v.scale, ["body", "spacing", "radius", "target"])) return false;
  const within = (n: unknown, min: number, max: number) =>
    typeof n === "number" && Number.isInteger(n) && n >= min && n <= max;
  if (
    !within(v.scale.body, 16, 24) ||
    !within(v.scale.spacing, 4, 64) ||
    !within(v.scale.radius, 0, 40) ||
    !within(v.scale.target, 44, 72)
  )
    return false;
  return modes.every((mode) => {
    const p = v[mode];
    return (
      shape(p, ["ink", "accent", "background", "surface", "detail"]) &&
      Object.values(p).every(validHex)
    );
  });
}
export function inspectIdentity(value: unknown): Finding[] {
  if (!wellFormed(value))
    return [
      {
        path: "$",
        message:
          "Expected a version 1 identity with both palettes, safe family names, a valid id and bounded dimensions.",
      },
    ];
  const issues: Finding[] = [];
  for (const mode of modes) {
    const p = value[mode];
    for (const a of ["ink", "accent"] as const)
      for (const b of ["background", "surface"] as const) {
        const ratio = contrastRatio(p[a], p[b]);
        if (ratio < 4.5)
          issues.push({
            path: mode + "." + a + "/" + b,
            message: "Insufficient contrast",
            ratio,
            minimum: 4.5,
          });
      }
  }
  return issues;
}
export function parseIdentity(value: unknown): ProductIdentity {
  const copy: unknown = JSON.parse(JSON.stringify(value) ?? "null");
  const issues = inspectIdentity(copy);
  if (issues.length)
    throw new TypeError(issues.map((e) => e.path + " " + e.message).join(", "));
  return copy as ProductIdentity;
}
const stack = (name: string) =>
  name === "system-ui"
    ? "system-ui, sans-serif"
    : '"' + name + '", system-ui, sans-serif';
const rem = (n: number) => n / 16 + "rem";
/** Preserve the initial hue as far as the two backgrounds allow. */
function readable(
  start: string,
  towards: string,
  backdrops: string[],
  floor = 4.5,
) {
  for (let step = 0; step < 100; step++) {
    const color = mixColor(start, towards, step / 100);
    if (backdrops.every((bg) => contrastRatio(color, bg) >= floor))
      return color;
  }
  return towards;
}
function variables(id: ProductIdentity, mode: Mode) {
  const { ink, accent, background, surface, detail } = id[mode],
    { body, radius, spacing, target } = id.scale;
  const backgrounds = [surface, background],
    on = foregroundOn(accent);
  const muted = readable(mixColor(ink, surface, 0.45), ink, backgrounds);
  const dark = luminance(surface) < 0.18;
  const colors: Record<string, string> = {
    bg: background,
    background: background,
    "bg-primary": background,
    "bg-secondary": surface,
    surface: surface,
    "bg-tertiary": mixColor(surface, ink, 0.12),
    text: ink,
    "text-primary": ink,
    "text-secondary": muted,
    "text-muted": muted,
    detail: detail,
    accent: accent,
    "accent-cyan": accent,
    "accent-contrast": on,
    "accent-border": accent,
    "focus-color": accent,
    border: mixColor(surface, ink, 0.18),
    "control-border": readable(surface, ink, backgrounds, 3),
    "accent-muted": readable(surface, accent, backgrounds, 3),
  };
  const state = (base: string, other: string, f: number, text: string) =>
    readable(mixColor(base, other, f), base, [text]);
  colors["accent-hover"] = state(
    accent,
    on === "#ffffff" ? "#000000" : "#ffffff",
    0.1,
    on,
  );
  colors["accent-active"] = state(
    accent,
    on === "#ffffff" ? "#000000" : "#ffffff",
    0.2,
    on,
  );
  for (const [role, initial] of Object.entries({
    success: dark ? "#74ecb8" : "#116636",
    error: dark ? "#ffabab" : "#ad2027",
    warning: dark ? "#fadc83" : "#855006",
    info: accent,
  })) {
    const fg = readable(initial, ink, backgrounds),
      bg = state(surface, fg, 0.08, fg);
    colors[role] = fg;
    colors[role + "-text"] = fg;
    colors[role + "-soft"] = bg;
    colors[role + "-contrast"] = foregroundOn(fg);
  }
  colors["error-border"] = colors.error;
  for (const [key, f] of [
    ["hover", 0.1],
    ["active", 0.2],
  ] as const)
    colors["error-" + key] = state(
      colors.error,
      colors["error-contrast"] === "#ffffff" ? "#000000" : "#ffffff",
      f,
      colors["error-contrast"],
    );
  for (const k of ["", "-soft", "-text"])
    colors["danger" + k] = colors["error" + k];
  colors["accent-subtle"] = colors["accent-soft"] = colors["info-soft"];
  colors["accent-subtle-active"] = state(surface, accent, 0.14, accent);
  colors["surface-hover"] = state(surface, accent, 0.05, ink);
  colors["surface-active"] = state(surface, accent, 0.1, ink);
  for (const k of ["surface", "border", "text", "text-muted"])
    colors["color-" + k] = colors[k];
  const dimensions: Record<string, string> = {
    "button-radius": radius + "px",
    radius: radius + "px",
    "radius-sm": Math.round(radius / 2) + "px",
    "radius-md": radius + "px",
    "radius-lg": Math.round(radius * 1.5) + "px",
    "target-size": target + "px",
    spacing: spacing + "px",
    "font-size-base": rem(body),
    "font-size-sm": rem(body * 0.875),
    "font-size-lg": rem(body * 1.125),
    "font-size-xl": rem(body * 1.5),
    "font-size-title": rem(body * 2),
  };
  const extra = {
    "font-family": stack(id.fonts.body),
    "font-family-heading": stack(id.fonts.heading),
    "font-family-numbers": stack(id.fonts.numbers),
    "focus-ring": "0 0 0 2px " + surface + ", 0 0 0 4px " + accent,
    transition: id.motion === "reduced" ? "0s" : "150ms ease",
  };
  return {
    colors,
    dimensions,
    css: Object.fromEntries(
      Object.entries({ ...colors, ...dimensions, ...extra }).map(([k, v]) => [
        "--bpm-" + k,
        v,
      ]),
    ) as Record<string, string>,
  };
}
function resources(t: ReturnType<typeof variables>) {
  const name = (key: string) => "bpm_" + key.replace(/-/g, "_");
  const color = Object.entries(t.colors).map(
    ([k, v]) => '  <color name="' + name(k) + '">' + v + "</color>",
  );
  const size = Object.entries(t.dimensions).map(
    ([k, v]) =>
      '  <dimen name="' +
      name(k) +
      '">' +
      (v.endsWith("rem")
        ? Number.parseFloat(v) * 16 + "sp"
        : parseInt(v, 10) + "dp") +
      "</dimen>",
  );
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    "<resources>",
    ...color,
    ...size,
    "</resources>",
    "",
  ].join("\n");
}
export function compileIdentity(value: unknown) {
  const identity = parseIdentity(value),
    light = variables(identity, "light"),
    dark = variables(identity, "dark");
  const host = '[data-bpm-product="' + identity.id + '"]';
  const rules = (mode: Mode, values: Record<string, string>) =>
    "color-scheme:" +
    mode +
    ";" +
    Object.entries(values)
      .map(([k, v]) => k + ":" + v + ";")
      .join("");
  const day = rules("light", light.css),
    night = rules("dark", dark.css);
  const typography =
    host +
    "{color:var(--bpm-text);background:var(--bpm-bg);font:var(--bpm-font-size-base)/1.5 var(--bpm-font-family);overflow-wrap:anywhere}" +
    host +
    " :where(h1,h2,h3,h4,.bpm-title){font-family:var(--bpm-font-family-heading)}" +
    host +
    " :where(time,output,td[data-numeric],.bpm-metric .font-bold){font-family:var(--bpm-font-family-numbers);font-variant-numeric:tabular-nums}" +
    host +
    " :where(button,select,textarea,input){font-family:inherit}" +
    host +
    " :where(.bpm-input,.bpm-number-input,.bpm-textarea,.bpm-selectbox){min-height:var(--bpm-target-size)!important;font-size:var(--bpm-font-size-base)!important}" +
    host +
    " :focus-visible{outline:2px solid var(--bpm-focus-color)!important;outline-offset:3px}" +
    host +
    " .bpm-button{min-height:var(--bpm-target-size)!important;height:auto!important;white-space:normal!important;padding-block:0.5em;max-width:100%}" +
    host +
    " .bpm-button:has(>span:only-child>svg){min-width:var(--bpm-target-size)}";
  const motion =
    host +
    " *, " +
    host +
    " *::before, " +
    host +
    " *::after{transition-duration:0s!important;animation-duration:0.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}";
  const css = [
    host + "{" + day + "}",
    "@media(prefers-color-scheme:dark){" +
      host +
      ':not([data-theme="light"]){' +
      night +
      "}}",
    host + '[data-theme="dark"]{' + night + "}",
    host + '[data-theme="light"]{' + day + "}",
    typography,
    identity.motion === "reduced"
      ? motion
      : "@media(prefers-reduced-motion:reduce){" + motion + "}",
  ].join("\n");
  return {
    identity,
    selector: host,
    css,
    variables: { light: light.css, dark: dark.css },
    android: {
      "values/bpm.xml": resources(light),
      "values-night/bpm.xml": resources(dark),
    },
  };
}
