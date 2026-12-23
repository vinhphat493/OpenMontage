import React, { useId } from "react";
import { layerShift } from "../camera";
import type { Cam } from "../camera";
import { Shape, Stroke, oval } from "../ink";
import { usePalette } from "../light";

// Shared by all places. Everything is drawn 200 px past both sides so a sliding layer never shows its end.
export const LEFT = -200, WIDE = 1480, RIGHT = LEFT + WIDE;
export const FLOOR = 1215; // far edge of the ground; actors stand at 1300
export const LEAF = "#7fb069", LEAF_SH = "#669654", LEAF_INK = "#4c7340", LEAF_LIT = "#98c47d";
export const SHADOW = "#3b2a3a";

/** How a layer moves against the camera: depth 0 = sky, 1 = actors. */
export const slide = (cam: Cam, depth: number, drift = 0) => `translate(${n1(layerShift(depth, cam) + drift)} 0)`;

export const n1 = (v: number) => v.toFixed(1);
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const crown = (x: number, y: number, r: number) =>
  range(12).map((i) => {
    const a = (i / 11) * Math.PI * 2, q = r * (1 + 0.05 * Math.sin((i % 11) * 2.7));
    const p = `${n1(x + Math.cos(a) * q)} ${n1(y + Math.sin(a) * q * 1.05)}`;
    return i ? `A${n1(r * 0.3)} ${n1(r * 0.3)} 0 0 1 ${p}` : `M${p}`;
  }).join("") + "Z";

/** foot is where the trunk meets the ground. */
export const Tree: React.FC<{ x: number; y: number; r: number; sway: number; foot?: number }> = ({ x, y, r, sway, foot = FLOOR }) => (
  <>
    <Shape d={`M${x - 18} ${y + r * 0.8}L${x - 26} ${foot}h52L${x + 18} ${y + r * 0.8}Z`} fill="#8a6248" shade="#6f4c37" ink="#5a4031" w={3.5} />
    <g transform={`rotate(${sway} ${x} ${y + r})`}>
      <Shape d={crown(x, y, r)} fill={LEAF} shade={LEAF_SH} ink={LEAF_INK} w={3.5} dx={-r * 0.17} dy={-r * 0.12} />
      <path d={crown(x - r * 0.36, y - r * 0.42, r * 0.36) + crown(x + r * 0.28, y - r * 0.5, r * 0.2) + crown(x - r * 0.5, y + r * 0.22, r * 0.2)} fill={LEAF_LIT} />
      {range(26).map((i) => {
        // Sunflower spacing: even cover without a visible grid.
        const a = i * 2.4, q = r * 0.86 * Math.sqrt((i + 0.5) / 26);
        return <Stroke key={i} d={`M${n1(x + Math.cos(a) * q - 8)} ${n1(y + Math.sin(a) * q)}q8 -9 16 0`} w={3} color={i % 3 ? LEAF_SH : LEAF_INK} />;
      })}
    </g>
  </>
);

export const Bush: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <>
    <Shape d={crown(x, y, r)} fill="#6da05c" shade="#578549" ink={LEAF_INK} w={3} dx={-r * 0.16} dy={-r * 0.14} />
    <Stroke w={3} color="#578549" d={`M${x - r * 0.5} ${y - r * 0.3}q8 -9 16 0M${x} ${y - r * 0.55}q8 -9 16 0M${x - r * 0.1} ${y - r * 0.1}q8 -9 16 0`} />
  </>
);

export const Cloud: React.FC<{ x: number; y: number; k: number; fill: string }> = ({ x, y, k, fill }) => {
  const { cloudShade } = usePalette();
  const puff = "M4 0Q-26 -4 -14 -26Q-4 -46 30 -42Q48 -86 100 -70Q146 -98 176 -50Q228 -54 232 -20Q236 2 206 0Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={puff} fill={cloudShade} />
      <path d={puff} transform="translate(5 -9) scale(0.95 0.93)" fill={fill} />
    </g>
  );
};

