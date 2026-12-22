import type { Pose, Pt, View } from "./skeleton";

export type { View };

/** Feet are offsets from the resting ankle: y 0 is on the floor, negative is lifted. */
export type Walk = { x: number; footL: Pt; footR: Pt; bob: number; done: boolean };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const LIFT = 34;
const MIN_STEP = 4; // px; anything shorter would be stepping on the spot

export function walkAt(
  t: number,
  w: { from: number; to: number; start: number; end: number; stride: number; scale: number; flip: boolean },
): Walk {
  const still = (x: number, done: boolean): Walk => ({ x, footL: { x: 0, y: 0 }, footR: { x: 0, y: 0 }, bob: 0, done });
  const dist = w.to - w.from;
  if (t >= w.end || Math.abs(dist) < MIN_STEP) return still(w.to, true);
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

/** Shut for 3 frames about every 3 seconds. */
export function blinkAt(t: number, seed = 0): boolean {
  const frame = Math.round((t + 1.1 + seed * 1.37) * 30) % 91;
  return (frame + 91) % 91 < 3;
}

/** A quick turn: the figure narrows, swaps view at its thinnest, and widens again. */
export function turnAt(t: number, at: number, from: View, to: View): { view: View; squash: number } {
  const k = clamp((t - at) / 0.2, 0, 1);
  return { view: k < 0.5 ? from : to, squash: Math.max(0.28, Math.abs(1 - 2 * k)) };
}

/** Side-view walking pose. swing is how far the hands travel compared to the feet. */
export function walkPose(rest: Pose, w: Walk, swing: number): Pose {
  const add = (p: Pt, x: number, y: number): Pt => ({ x: p.x + x, y: p.y + y });
  return {
    ...rest,
    y: rest.y + w.bob,
    handL: add(rest.handL, w.footR.x * swing, 0),
    handR: add(rest.handR, w.footL.x * swing, 0),
    footL: add(rest.footL, w.footL.x, w.footL.y),
    footR: add(rest.footR, w.footR.x, w.footR.y),
  };
}
