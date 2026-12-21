import React from "react";
import { interpolate, spring } from "remotion";
import { FONT, clamp } from "./core";

// Cooking overlay pieces for 9:16 food reels. Techniques follow the svg-cooking-animation skill
// (.claude/skills/svg-cooking-animation): write-on strokes, pop-in stickers, rising steam.
// Every value is computed from the frame passed in, never from CSS/SMIL clocks.

export const COOKING = {
  accent: "#FBBF24",
  accentDark: "#B45309",
  ink: "#1C1917",
  card: "rgba(15, 23, 42, 0.78)",
  text: "#FFFFFF",
  soft: "#F1F5F9",
  steam: "#E2E8F0",
};

/** 0..1 progress of `frame` inside [from, to] frames, clamped. */
export const progress = (frame: number, from: number, to: number) =>
  to <= from ? (frame >= to ? 1 : 0) : interpolate(frame, [from, to], [0, 1], clamp);

/**
 * Dish name written stroke by stroke, then filled (SVG text, centred on x).
 * The dash length is generous on purpose: a text outline has no getTotalLength(), so we
 * over-estimate it per character and run the offset down to 0.
 */
export const WriteOnTitle: React.FC<{
  frame: number;
  text: string;
  x: number;
  y: number;
  size?: number;
  color?: string;
  writeFrames?: number;
  fillFrames?: number;
}> = ({ frame, text, x, y, size = 96, color = COOKING.accent, writeFrames = 36, fillFrames = 9 }) => {
  const dash = Math.max(400, text.length * size * 2.2);
  const write = progress(frame, 0, writeFrames);
  const fill = progress(frame, writeFrames, writeFrames + fillFrames);
  const underline = progress(frame, writeFrames, writeFrames + fillFrames * 2);
  const halfWidth = Math.min(420, text.length * size * 0.29);
  const underlineLength = halfWidth * 2.2;
  return (
    <g>
      <text
        x={x}
        y={y}
        textAnchor="middle"
        fontFamily={FONT}
        fontWeight={800}
        fontSize={size}
        fill={color}
        fillOpacity={fill}
        stroke={color}
        strokeWidth={3}
        strokeDasharray={dash}
        strokeDashoffset={dash * (1 - write)}
        strokeLinejoin="round"
      >
        {text}
      </text>
      {/* Hand-drawn swoosh under the title */}
      <path
        d={`M ${x - halfWidth} ${y + size * 0.32} Q ${x} ${y + size * 0.52} ${x + halfWidth} ${y + size * 0.26}`}
        fill="none"
        stroke={color}
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={underlineLength}
        strokeDashoffset={underlineLength * (1 - underline)}
      />
    </g>
  );
};

/**
 * Three wavy steam lines rising from (x, y), looping every `periodFrames`, phases offset by a
 * third of the period. Place it just above the pan or bowl in the footage.
 */
export const Steam: React.FC<{
  frame: number;
  x: number;
  y: number;
  scale?: number;
  periodFrames?: number;
  color?: string;
}> = ({ frame, x, y, scale = 1, periodFrames = 90, color = COOKING.steam }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {[-40, 0, 40].map((dx, i) => {
      const k = ((frame + (i * periodFrames) / 3) % periodFrames) / periodFrames;
      const rise = -110 * k;
      const opacity = interpolate(k, [0, 0.25, 1], [0, 0.75, 0], clamp);
      return (
        <path
          key={dx}
          d={`M ${dx} ${rise} q -18 -26 0 -52 q 18 -26 0 -52`}
          fill="none"
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
          opacity={opacity}
        />
      );
    })}
  </g>
);

/** Step pill ("BƯỚC 2" / "STEP 2"): outline is drawn first, then it fills and pops. */
export const StepBadge: React.FC<{ frame: number; fps: number; label: string }> = ({ frame, fps, label }) => {
  const width = 40 + label.length * 19;
  const height = 52;
  const perimeter = 2 * (width + height);
  const draw = progress(frame, 0, 8);
  const fill = progress(frame, 6, 12);
  const s = spring({ frame, fps, config: { damping: 11 } });
  return (
    <svg
      width={width + 8}
      height={height + 8}
      viewBox={`-4 -4 ${width + 8} ${height + 8}`}
      style={{ overflow: "visible" }}
    >
      <g
        transform={`translate(${width / 2} ${height / 2}) scale(${0.85 + 0.15 * s}) translate(${-width / 2} ${-height / 2})`}
      >
        <rect
          width={width}
          height={height}
          rx={height / 2}
          fill={COOKING.accent}
          fillOpacity={0.2 + 0.8 * fill}
          stroke={COOKING.accent}
          strokeWidth={4}
          strokeDasharray={perimeter}
          strokeDashoffset={perimeter * (1 - draw)}
        />
        <text
          x={width / 2}
          y={height / 2 + 1}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily={FONT}
          fontWeight={800}
          fontSize={26}
          letterSpacing={1.5}
          fill={fill > 0.5 ? COOKING.ink : COOKING.accent}
        >
          {label}
        </text>
      </g>
    </svg>
  );
};

/** Round tick that draws its circle, then its check mark. `frame` is relative to when it starts. */
export const DrawnCheck: React.FC<{ frame: number; size?: number; color?: string }> = ({
  frame,
  size = 40,
  color = COOKING.accent,
}) => {
  const circle = progress(frame, 0, 7);
  const tick = progress(frame, 5, 11);
  const r = 16;
  const circumference = 2 * Math.PI * r;
  const tickLength = 30;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
      <circle
        cx={20}
        cy={20}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - circle)}
        transform="rotate(-90 20 20)"
      />
      <path
        d="M 12 21 L 18 27 L 29 14"
        fill="none"
        stroke={color}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={tickLength}
        strokeDashoffset={tickLength * (1 - tick)}
      />
    </svg>
  );
};

/** Hand-drawn underline as a standalone SVG strip (for HTML text blocks). */
export const DrawnUnderline: React.FC<{ frame: number; width: number; color?: string }> = ({
  frame,
  width,
  color = COOKING.accent,
}) => {
  const k = progress(frame, 0, 10);
  const length = width * 1.05;
  return (
    <svg width={width} height={18} viewBox={`0 0 ${width} 18`} style={{ display: "block" }}>
      <path
        d={`M 4 12 Q ${width * 0.5} 3 ${width - 4} 9`}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - k)}
      />
    </svg>
  );
};