export const Birds: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(${n1(420 + t * 24)} 250)`}>
    {[[0, 0, 1], [74, 34, 0.8], [128, -14, 0.7]].map(([x, y, k], i) => {
      const flap = 13 * Math.sin(t * 9 + i * 1.8);
      return <Stroke key={i} w={5 * k} color="#5b5560" d={`M${x - 26 * k} ${n1(y - flap * k)}Q${x - 10 * k} ${n1(y - 10 * k)} ${x} ${y}Q${x + 10 * k} ${n1(y - 10 * k)} ${x + 26 * k} ${n1(y - flap * k)}`} />;
    })}
  </g>
);

export const Flowers: React.FC<{ x: number; y: number; n: number; gap: number; colors: string[]; sway: number }> = ({ x, y, n, gap, colors, sway }) => (
  <g transform={`rotate(${n1(sway)} ${x + (n * gap) / 2} ${y})`}>
    {range(n).map((i) => <path key={i} d={`M${x + i * gap - 13} ${y + 8}q-6 -30 12 -34q20 4 14 34Z`} fill={i % 2 ? LEAF : LEAF_SH} />)}
    {range(n).map((i) => {
      const cx = x + i * gap, cy = y - 24 - (i % 3) * 7;
      return (
        <React.Fragment key={i}>
          <Shape d={range(5).map((p) => oval(cx + 7.5 * Math.cos(p * 1.257), cy + 7.5 * Math.sin(p * 1.257), 6)).join("")} fill={colors[i % colors.length]} w={2.5} ink="#8a4a4a" />
          <circle cx={cx} cy={cy} r={5.5} fill="#ffe08a" />
        </React.Fragment>
      );
    })}
  </g>
);

export const Sky: React.FC<{ cam: Cam; t: number }> = ({ cam, t }) => {
  const p = usePalette();
  const sky = `tv-sky${useId().replace(/:/g, "")}`;
  return (
    <>
      <defs>
        <linearGradient id={sky} x2="0" y2="0.62"><stop stopColor={p.sky[0]} /><stop offset="1" stopColor={p.sky[1]} /></linearGradient>
      </defs>
      <rect x={LEFT} width={WIDE} height={1920} fill={`url(#${sky})`} />
      {p.sun && (
        <g transform={slide(cam, 0)}>
          <circle cx={800} cy={540} r={190} fill={p.sun} opacity={0.3} /><circle cx={800} cy={540} r={120} fill={p.sun} />
        </g>
      )}
      <g transform={slide(cam, 0.15, t * 5)}>
        <Cloud x={130} y={190} k={1.4} fill={p.cloud} /><Cloud x={620} y={150} k={1.2} fill={p.cloud} />
        <Cloud x={740} y={360} k={1.7} fill={p.cloudFar} /><Cloud x={-160} y={470} k={1.6} fill={p.cloudFar} />
      </g>
    </>
  );
};

/** Puddles, and rings where drops land between y and y + h. Nothing on dry days. */
export const RainOnGround: React.FC<{ t: number; y: number; h: number; puddles: [number, number, number][] }> = ({ t, y: top, h, puddles }) =>
  !usePalette().rain ? null : (
    <>
      {puddles.map(([x, y, r]) => (
        <React.Fragment key={x}>
          <path d={oval(x, y, r, r * 0.17)} fill="#b9c9e6" opacity={0.6} />
          <path d={oval(x - r * 0.2, y - 3, r * 0.5, r * 0.05)} fill="#eef4ff" opacity={0.6} />
        </React.Fragment>
      ))}
      {range(26).map((i) => {
        // Every drop lands somewhere new each time its ring has faded.
        const beat = t * 2.4 + i * 0.37, u = beat % 1, lap = Math.floor(beat);
        const x = LEFT + ((i * 197 + lap * 331) % WIDE), y = top + ((i * 61 + lap * 97) % h);
        return <ellipse key={i} cx={x} cy={y} rx={n1(4 + 22 * u)} ry={n1(1.5 + 6 * u)} fill="none" stroke="#e6eeff" strokeWidth={2.5} opacity={n1(0.8 * (1 - u))} />;
      })}
    </>
  );
