import React, { useId } from "react";
import type { Pt } from "./skeleton";

export const INK = "#2b2320";

/** Flat fill, one shade tone on the lower right, thin outline. */
export const Shape: React.FC<{
  d: string; fill: string; shade?: string; w?: number; dx?: number; dy?: number; ink?: string;
  /** Outline to draw instead of d, for shapes that melt into a neighbour. */
  edge?: string;
}> = ({ d, fill, shade, w = 5, dx = -16, dy = -9, ink = INK, edge }) => {
  const id = `tv${useId().replace(/:/g, "")}`;
  return (
    <>
      <path d={d} fill={shade ?? fill} />
      {shade && (
        <>
          <clipPath id={id}><path d={d} /></clipPath>
          <g clipPath={`url(#${id})`}><path d={d} fill={fill} transform={`translate(${dx} ${dy})`} /></g>
        </>
      )}
      <path d={edge ?? d} fill="none" stroke={ink} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
    </>
  );
};

export const Stroke: React.FC<{ d: string; w?: number; color?: string }> = ({ d, w = 5, color = INK }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

export const oval = (x: number, y: number, rx: number, ry = rx) =>
  `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

const STEPS = 14;
const n1 = (v: number) => v.toFixed(1);

/** Outline of a bent limb from a through b to c. The edge leaves the end at a open. */
export function tube(a: Pt, b: Pt, c: Pt, w1: number, w2: number): { d: string; edge: string } {
  // Pull the curve toward the joint without the overshoot of passing exactly through it.
  const q = { x: b.x + (b.x - (a.x + c.x) / 2) * 0.55, y: b.y + (b.y - (a.y + c.y) / 2) * 0.55 };
  const left: string[] = [], right: string[] = [];
  const ax = 2 * (a.x - 2 * q.x + c.x), ay = 2 * (a.y - 2 * q.y + c.y);
  for (let i = 0; i <= STEPS; i++) {
    const s = i / STEPS, r = 1 - s;
    const x = r * r * a.x + 2 * r * s * q.x + s * s * c.x;
    const y = r * r * a.y + 2 * r * s * q.y + s * s * c.y;
    const vx = 2 * r * (q.x - a.x) + 2 * s * (c.x - q.x), vy = 2 * r * (q.y - a.y) + 2 * s * (c.y - q.y);
    const len = Math.hypot(vx, vy) || 1, h = (w1 + (w2 - w1) * s) / 2;
    // Inside a tight bend the edge would tie a knot at the elbow, so it cuts straight across instead.
    const cross = vx * ay - vy * ax, knot = i > 0 && i < STEPS && len ** 3 < Math.abs(cross) * h * 1.6;
    if (!knot || cross < 0) left.push(`${n1(x - (vy / len) * h)} ${n1(y + (vx / len) * h)}`);
    if (!knot || cross > 0) right.push(`${n1(x + (vy / len) * h)} ${n1(y - (vx / len) * h)}`);
  }
  const edge = `M${left.join("L")}L${right.reverse().join("L")}`;
  return { d: `${edge}A${w1 / 2} ${w1 / 2} 0 0 0 ${left[0]}Z`, edge };
}

export const Tube: React.FC<{ a: Pt; b: Pt; c: Pt; w: [number, number]; fill: string; shade?: string }> = ({ a, b, c, w, fill, shade }) => (
  <Shape {...tube(a, b, c, w[0], w[1])} fill={fill} shade={shade} dx={-10} dy={-6} />
);
