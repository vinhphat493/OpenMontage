import React from "react";
import { INK, shade } from "../style";

const LAYERS: [number, string][] = [[0, "#6b4f38"], [170, "#7d5d40"], [430, "#8a6f52"], [760, "#746455"], [1150, "#5e5650"], [1700, "#4b4644"], [2300, "#3d3a3a"]];
/** Ground cut open. top = screen y of the surface. */
export const Soil: React.FC<{ top: number; depth?: number }> = ({ top, depth = 3400 }) => (
  <g>
    {LAYERS.map(([d, c], i) => (
      <g key={d}>
        <path d={`M -20 ${top + d} ${Array.from({ length: 6 }, (_, k) => `Q ${-20 + k * 190 + 95} ${top + d + (i ? (k % 2 ? 26 : -26) : 0)} ${-20 + (k + 1) * 190} ${top + d}`).join(" ")} V ${top + depth} H -20 Z`} fill={c} stroke={INK} strokeWidth={i ? 4 : 8} />
        {Array.from({ length: 9 }, (_, k) => <ellipse key={k} cx={((k * 263 + i * 97) % 1060) + 10} cy={top + d + 60 + ((k * 71) % 190)} rx={10 + (k % 3) * 9} ry={7 + (k % 3) * 6} fill={shade(c, k % 2 ? 1.22 : 0.8)} />)}
      </g>
    ))}
  </g>
);
/** Broken bomb pieces. */
export const Piece: React.FC<{ x: number; y: number; s?: number; r?: number; kind: 0 | 1 | 2 }> = ({ x, y, s = 1, r = 0, kind }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
    {kind === 0 && <path d="M -56 -70 L -20 -56 L 6 -78 L 56 -60 L 56 60 C 56 130 -56 130 -56 60 Z" fill="#8d949c" />}
    {kind === 1 && <path d="M -50 -60 L 50 -60 L 60 40 L 24 24 L -8 52 L -44 30 Z" fill="#a4abb3" />}
    {kind === 2 && <path d="M -36 -60 L 36 -60 L 70 40 L 20 28 L -70 40 Z" fill="#6f7680" />}
  </g>
);
