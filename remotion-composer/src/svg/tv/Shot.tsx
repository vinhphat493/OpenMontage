import React from "react";
import { cameraFor } from "./camera";
import type { Cam, ShotSize } from "./camera";
import { Glows, Lens, LightProvider, Tint } from "./light";
import type { Glow, LightName } from "./light";

/** A background. indoor places draw their own rain, behind the window. */
export type Place = React.FC<{ cam: Cam; t: number }> & { indoor?: boolean };

/** One framed shot. on is what the camera looks at, in scene px, usually a face. */
export const Shot: React.FC<{
  size: ShotSize; on: { x: number; y: number }; push?: number; light: LightName; glows?: Glow[]; t: number;
  set: Place; children: React.ReactNode;
}> = ({ size, on, push, light, glows = [], t, set: Set, children }) => {
  const cam = cameraFor(size, on, push);
  return (
    <svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
      <LightProvider name={light}>
        <g transform={`translate(${cam.tx} ${cam.ty}) scale(${cam.k})`}>
          <Set cam={cam} t={t} />
          {children}
          <Tint name={light} indoor={Set.indoor} />
          <Glows name={light} glows={glows} t={t} />
        </g>
        <Lens name={light} t={t} indoor={Set.indoor} />
      </LightProvider>
    </svg>
  );
};
