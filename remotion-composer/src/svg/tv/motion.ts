import type { Pt } from "./skeleton";

/** Feet are offsets from the resting ankle: y 0 is on the floor, negative is lifted. */
export type Walk = { x: number; footL: Pt; footR: Pt; bob: number; done: boolean };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const LIFT = 34;

export function walkAt(
  t: number,
  w: { from: number; to: number; start: number; end: number; stride: number; scale: number; flip: boolean },
): Walk {
  const still = (x: number, done: boolean): Walk => ({ x, footL: { x: 0, y: 0 }, footR: { x: 0, y: 0 }, bob: 0, done });
  const dist = w.to - w.from;
  if (t >= w.end || dist === 0) return still(w.to, true);
  if (t <= w.start) return still(w.from, false);

  // The standing foot is nailed to a footprint and the body stays halfway between the feet.
  const steps = Math.max(1, Math.round(Math.abs(dist) / w.stride));
  const print = (j: number) => w.from + (clamp(j, 0, steps) * dist) / steps;
  const s = ((t - w.start) / (w.end - w.start)) * (steps + 1);
  const k = Math.min(steps, Math.floor(s)), f = s - k;
  const back = print(k - 1), front = print(k + 1);
  const x = (print(k) + back + (front - back) * f) / 2;
  const swing = back + (front - back) * f * f * (3 - 2 * f);

  const local = (world: number) => ((world - x) / w.scale) * (w.flip ? -1 : 1);
  const standing = { x: local(print(k)), y: 0 };
  const moving = { x: local(swing), y: -LIFT * Math.sin(Math.PI * f) };
  const rightStands = k % 2 === 0;
  return {
    x,
    footL: rightStands ? moving : standing,
    footR: rightStands ? standing : moving,
    bob: -8 * Math.sin(Math.PI * f),
    done: false,
  };
}

export function breathe(t: number, seed = 0): number {
  return 3 * Math.sin((t * 2 * Math.PI) / 3.2 + seed * 1.7);
}
