import React from "react";
import { INK, OW, PAL, shade } from "../style";

const rad = (d: number) => (d * Math.PI) / 180;
const Limb: React.FC<{ d: string; w: number; c: string }> = ({ d, w, c }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={w + OW * 2} />
    <path d={d} stroke={c} strokeWidth={w} />
  </g>
);

/** Scuba diver in side view, facing right, legs kicking. Origin = chest. hand = where the front hand reaches. */
export const Swimmer: React.FC<{
  x: number; y: number; s?: number; rot?: number; flip?: boolean; t: number; kick?: number;
  suit?: string; accent?: string; skin?: string; hand?: [number, number]; torch?: boolean;
}> = ({ x, y, s = 1, rot = 0, flip, t, kick = 1, suit = "#2a2e35", accent = "#f2c230", skin = PAL.skin[2], hand = [165, 40], torch }) => {
  const st = { stroke: INK, strokeWidth: OW, strokeLinejoin: "round" as const };
  const leg = (phase: number) => {
    const a = Math.sin(t * 4.2 + phase) * 16 * kick, b = Math.sin(t * 4.2 + phase - 0.9) * 26 * kick;
    const knee = [-96 - 82 * Math.cos(rad(a)), 8 + 82 * Math.sin(rad(a))];
    const foot = [knee[0] - 78 * Math.cos(rad(b)), knee[1] + 78 * Math.sin(rad(b))];
    return (
      <g>
        <g transform={`translate(${foot[0]} ${foot[1]}) rotate(${-b * 1.3})`}>
          <path d="M 10 -14 L -92 -30 Q -108 0 -92 26 L 10 14 Z" fill={accent} {...st} />
          <path d="M -8 0 L -84 -2" stroke={shade(accent, 0.75)} strokeWidth={5} strokeLinecap="round" />
        </g>
        <Limb d={`M -92 8 L ${knee[0]} ${knee[1]} L ${foot[0]} ${foot[1]}`} w={38} c={suit} />
      </g>
    );
  };
  const el = [Math.max(60, hand[0] * 0.5), hand[1] * 0.5 + 34];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      {leg(Math.PI)}
      <rect x={-86} y={-78} width={126} height={44} rx={20} fill="#c9ccd0" {...st} />
      <rect x={34} y={-66} width={18} height={20} rx={4} fill="#7a8592" {...st} />
      {leg(0)}
      <Limb d="M -88 4 L 30 -4" w={74} c={suit} />
      <path d="M -52 -36 L -34 38 M 4 -40 L 14 34" stroke={accent} strokeWidth={13} strokeLinecap="round" />
      <path d="M 44 -56 C 86 -84 150 -58 142 4" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
      <circle cx={92} cy={-20} r={50} fill={suit} {...st} />
      <path d="M 92 -62 Q 142 -58 140 -16 Q 138 22 100 26 Q 88 -20 92 -62 Z" fill={skin} {...st} />
      <path d="M 98 -46 L 144 -44 L 142 -8 L 98 -8 Z" fill="#a9dcec" {...st} />
      <circle cx={126} cy={-26} r={7} fill={INK} />
      <path d="M 104 -40 L 116 -40" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <path d="M 96 -28 L 46 -34" stroke={INK} strokeWidth={9} />
      <rect x={118} y={2} width={34} height={24} rx={8} fill="#5a636e" {...st} />
      <Limb d={`M 26 14 L ${el[0]} ${el[1]} L ${hand[0]} ${hand[1]}`} w={32} c={suit} />
      {torch && <rect x={hand[0] - 14} y={hand[1] - 15} width={76} height={28} rx={8} fill="#e7b232" {...st} />}
      <circle cx={hand[0]} cy={hand[1]} r={21} fill={shade(suit, 1.18)} {...st} />
    </g>
  );
};
