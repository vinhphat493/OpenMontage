import React from "react";
import { interpolate, random } from "remotion";
import { clamp, FONT, pop } from "./core";

type P = { x: number; y: number };

// Comic impact word ("BỐP!", "VÚT!") that pops in and fades.
export const ImpactWord: React.FC<{
  t: number;
  at: number;
  x: number;
  y: number;
  text: string;
  size?: number;
  fill?: string;
  rot?: number;
  hold?: number;
}> = ({ t, at, x, y, text, size = 110, fill = "#FFE066", rot = -8, hold = 0.6 }) => {
  if (t < at || t > at + hold + 0.2) return null;
  const s = pop(t, at);
  const o = interpolate(t, [at + hold, at + hold + 0.2], [1, 0], clamp);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <text
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily={FONT}
        fontWeight={800}
        fontSize={size}
        fill={fill}
        stroke="#2B1B17"
        strokeWidth={14}
        paintOrder="stroke"
        strokeLinejoin="round"
      >
        {text}
      </text>
    </g>
  );
};

// Star burst at an impact point.
export const Burst: React.FC<{
  t: number;
  at: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
}> = ({ t, at, x, y, size = 1, color = "#FFE066" }) => {
  const k = interpolate(t, [at, at + 0.25], [0, 1], clamp);
  if (t < at || k >= 1) return null;
  const n = 10,
    r1 = 30 * size * (0.6 + k),
    r2 = 90 * size * (0.6 + k);
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 ? r1 : r2;
    d += `${i ? "L" : "M"} ${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)} `;
  }
  return (
    <path d={d + "Z"} fill={color} stroke="#2B1B17" strokeWidth={6} opacity={1 - k} strokeLinejoin="round" />
  );
};

// Dust puffs at feet when landing / skidding. Seeded so every render is identical.
export const Dust: React.FC<{
  t: number;
  at: number;
  x: number;
  y: number;
  spread?: number;
  seed?: string;
}> = ({ t, at, x, y, spread = 1, seed = "d" }) => {
  const k = interpolate(t, [at, at + 0.6], [0, 1], clamp);
  if (t < at || k >= 1) return null;
  return (
    <g opacity={1 - k}>
      {new Array(6).fill(0).map((_, i) => {
        const dir = i % 2 ? 1 : -1;
        const dx = dir * (20 + random(`${seed}${i}`) * 70) * spread * k;
        const r = (14 + random(`${seed}r${i}`) * 16) * (0.6 + k);
        return (
          <circle
            key={i}
            cx={x + dx}
            cy={y - 10 - k * 30 * random(`${seed}y${i}`)}
            r={r}
            fill="#E9DCC9"
            stroke="#2B1B17"
            strokeWidth={3}
          />
        );
      })}
    </g>
  );
};

// Motion smear for fast fists/feet/hands: pass the point at t, t-1f, t-2f, t-3f (e.g. from handAt()).
// Draws nothing while the point moves slower than `minSpeed` px/frame.
export const Smear: React.FC<{ pts: P[]; r: number; color: string; minSpeed?: number }> = ({
  pts,
  r,
  color,
  minSpeed = 14,
}) => {
  if (pts.length < 2) return null;
  const speed = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  if (speed < minSpeed) return null;
  const op = Math.min(1, (speed - minSpeed) / 25) * 0.85;
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  return (
    <g opacity={op} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={color} strokeWidth={r * 2} opacity={0.45} />
      <path d={d} stroke="#fff" strokeWidth={r * 0.8} opacity={0.8} />
    </g>
  );
};
// Helper: sample a position function at the last n frames.
export const trail = (at: (t: number) => P, t: number, fps: number, n = 4) =>
  new Array(n).fill(0).map((_, i) => at(Math.max(0, t - i / fps)));
