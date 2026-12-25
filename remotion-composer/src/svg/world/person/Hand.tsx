import React from "react";
import { INK, shade } from "../style";

/** Close-up hand seen from the back, pointing right. Origin = wrist. curl 0 = reaching, 1 = gripping. */
export const Hand: React.FC<{ x: number; y: number; s?: number; rot?: number; flip?: boolean; c: string; sleeve?: string; curl: number; glove?: boolean }> =
  ({ x, y, s = 1, rot = 0, flip, c, sleeve, curl, glove }) => {
    const O = 7, dk = shade(c, 0.78);
    const fingers = [[-42, 84, -9], [-14, 100, -3], [14, 96, 3], [40, 76, 10]].map(([fy, len, fan]) => {
      const a = ((fan * (1 - curl) + 26 * curl) * Math.PI) / 180, b = a + (12 + 92 * curl) * (Math.PI / 180);
      const l1 = len * 0.52, l2 = len * (0.5 - 0.1 * curl);
      const k = [112 + Math.cos(a) * l1, fy + Math.sin(a) * l1];
      return { d: `M 100 ${fy} L ${k[0]} ${k[1]} L ${k[0] + Math.cos(b) * l2} ${k[1] + Math.sin(b) * l2}`, k, tip: [k[0] + Math.cos(b) * l2, k[1] + Math.sin(b) * l2, (b * 180) / Math.PI] };
    });
    const th = (-58 + 66 * curl) * (Math.PI / 180);
    const thumb = `M 34 -44 L ${34 + Math.cos(th) * 52} ${-50 + Math.sin(th) * 52} L ${34 + Math.cos(th + 0.5) * 96} ${-50 + Math.sin(th + 0.5) * 92}`;
    const line = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
        <path d="M -760 0 L 10 0" {...line} stroke={INK} strokeWidth={92 + O * 2} />
        <path d="M -760 0 L 10 0" {...line} stroke={sleeve ?? c} strokeWidth={92} />
        <path d="M -760 26 L 4 26" {...line} stroke={shade(sleeve ?? c, 0.82)} strokeWidth={30} />
        {fingers.map((f, i) => (
          <g key={i}>
            <path d={f.d} {...line} stroke={INK} strokeWidth={33 + O * 2} />
            <path d={f.d} {...line} stroke={c} strokeWidth={33} />
            {!glove && <ellipse cx={f.tip[0]} cy={f.tip[1]} rx={10} ry={8} transform={`rotate(${f.tip[2]} ${f.tip[0]} ${f.tip[1]})`} fill={shade(c, 1.45)} />}
          </g>
        ))}
        <path d="M -6 -48 Q 60 -72 112 -60 Q 128 0 112 58 Q 56 68 -6 46 Z" fill={c} stroke={INK} strokeWidth={O} strokeLinejoin="round" />
        <path d="M 2 34 Q 58 56 108 46" {...line} stroke={dk} strokeWidth={12} opacity={0.7} />
        {fingers.map((f, i) => <path key={i} d={`M ${96} ${-40 + i * 27} q 12 6 0 14`} {...line} stroke={dk} strokeWidth={5} />)}
        <path d={thumb} {...line} stroke={INK} strokeWidth={36 + O * 2} />
        <path d={thumb} {...line} stroke={c} strokeWidth={36} />
        {glove && <path d="M -10 -52 L -10 50" {...line} stroke="#f2c230" strokeWidth={22} />}
      </g>
    );
  };
