import React, { useId, memo } from "react";

export function parts(now, zone) {
  try {
    if (!zone) return null;
    return Object.fromEntries(
      new Intl.DateTimeFormat("fr", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZone: zone,
        hourCycle: "h23",
      })
        .formatToParts(now)
        .map((x) => [x.type, x.value]),
    );
  } catch {
    return null;
  }
}

const ticks = Array.from({ length: 60 }, (_, i) => i);
const flutes = Array.from({ length: 120 }, (_, i) => i);
const metal = [
  "#473729",
  "#edbb7b",
  "#fff8df",
  "#b17c42",
  "#6b4126",
  "#ffe5ae",
  "#fffdf1",
  "#a87846",
  "#472b17",
];
const hand = ["#ad7334", "#ffdda1", "#fffce9", "#b78540", "#e9b468"];
const crystal = ["#eef9ff70", "#ffffff09", "#ffffff00", "#ffffff00", "#deecff28"];

// Keep the engraving independent of the hands. Each dial owns its paint servers.
const Case = memo(function Case({ prefix }) {
  const url = (suffix) => "url(#" + prefix + suffix + ")";
  return (
    <>
      <defs>
        {[metal, hand, crystal].map((colors, i) => (
          <linearGradient
            key={i}
            id={prefix + ["metal", "hand", "glass"][i]}
            x2="1"
            y2={i === 1 ? 0 : 0.8}
          >
            {colors.map((c, j) => (
              <stop
                key={j}
                offset={i === 1 ? [0, 0.03, 0.49, 0.5, 1][j] : j / (colors.length - 1)}
                stopColor={c}
              />
            ))}
          </linearGradient>
        ))}
        <radialGradient id={prefix + "face"} cx=".37" cy=".2" r=".82">
          <stop stopColor="color-mix(in srgb,var(--accent) 36%, #28465c)" />
          <stop offset=".64" stopColor="color-mix(in srgb,var(--accent) 25%, #031728)" />
          <stop offset="1" stopColor="#041423" />
        </radialGradient>
        <radialGradient id={prefix + "recess"}>
          <stop offset=".73" stopColor="#021222" stopOpacity="0" />
          <stop offset="1" stopColor="#021222" stopOpacity=".84" />
        </radialGradient>
        <path id={prefix + "facet"} d="M-3 -141H3L2 -121 0 -117 -2 -121Z" />
      </defs>
      <circle cy="3" r="168" fill="#382a23" />
      <circle r="168" fill={url("metal")} />
      <circle r="165" fill="#5c3a24" stroke="#fff1cd" />
      <circle r="163" fill={url("metal")} transform="rotate(111)" />
      <circle r="156" fill={url("metal")} transform="rotate(224)" stroke="#ffedc5" />
      <circle r="151" fill={url("face")} stroke="#221c19" strokeWidth="2" />
      <g fill="none" stroke="#e1edff" strokeWidth=".52">
        {flutes.map((i) => (
          <g key={i} transform={"rotate(" + i * 3 + ")"}>
            <path opacity=".13" d="M0 -109 Q28 -57 0 -5 Q-28 -57 0 -109Z" />
            <path opacity=".24" d="M0 -148v5M0 -158v-3" />
          </g>
        ))}
      </g>
      <circle r="150" fill={url("recess")} />
      {[148, 143, 114, 110].map((r) => (
        <circle key={r} r={r} stroke="#f8d8a4" strokeWidth=".72" fill="none" opacity=".8" />
      ))}
      {ticks.map((i) => (
        <g key={i} transform={"rotate(" + i * 6 + ")"}>
          {i % 5 === 0 ? (
            <>
              <use href={"#" + prefix + "facet"} y="2" fill="#020d18" />
              <use href={"#" + prefix + "facet"} fill={url("hand")} stroke="#ffdfa1" strokeWidth=".6" />
            </>
          ) : (
            <path d="M0 -139v6" stroke="#fff1d2" strokeWidth="1.25" />
          )}
        </g>
      ))}
      <g fill="#fff1cf" textAnchor="middle" fontFamily="Georgia,serif">
        {["XII", "III", "VI", "IX"].map((t, i) => (
          <text key={t} fontSize="18" x={[0, 95, 0, -95][i]} y={[-88, 6, 101, 6][i]}>
            {t}
          </text>
        ))}
      </g>
      <path fill={url("metal")} d="M0 -74 3 -63 11 -60 3 -57 0 -46 -3 -57 -11 -60 -3 -63Z" />
      <circle cy="58" r="21" fill="#081932" stroke={url("metal")} strokeWidth="2" />
      <path d="M-16 58a16 16 0 0 1 32 0" fill="#5588a1" />
      <path d="M-16 58H16M0 43v4M0 69v4" stroke="#ffdda1" />
    </>
  );
});

