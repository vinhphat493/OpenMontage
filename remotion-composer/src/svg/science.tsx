import React from "react";
import { interpolate, random, spring } from "remotion";
import { THEME as C } from "./theme";
import { W, H, clamp, txt, useSec, fadeIn, FONT } from "./core";

// Science/explainer building blocks. Every number you pass in must come from the sourced script.

// ---------- Background: night sky with twinkling stars (seeded, deterministic) ----------
export const SpaceBg: React.FC<{ stars?: number }> = ({ stars = 90 }) => {
  const { frame } = useSec();
  const pts = new Array(stars).fill(0).map((_, i) => ({
    x: random(`x${i}`) * W,
    y: random(`y${i}`) * H,
    r: 1 + random(`r${i}`) * 2.5,
    p: random(`p${i}`) * 6.28,
  }));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <radialGradient id="space-bg" cx="50%" cy="42%" r="75%">
          <stop offset="0%" stopColor="#1b2a5e" />
          <stop offset="60%" stopColor="#0d1433" />
          <stop offset="100%" stopColor="#05070f" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#space-bg)" />
      {pts.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#fff"
          opacity={0.35 + 0.35 * Math.sin(frame / 18 + s.p)}
        />
      ))}
    </svg>
  );
};

// ---------- Planet: centre (cx,cy), radius 270 * scale. `spin` = horizontal land offset in px ----------
const PERIOD = 570;
const LandShapes: React.FC<{ dx: number; fill: string }> = ({ dx, fill }) => (
  <g transform={`translate(${dx} 0)`} fill={fill}>
    <path d="M-230 -140 q85 -70 170 0 q30 85 -55 130 q-85 15 -115 -130z" />
    <path d="M30 60 q100 -30 140 55 q-30 100 -130 55 q-40 -55 -10 -110z" />
    <path d="M140 -200 q70 -30 100 40 q-40 55 -100 -40z" />
    <path d="M-120 120 q60 -40 110 10 q10 60 -50 80 q-60 -10 -60 -90z" />
    <path d="M-290 40 q40 -20 70 20 q-10 50 -60 30z" />
  </g>
);
// Position of a spinning surface: speed v px/s, linear slow-down to 0 between stopA and stopB (s)
export const spinPos = (t: number, v: number, stopA = Infinity, stopB = Infinity) => {
  if (t <= stopA) return -v * t;
  const tt = Math.min(t, stopB);
  const d = tt - stopA,
    len = stopB - stopA;
  return -(v * stopA + v * d - (v * d * d) / (2 * len));
};
export const Planet: React.FC<{
  id: string;
  cx: number;
  cy: number;
  scale?: number;
  spin: number;
  ocean?: string;
  land?: string;
  equator?: boolean;
  children?: React.ReactNode;
}> = ({ id, cx, cy, scale = 1, spin, ocean = C.ocean, land = C.land, equator, children }) => {
  const off = ((spin % PERIOD) + PERIOD) % PERIOD;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <defs>
        {/* ids must be unique per instance: clipPath/gradient ids are global in the document */}
        <clipPath id={`clip-${id}`}>
          <circle r={270} />
        </clipPath>
        <radialGradient id={`shade-${id}`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.25} />
          <stop offset="55%" stopColor="#fff" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.45} />
        </radialGradient>
      </defs>
      <circle r={292} fill="none" stroke={C.blue} strokeOpacity={0.35} strokeWidth={14} />
      <circle r={270} fill={ocean} />
      <g clipPath={`url(#clip-${id})`}>
        <LandShapes dx={off - PERIOD} fill={land} />
        <LandShapes dx={off} fill={land} />
        {children}
      </g>
      <circle r={270} fill={`url(#shade-${id})`} />
      {equator && (
        <line x1={-270} y1={0} x2={270} y2={0} stroke={C.yellow} strokeWidth={6} strokeDasharray="18 18" />
      )}
    </g>
  );
};

// ---------- Title that springs in ----------
export const WhatIfTitle: React.FC<{
  lines: string[];
  y: number;
  size?: number;
  color?: string;
  delay?: number;
}> = ({ lines, y, size = 88, color = C.white, delay = 0 }) => {
  const { frame, fps } = useSec();
  const s = spring({ frame: frame - delay * fps, fps, config: { damping: 9 } });
  const gap = size * 1.2;
  return (
    <g transform={`translate(540 ${y}) scale(${s}) translate(-540 ${-y})`}>
      {lines.map((l, i) => (
        <text key={i} x={540} y={y + i * gap} textAnchor="middle" {...txt(size, color, 800)}>
          {l}
        </text>
      ))}
    </g>
  );
};

// ---------- Number counting up to a sourced value, Vietnamese formatting (1.670 / 1,7) ----------
export const CountUp: React.FC<{
  to: number;
  start: number;
  x: number;
  y: number;
  prefix?: string;
  unit?: string;
  decimals?: number;
  size?: number;
  color?: string;
  dur?: number;
}> = ({ to, start, x, y, prefix = "", unit = "", decimals = 0, size = 120, color = C.yellow, dur = 1.5 }) => {
  const { t } = useSec();
  const v = interpolate(t, [start, start + dur], [0, to], {
    ...clamp,
    easing: (k) => 1 - Math.pow(1 - k, 3),
  });
  const s = v.toLocaleString("vi-VN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <text x={x} y={y} textAnchor="middle" opacity={fadeIn(t, start, start + 0.2)} {...txt(size, color, 800)}>
      {prefix}
      {s}
      {unit}
    </text>
  );
};

