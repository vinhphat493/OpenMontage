import React from "react";
import type { Place } from "../../tv/Shot";
import { Cloud, Hills, Sky, Tree } from "../scene/Backdrop";
import { INK, shade } from "../style";

const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const };
/** High night sky, clouds sliding by. */
export const nightSky = (speed = 60): Place => {
  const P: Place = ({ t }) => (
    <g>
      <Sky tod="night" horizon={1900} clouds={0} stars />
      {[[200, 1180, 1.8], [900, 1320, 2.2], [420, 1560, 2.6], [1000, 1700, 2.4]].map(([x, y, s], i) => <Cloud key={i} x={(((x - t * speed * (0.7 + i * 0.2)) % 1500) + 1500) % 1500 - 200} y={y} s={s} c={i % 2 ? "#3a4a6b" : "#465780"} o={0.9} />)}
    </g>
  );
  P.indoor = true;
  return P;
};
/** Ploughed field in January, night. */
export const NightField: Place = () => (
  <g>
    <Sky tod="night" horizon={960} clouds={0} stars />
    <Hills y={900} color="#2c3a4f" amp={70} seed={6} />
    {[90, 240, 830, 1000].map((x, i) => <Tree key={x} x={x} y={975 + (i % 2) * 8} s={0.55 + (i % 3) * 0.12} kind="pine" c="#2f4a45" />)}
    <path d="M -10 960 Q 540 930 1090 960 V 1940 H -10 Z" fill="#5a5a40" {...st} />
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M 540 950 L ${-900 + i * 288} 1940`} stroke={shade("#5a5a40", 0.8)} strokeWidth={9} />)}
  </g>
);
/** Bare winter tree with thick branches; origin at the root. */
export const BareTree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const limbs = "M 0 0 C -10 -180 14 -330 0 -520 M 0 -300 C -60 -380 -150 -400 -230 -500 M -120 -402 C -150 -470 -150 -520 -140 -590 M 0 -360 C 70 -440 160 -450 250 -560 M 130 -462 C 150 -520 150 -560 130 -630 M 0 -500 C -20 -580 -60 -620 -70 -700 M 0 -500 C 30 -580 40 -640 40 -720";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
      <path d={limbs} stroke={INK} strokeWidth={50} /><path d="M -70 14 Q -20 -10 -18 -90 L 18 -90 Q 20 -10 70 14 Z" fill="#6b5340" {...st} />
      <path d={limbs} stroke="#6b5340" strokeWidth={36} />
    </g>
  );
};
