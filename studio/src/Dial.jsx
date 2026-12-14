import React, { useId } from "react";
export function parts(now, zone) {
  try {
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
    return { hour: "00", minute: "00", second: "00" };
  }
}
const ticks = Array.from({ length: 60 }, (_, i) => i),
  guilloche = Array.from({ length: 128 }, (_, i) => i);
export function Dial({ now, zone }) {
  const { hour: h, minute: m, second: s } = parts(now, zone);
  const key = useId().replaceAll(":", "");
  const url = (n) => "url(#" + key + n + ")";
  return (
    <svg
      className="watch"
      viewBox="-178 -178 356 356"
      role="img"
      aria-label={zone + " " + h + " h " + m}
    >
      <defs>
        <linearGradient id={key + "metal"} x1="0" x2="1" y1="0" y2="1">
          {[
            "#8d562b",
            "#eed5a6",
            "#fffce4",
            "#bb8344",
            "#66401c",
            "#fceabe",
            "#b18441",
          ].map((c, i) => (
            <stop key={c} offset={i / 6} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id={key + "blue"} cx=".37" cy=".29" r=".78">
          <stop stopColor="#406486" />
          <stop offset=".58" stopColor="#17395e" />
          <stop offset="1" stopColor="#081932" />
        </radialGradient>
        <linearGradient id={key + "hand"}>
          <stop stopColor="#ffe7b0" />
          <stop offset=".49" stopColor="#fffce9" />
          <stop offset=".51" stopColor="#bd8947" />
          <stop offset="1" stopColor="#e9b468" />
        </linearGradient>
      </defs>
      <circle r="163" fill={url("metal")} stroke="#8f693e" />
      <circle r="159" fill="#19283c" />
      <circle r="157" fill={url("metal")} />
      <circle r="151" fill={url("blue")} stroke="#5d4229" strokeWidth="2" />
      <g fill="none" stroke="#e1edff" opacity=".17" strokeWidth=".42">
        {guilloche.map((i) => (
          <ellipse
            key={i}
            cy="-44"
            rx="33"
            ry="74"
            transform={"rotate(" + (i * 360) / 128 + ")"}
          />
        ))}
      </g>
      {[146, 121, 118, 111].map((r) => (
        <circle
          key={r}
          r={r}
          stroke="#f8d8a4"
          strokeWidth=".65"
          fill="none"
          opacity=".74"
        />
      ))}
      {ticks.map((i) => (
        <g key={i} transform={"rotate(" + i * 6 + ")"}>
          {i % 5 === 0 ? (
            <path
              d="M-3 -143 L3 -143 L1.7 -124 L0 -121 L-1.7 -124Z"
              fill={url("hand")}
            />
          ) : (
            <path d="M0 -142v7" stroke="#fff1d2" strokeWidth="1.2" />
          )}
        </g>
      ))}
      <g fill="#fbe6bf" textAnchor="middle" fontFamily="Georgia,serif">
        {["XII", "III", "VI", "IX"].map((t, i) => (
          <text
            key={t}
            fontSize="18"
            x={[0, 95, 0, -95][i]}
            y={[-89, 6, 101, 6][i]}
          >
            {t}
          </text>
        ))}
      </g>
      <path
        fill={url("metal")}
        d="M0 -72 3 -63 10 -60 3 -57 0 -48 -3 -57 -10 -60 -3 -63Z"
      />
      <g transform="translate(0 59)">
        <circle r="21" fill="#11253f" stroke={url("metal")} />
        <path
          d="M5 -14A15 15 0 1 0 12 9A14 14 0 0 1 5 -14"
          fill={url("metal")}
        />
        <path
          d="M8 -9l1.5 4 4 1.5-4 1L8 2 7 -2.5 3 -3.5 7 -5Z"
          fill="#fff1d2"
        />
      </g>
      <g fill={url("hand")} stroke="#674a29" strokeWidth=".45">
        <path
          transform={"rotate(" + (h * 30 + m * 0.5) + ")"}
          d="M0 -84L5 -62 3 16H-3L-5 -62Z"
        />
        <path
          transform={"rotate(" + (m * 6 + s * 0.1) + ")"}
          d="M0 -121L3.5 -91 2 20H-2L-3.5 -91Z"
        />
      </g>
      <g
        transform={"rotate(" + s * 6 + ")"}
        stroke="#ff925f"
        fill="none"
        strokeWidth="1.3"
      >
        <path d="M0 -138V29m0 9v8" />
        <circle cy="33.5" r="4.5" />
      </g>
      <circle r="6" fill={url("metal")} />
      <circle r="2" fill="#462e1c" />
    </svg>
  );
}
function noise(i) {
  let a = Math.sin(i * 42.54) * 32954.71;
  return a - Math.floor(a);
}
const hills = Array.from(
  { length: 6 },
  (_, i) =>
    "M0 460 " +
    Array.from({ length: 302 }, (_, j) => {
      const x = j * 4,
        y =
          290 +
          26 * i +
          Math.sin(j * 0.043 + i * 8) * 26 +
          Math.sin(j * 0.088 - i) * 9 +
          Math.sin(j * 0.2 + i) * 3 +
          (noise(j + i) - 0.5) * 7 -
          Math.max(0, 200 - x) * 0.16 -
          Math.max(0, x - 915) * (0.31 - i * 0.022);
      return "L" + x + " " + Math.round(y);
    }).join(" ") +
    "V470Z",
);
export function Landscape() {
  return (
    <svg
      aria-hidden="true"
      className="hills"
      viewBox="0 0 1200 460"
      preserveAspectRatio="none"
    >
      {hills.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="var(--accent)"
          opacity={[0.12, 0.15, 0.23, 0.35, 0.55, 0.88][i]}
        />
      ))}
    </svg>
  );
}