// ---------- Leader line that draws itself, then the label appears ----------
export const Callout: React.FC<{
  from: [number, number];
  to: [number, number];
  label: string;
  start: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  labelDy?: number;
}> = ({ from, to, label, start, color = C.blue, anchor = "middle", labelDy = -18 }) => {
  const { t } = useSec();
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const draw = interpolate(t, [start, start + 0.5], [len, 0], clamp);
  return (
    <g opacity={fadeIn(t, start, start + 0.05)}>
      <circle cx={from[0]} cy={from[1]} r={12} fill={color} stroke="#000" strokeWidth={3} />
      <path
        d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`}
        stroke={color}
        strokeWidth={7}
        fill="none"
        strokeDasharray={len}
        strokeDashoffset={draw}
        strokeLinecap="round"
      />
      <text
        x={to[0]}
        y={to[1] + labelDy}
        textAnchor={anchor}
        opacity={fadeIn(t, start + 0.5, start + 0.8)}
        {...txt(52)}
      >
        {label}
      </text>
    </g>
  );
};

// ---------- Dashed path whose dashes travel (wind, blood, current, energy) ----------
export const FlowArrow: React.FC<{
  d: string;
  color?: string;
  width?: number;
  speed?: number;
  opacity?: number;
}> = ({ d, color = C.red, width = 10, speed = 6, opacity = 1 }) => {
  const { frame } = useSec();
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeDasharray="34 24"
      strokeDashoffset={-frame * speed}
      opacity={opacity}
    />
  );
};

// ---------- Bar whose length is value/max of maxLen (true proportions!) ----------
export const ScaleBar: React.FC<{
  x: number;
  y: number;
  max: number;
  value: number;
  maxLen: number;
  color: string;
  label: string;
  start: number;
}> = ({ x, y, max, value, maxLen, color, label, start }) => {
  const { t } = useSec();
  const len = interpolate(t, [start, start + 0.8], [0, (value / max) * maxLen], {
    ...clamp,
    easing: (k) => 1 - Math.pow(1 - k, 2),
  });
  return (
    <g opacity={fadeIn(t, start, start + 0.2)}>
      <text x={x} y={y - 14} {...txt(44)}>
        {label}
      </text>
      <rect x={x} y={y} width={len} height={44} rx={10} fill={color} stroke="#000" strokeWidth={3} />
    </g>
  );
};

// ---------- Hand-drawn ellipse around something ----------
export const Highlight: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  start: number;
  color?: string;
}> = ({ cx, cy, rx, ry, start, color = C.green }) => {
  const { t } = useSec();
  const len = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
  const draw = interpolate(t, [start, start + 0.7], [len, 0], clamp);
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="none"
      stroke={color}
      strokeWidth={9}
      strokeDasharray={len}
      strokeDashoffset={draw}
      strokeLinecap="round"
    />
  );
};

// ---------- Rounded label (e.g. "GIẢ ĐỊNH", "MINH HOẠ", call to action) ----------
export const Pill: React.FC<{
  x: number;
  y: number;
  w: number;
  label: string;
  color: string;
  opacity?: number;
  size?: number;
}> = ({ x, y, w, label, color, opacity = 1, size = 48 }) => (
  <g opacity={opacity}>
    <rect
      x={x - w / 2}
      y={y - size * 1.05}
      width={w}
      height={size * 1.55}
      rx={size * 0.78}
      fill={color}
      stroke="#000"
      strokeWidth={4}
    />
    <text x={x} y={y} textAnchor="middle" fontSize={size} fill="#fff" fontFamily={FONT} fontWeight={800}>
      {label}
    </text>
  </g>
);

// ---------- Body circling a centre. periodSec is animation time, not real time (say "minh hoạ") ----------
export const Orbit: React.FC<{
  cx: number;
  cy: number;
  r: number;
  periodSec: number;
  body?: number;
  color?: string;
  phase?: number;
}> = ({ cx, cy, r, periodSec, body = 24, color = C.blue, phase = 0 }) => {
  const { t } = useSec();
  const angle = phase + (t / periodSec) * 360;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#ffffff55" strokeWidth={3} strokeDasharray="12 12" />
      <g transform={`rotate(${angle} ${cx} ${cy})`}>
        <circle cx={cx + r} cy={cy} r={body} fill={color} stroke="#000" strokeWidth={3} />
      </g>
    </g>
  );
};

// ---------- Horizontal timeline with milestones appearing one by one ----------
export const TimelineBar: React.FC<{
  x0: number;
  x1: number;
  y: number;
  marks: { at: number; label: string; sub?: string }[];
  color?: string;
}> = ({ x0, x1, y, marks, color = C.yellow }) => {
  const { t } = useSec();
  const first = marks.length ? marks[0].at : 0;
  const grow = interpolate(t, [first - 0.4, first], [0, 1], clamp);
  return (
    <g>
      <line
        x1={x0}
        y1={y}
        x2={x0 + (x1 - x0) * grow}
        y2={y}
        stroke="#fff"
        strokeWidth={8}
        strokeLinecap="round"
      />
      {marks.map((m, i) => {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / marks.length;
        const o = fadeIn(t, m.at, m.at + 0.25);
        return (
          <g key={i} opacity={o}>
            <circle cx={x} cy={y} r={18} fill={color} stroke="#000" strokeWidth={4} />
            <text x={x} y={y - 36} textAnchor="middle" {...txt(44, "#fff", 800)}>
              {m.label}
            </text>
            {m.sub && (
              <text x={x} y={y + 66} textAnchor="middle" {...txt(34, "#dee2e6", 600)}>
                {m.sub}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};
