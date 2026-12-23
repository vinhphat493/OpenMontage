import type { Body, Pose, Pt, View } from "./skeleton";

export type { View };

/** Feet are offsets from the resting ankle: y 0 is on the floor, negative is lifted. */
export type Walk = {
  x: number; footL: Pt; footR: Pt; bob: number; done: boolean;
  /** Degrees: feet, body and head. */
  tiltL: number; tiltR: number; lean: number; nod: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const LIFT = 34;
const TIP = 24; // degrees
const MIN_STEP = 4; // px; anything shorter would be stepping on the spot

/** stride is the longest step wanted. Short legs take shorter steps, or the walker would sink into the splits. */
export function walkAt(
  t: number,
  w: { from: number; to: number; start: number; end: number; stride: number; body: Body; flip: boolean },
): Walk {
  const still = (x: number, done: boolean): Walk => ({
    x, footL: { x: 0, y: 0 }, footR: { x: 0, y: 0 }, bob: 0, done, tiltL: 0, tiltR: 0, lean: 0, nod: 0,
  });
  const dist = w.to - w.from;
  if (t >= w.end || Math.abs(dist) < MIN_STEP) return still(w.to, true);
  if (t <= w.start) return still(w.from, false);

  // The standing foot is nailed to a footprint and the body stays halfway between the feet.
  const { thigh, shin, scale } = w.body;
  const steps = Math.ceil(Math.abs(dist) / Math.min(w.stride, (thigh + shin) * scale));
  const print = (j: number) => w.from + (clamp(j, 0, steps) * dist) / steps;
  const s = ((t - w.start) / (w.end - w.start)) * (steps + 1);
  const k = Math.min(steps, Math.floor(s)), f = s - k;
  const back = print(k - 1), front = print(k + 1);
  const x = (print(k) + back + (front - back) * f) / 2;
  const swing = back + (front - back) * f * f * (3 - 2 * f);

  const local = (world: number) => ((world - x) / scale) * (w.flip ? -1 : 1);
  const standing = { x: local(print(k)), y: 0 };
  const moving = { x: local(swing), y: -LIFT * Math.sin(Math.PI * f) };
  const rightStands = k % 2 === 0;
  // The foot in the air drops its toe as it leaves and lifts it to land on the heel.
  const wave = Math.sin(2 * Math.PI * f), tip = TIP * wave;
  const go = Math.min(1, s, steps + 1 - s); // eases the lean in on the first step and out on the last
  return {
    x,
    footL: rightStands ? moving : standing,
    footR: rightStands ? standing : moving,
    bob: -8 * Math.sin(Math.PI * f),
    done: false,
    tiltL: rightStands ? tip : 0,
    tiltR: rightStands ? 0 : tip,
    lean: go * (3 + 1.2 * wave),
    nod: -2.2 * go * wave,
  };
}

/** How far the hips sink. Never negative: a standing leg is straight and cannot stretch. */
export function breathe(t: number, seed = 0): number {
  return 3 + 3 * Math.sin((t * 2 * Math.PI) / 3.2 + seed * 1.7);
}

/** Shut for 3 frames about every 3 seconds. */
export function blinkAt(t: number, seed = 0): boolean {
  const frame = Math.round((t + 1.1 + seed * 1.37) * 30) % 91;
  return (frame + 91) % 91 < 3;
}

/** A turn in 0.4 s: the head goes first, the body follows, with a small dip through the knees. Spread it on an Actor. */
export function turnAt(t: number, at: number, from: View, to: View): { view: View; headView: View; squash: number; dip: number } {
  const k = clamp((t - at) / 0.4, 0, 1), mid = k === 1 ? 0 : Math.sin(Math.PI * k);
  return { view: k < 0.65 ? from : to, headView: k < 0.3 ? from : to, squash: 1 - 0.13 * mid, dip: 14 * mid };
}

/** Side-view walking pose. swing is how far the hands travel compared to the feet. */
export function walkPose(rest: Pose, w: Walk, swing: number): Pose {
  if (w.done) return rest;
  const add = (p: Pt, x: number, y: number): Pt => ({ x: p.x + x, y: p.y + y });
  return {
    ...rest,
    y: rest.y + w.bob,
    lean: rest.lean + w.lean,
    head: rest.head + w.nod,
    tiltL: w.tiltL,
    tiltR: w.tiltR,
    handL: add(rest.handL, w.footR.x * swing, 0),
    handR: add(rest.handR, w.footL.x * swing, 0),
    footL: add(rest.footL, w.footL.x, w.footL.y),
    footR: add(rest.footR, w.footR.x, w.footR.y),
  };
}
