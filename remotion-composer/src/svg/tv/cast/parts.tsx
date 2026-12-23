import React from "react";
import type { Character } from "../Actor";
import type { EyeSpot } from "../face";
import { Shape, Stroke, oval } from "../ink";

export const SKIN = "#f9cda6", SKIN_SH = "#eab38a", LIMB = "#f4c39b", LIMB_SH = "#e0a67d";

export const lift = (at: EyeSpot[], dy: number) => at.map((e) => ({ ...e, y: e.y + dy }));

/** Grown-up hand with fingers. */
export const Palm: Character["Hand"] = () => (
  <>
    <Shape d="M-22 -16Q-34 12 -22 32Q-4 44 16 34Q32 22 24 -14Q0 -24 -22 -16Z" fill={LIMB} shade={LIMB_SH} dx={-8} dy={-5} />
    <Stroke w={3.5} d="M-6 36q-5 -14 -1 -27M9 34q-3 -12 0 -24" />
  </>
);

export const SmallPalm: Character["Hand"] = () => <Shape d={oval(0, 2, 18, 17)} fill={SKIN} shade={SKIN_SH} dx={-5} dy={-4} w={4} />;

/** A shoe whose sole is 44 * k below the ankle. */
export const shoe = (fill: string, shade: string, k = 1): Character["Foot"] => ({ view, side }) => {
  const s = side * k;
  return (
    <Shape
      d={view === "side"
        ? `M${-40 * k} ${-4 * k}Q${-46 * k} ${44 * k} ${-42 * k} ${44 * k}L${62 * k} ${44 * k}Q${74 * k} ${14 * k} ${42 * k} ${4 * k}Q${36 * k} 0 ${36 * k} ${-4 * k}Z`
        : `M${-42 * s} ${-2 * k}L${-42 * s} ${44 * k}L${82 * s} ${44 * k}L${82 * s} ${30 * k}Q${82 * s} 0 ${42 * s} ${-2 * k}Z`}
      fill={fill} shade={shade}
    />
  );
};
