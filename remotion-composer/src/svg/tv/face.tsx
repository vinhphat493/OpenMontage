import React from "react";
import { INK, Stroke, oval } from "./ink";
import type { Pt } from "./skeleton";
import type { Mouth as Lips } from "./talk";

export const MOODS = ["normal", "happy", "worried", "surprised", "sad", "angry", "scared"] as const;
export type Mood = (typeof MOODS)[number];
/** Slant of the upper lid and the eyebrow: positive lifts the end near the nose. */
const DROOP: Partial<Record<Mood, number>> = { worried: 6, sad: 9, angry: -11 };
/** look: -1..1 on both axes. Leave mouth out for someone who is not speaking: they show the mouth of their mood. */
export type FaceState = { mood: Mood; look?: Pt; mouth?: Lips; blink?: boolean };
/** inner points from the eye toward the nose. */
export type EyeSpot = Pt & { inner: 1 | -1 };

export const Eyes: React.FC<{ at: EyeSpot[]; rx: number; ry: number; face: FaceState }> = ({ at, rx, ry, face }) => (
  <>
    {at.map(({ x, y, inner }) => {
      if (face.mood === "happy" || face.blink) {
        const up = face.mood === "happy" ? -ry * 1.1 : ry * 0.5;
        return <Stroke key={x} w={7} d={`M${x - rx} ${y + ry * 0.2}Q${x} ${y + ry * 0.2 + up} ${x + rx} ${y + ry * 0.2}`} />;
      }
      const startled = face.mood === "surprised" || face.mood === "scared";
      const wide = startled ? 1.18 : 1;
      const pupil = face.mood === "scared" ? 0.28 : startled ? 0.4 : 0.56;
      const px = x + inner * 2 + (face.look?.x ?? 0) * rx * 0.36, py = y + 2 + (face.look?.y ?? 0) * ry * 0.34;
      const h = ry * wide;
      const droop = inner * (DROOP[face.mood] ?? 0);
      return (
        <g key={x}>
          <path d={oval(x, y, rx * wide, h)} fill="#fff" stroke={INK} strokeWidth={4.5} />
          <circle cx={px} cy={py} r={rx * pupil} fill={INK} />
          <circle cx={px + 3} cy={py - 4} r={rx * 0.2} fill="#fff" />
          {face.mood === "sad" && inner > 0 && <path d={`M${x - rx * 0.6} ${y + h + 4}q-11 17 0 22q11 -5 0 -22Z`} fill="#9fdcf2" stroke={INK} strokeWidth={3} />}
          {!startled && <Stroke w={7} d={`M${x - rx * wide - 2} ${y - h * 0.56 + droop}Q${x} ${y - h * 1.36} ${x + rx * wide + 2} ${y - h * 0.56 - droop}`} />}
        </g>
      );
    })}
  </>
);

const BROW: Record<Mood, { lift: number; inner: number }> = {
  normal: { lift: 0, inner: 0 },
  happy: { lift: -5, inner: 0 },
  worried: { lift: -4, inner: -11 },
  surprised: { lift: -20, inner: 0 },
  sad: { lift: 2, inner: -14 },
  angry: { lift: 9, inner: 13 },
  scared: { lift: -17, inner: -13 },
};

export const Brows: React.FC<{ at: EyeSpot[]; half: number; w: number; color?: string; mood: Mood }> = ({ at, half, w, color, mood }) => (
  <>
    {at.map(({ x, y, inner }) => {
      const { lift, inner: up } = BROW[mood];
      const d = `M${x - inner * half} ${y + lift - up}Q${x} ${y + lift - 13} ${x + inner * half} ${y + lift + up}`;
      return (
        <React.Fragment key={x}>
          {color && <Stroke w={w + 6} d={d} />}
          <Stroke w={w} color={color} d={d} />
        </React.Fragment>
      );
    })}
  </>
);

export const Cheeks: React.FC<{ at: Pt[] }> = ({ at }) => (
  <>{at.map(({ x, y }) => <ellipse key={x} cx={x} cy={y} rx={22} ry={13} fill="#ef9079" opacity={0.55} />)}</>
);

const DARK = "#8c2f2b";
const open = (d: string) => <path d={d} fill={DARK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;

/** Drawn around (0,0). A speaker's lips are really shut in pauses, so a happy grin cannot hang open there. */
export const Mouth: React.FC<{ x: number; y: number; k?: number; face: FaceState }> = ({ x, y, k = 1, face }) => {
  const shut = face.mood === "normal" || face.mood === "happy" || face.mood === "surprised" ? "normal" : "worried";
  const lips = face.mouth === "closed" ? shut : face.mouth ?? face.mood;
  return (
    <g transform={`translate(${x} ${y}) scale(${k} 1)`}>
      {lips === "normal" && <Stroke d="M-18 4Q0 15 18 4" />}
      {lips === "worried" && <Stroke d="M-18 12Q0 0 18 12" />}
      {lips === "sad" && <Stroke d="M-22 18Q0 -6 22 18M-7 25q7 -4 14 0" />}
      {lips === "angry" && (
        <>
          <path d="M-24 3Q0 -5 24 3L21 20Q0 13 -21 20Z" fill="#fffaf0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <Stroke w={3} d="M-22 11Q0 4 22 11M-8 1V15M8 1V15" />
        </>
      )}
      {lips === "scared" && <Stroke d="M-26 10q6.5 -11 13 0t13 0t13 0t13 0" />}
      {lips === "surprised" && open(oval(0, 9, 13, 16))}
      {lips === "small" && open(oval(0, 7, 17, 7))}
      {lips === "round" && open(oval(0, 9, 15, 18))}
      {lips === "wide" && open("M-25 1Q0 -9 25 1Q21 27 0 29Q-21 27 -25 1Z")}
      {lips === "happy" && (
        <>
          {open("M-30 -6Q0 4 30 -6Q23 30 0 32Q-23 30 -30 -6Z")}
          <path d="M-13 25Q0 13 14 24Q0 34 -13 25Z" fill="#e8807a" />
        </>
      )}
    </g>
  );
};
