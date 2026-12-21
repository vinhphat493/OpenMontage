import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, txt, FONT, SAFE } from "./core";

// True-story building blocks. Real people are ALWAYS generic silhouettes: no faces,
// no likeness, no photos. Label drawings "minh hoạ" (illustration).

// Generic person silhouette, origin at the feet. `hat` adds a simple helmet/cap shape.
export const Silhouette: React.FC<{
  x: number;
  y: number;
  s?: number;
  opacity?: number;
  rim?: string;
  hat?: "none" | "helmet" | "cap";
  lamp?: boolean;
}> = ({ x, y, s = 1, opacity = 1, rim = "#c9a26b", hat = "none", lamp = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <rect x={-16} y={-46} width={32} height={46} rx={11} fill="#16110d" stroke={rim} strokeWidth={3} />
    <circle cx={0} cy={-58} r={13} fill="#16110d" stroke={rim} strokeWidth={3} />
    {hat === "helmet" && (
      <path d="M-17 -62 a17 17 0 0 1 34 0 z" fill="#FFD43B" stroke="#000" strokeWidth={2.5} />
    )}
    {hat === "cap" && (
      <path d="M-14 -64 a14 12 0 0 1 28 0 l10 3 l-38 0 z" fill="#495057" stroke="#000" strokeWidth={2.5} />
    )}
    {lamp && <circle cx={0} cy={-70} r={4} fill="#fffbe0" />}
  </g>
);

// A grid of n silhouettes (crowds, "33 người" ...). Shows the first `visible` of them.
export const SilhouetteGrid: React.FC<{
  x: number;
  y: number;
  n: number;
  cols: number;
  gap?: number;
  visible?: number;
  s?: number;
}> = ({ x, y, n, cols, gap = 46, visible = n, s = 0.7 }) => (
  <g>
    {new Array(n).fill(0).map((_, i) => (
      <g key={i} opacity={i < visible ? 1 : 0}>
        <Silhouette x={x + (i % cols) * gap} y={y + Math.floor(i / cols) * gap * 1.6} s={s} />
      </g>
    ))}
  </g>
);

// Small "minh hoạ" / source tag (default y keeps it just above the caption box, which starts at y = 1335). Put it on any drawn map, cross-section or reconstruction.
export const IllustrationTag: React.FC<{ x?: number; y?: number; text?: string }> = ({
  x = 540,
  y = 1302,
  text = "minh hoạ, không đúng tỉ lệ",
}) => (
  <text x={x} y={y} textAnchor="middle" opacity={0.85} {...txt(30, "#ced4da", 500)}>
    {text}
  </text>
);

// Day counter pill (top-left, inside the safe zone). keys = [timeSec, dayNumber] pairs taken from
// the sourced script; the number interpolates between keys. startDateUTC adds "· d/m" next to it.
export const DayCounter: React.FC<{
  keys: [number, number][];
  label?: string;
  startDateUTC?: [number, number, number];
  accent?: string;
}> = ({ keys, label = "NGÀY", startDateUTC, accent = "#FFD43B" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (!keys.length || t < keys[0][0]) return null;
  let day = keys[keys.length - 1][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, da] = keys[i],
      [b, db] = keys[i + 1];
    if (t <= b) {
      day = Math.round(interpolate(t, [a, b], [da, db], clamp));
      break;
    }
  }
  const o = interpolate(t, [keys[0][0], keys[0][0] + 0.35], [0, 1], clamp);
  let date = "";
  if (startDateUTC) {
    const [yy, mm, dd] = startDateUTC; // month is 1-based here
    const d = new Date(Date.UTC(yy, mm - 1, dd + day - 1));
    date = `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
  }
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        top: SAFE.top + 10,
        opacity: o,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 40,
        color: "#fff",
        background: "rgba(0,0,0,0.6)",
        border: `4px solid ${accent}`,
        borderRadius: 40,
        padding: "8px 26px",
      }}
    >
      {label} <span style={{ color: accent }}>{day}</span>
      {date && <span style={{ fontWeight: 600, fontSize: 32, color: "#dee2e6" }}> · {date}</span>}
    </div>
  );
};