export function Dial({ zone, time: { hour: h, minute: m, second: s } }) {
  const prefix = useId().replaceAll(":", "");
  const url = (suffix) => "url(#" + prefix + suffix + ")";
  const minute = Number(m) + s / 60;
  const hour = Number(h) + minute / 60;
  return (
    <svg
      className="watch"
      viewBox="-178 -178 356 356"
      role="img"
      aria-label={zone + " " + h + ":" + m + ":" + s}
    >
      <Case prefix={prefix} />
      {/* One revolution per local day. Noon at the top, midnight at the bottom. */}
      <g transform={"translate(0 58) rotate(" + (hour * 15 - 180) + ")"}>
        <path stroke="#fff5c9" strokeWidth="1.6" d="M0 3V-11" />
        <circle cy="-11" r="3" fill="#fff5c9" />
      </g>
      <g fill={url("hand")} stroke="#674a29" strokeWidth=".45">
        <path transform={"rotate(" + hour * 30 + ")"} d="M0 -84L5 -62 3 16H-3L-5 -62Z" />
        <path transform={"rotate(" + minute * 6 + ")"} d="M0 -121L3.5 -91 2 20H-2L-3.5 -91Z" />
      </g>
      <g transform={"rotate(" + s * 6 + ")"} stroke="#ff925f" fill="none" strokeWidth="1.55">
        <path d="M0 -138V29m0 9v8" />
        <circle cy="33.5" r="4.5" />
      </g>
      <circle r="6" fill={url("metal")} />
      <circle r="2" fill="#462e1c" />
      <circle r="151" fill={url("glass")} />
    </svg>
  );
}

function noise(i) {
  const a = Math.sin(i * 42.54) * 32954.71;
  return a - Math.floor(a);
}

// A relief print in the project's colours. No network, random seed or frame loop.
function ridge(heights, seed) {
  let d = "M0 370";
  for (let x = 0; x < 1200; x += 3) {
    const k = (x / 1200) * (heights.length - 1),
      i = Math.floor(k);
    const y =
      heights[i] +
      (k - i) * (heights[i + 1] - heights[i]) +
      Math.sin(x * 0.038 + seed) * 4 +
      Math.sin(x * 0.124 + seed) * 1.8 +
      noise(x + seed) * 4;
    d += "L" + x + " " + Math.round(y);
  }
  return d + "H1200V370Z";
}
const ranges = [
  [226, 259, 283, 265, 251, 282, 260, 197, 225, 164, 218, 191, 202, 165, 183, 116, 158],
  [265, 277, 287, 282, 307, 279, 260, 286, 242, 262, 220, 236, 206, 214, 178, 150, 129],
  [298, 284, 311, 297, 315, 309, 283, 314, 285, 249, 242, 212, 214, 165],
  [273, 309, 319, 333, 315, 330, 312, 300, 326, 296, 282, 248, 249, 198],
].map(ridge);
const flickers = Array.from(
  { length: 110 },
  (_, i) =>
    "M" +
    Math.round(647 + (noise(i) - 0.5) * 185) +
    " " +
    Math.round(370 + noise(i + 9) * 90) +
    "h" +
    Math.ceil(noise(i + 42) * 38),
).join("");
const pines = Array.from({ length: 120 }, (_, i) => {
  const x = (i % 60) * 5,
    right = i >= 60;
  const h = Math.round((1 - x / 302) * (20 + noise(i) * 95) * (right ? 1.5 : 0.85)) + 2;
  const y = Math.round(372 - Math.pow(1 - x / 302, 1.4) * (right ? 65 : 24));
  const w = Math.ceil(h * 0.14);
  const center = right ? 1200 - x : x;
  let d = "M" + center + " " + (y - h);
  for (const sign of [1, -1]) {
    const points = [];
    for (let j = 1; j <= 6; j++) {
      const dx = sign * Math.max(1, Math.round((w * j) / 6));
      const dy = y - h + Math.round((h * j) / 6);
      points.push([center + Math.round(dx * 0.32), dy - Math.round(h * 0.16)], [center + dx, dy]);
    }
    if (sign < 0) points.reverse();
    d += points.map(([a, b]) => "L" + a + " " + b).join("");
  }
  return d + "Z";
}).join("");

const stars = Array.from({ length: 155 }, (_, i) => {
  const x = Math.round(1200 * noise(i + 47));
  const y = Math.round(210 * noise(i + 215));
  const r = i % 11 ? 1 : 2;
  return "M" + x + " " + y + "h" + r;
}).join("");

export const Landscape = memo(function Landscape() {
  const key = useId().replaceAll(":", "");
  return (
    <svg aria-hidden="true" className="hills" viewBox="0 0 1200 460" preserveAspectRatio="none">
      <defs>
        <linearGradient id={key + "lake"} x2="0" y2="1">
          <stop stopColor="var(--gold)" stopOpacity=".18" />
          <stop offset="1" stopColor="var(--mountain)" stopOpacity=".88" />
        </linearGradient>
      </defs>
      <path className="stars" d={stars} stroke="#fff9dc" strokeWidth="2" strokeLinecap="round" />
      <circle className="sun" cx="627" cy="204" r="45" fill="#ffe2a1" opacity=".85" />
      <path className="moon" d="M651 96a46 46 0 1 0 22 71 43 43 0 0 1-22-71Z" fill="#fff3cd" />
      {ranges.map((d, i) => (
        <path key={i} d={d} fill="var(--mountain)" opacity={[0.22, 0.36, 0.53, 0.74][i]} />
      ))}
      <path d="M0 368H1200V460H0Z" fill={"url(#" + key + "lake)"} />
      <path d={flickers} stroke="#fff2c9" strokeWidth="1.8" opacity=".72" />
      <g fill="var(--shore)">
        <path d={pines} />
        <path d="M0 341Q170 360 375 377L290 386Q320 397 502 407L369 414Q391 429 596 460H0ZM1200 293Q1096 345 845 378L942 384Q874 397 714 407L858 413Q846 421 725 436L916 460H1200Z" />
      </g>
    </svg>
  );
});
