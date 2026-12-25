import { Easing, interpolate } from "remotion";

/** 0..1 between two seconds of the scene, eased. */
export const ease = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
