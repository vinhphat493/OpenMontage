import React from "react";
import type { Place } from "../../tv/Shot";
import { Hills, Sky, Tree } from "../scene/Backdrop";
import { INK, shade } from "../style";

const st = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const };
const MUD = "#a98d5f", RICE = "#86b957";

/** Iron truss bridge across the frame. y = road level. */
export const IronBridge: React.FC<{ y: number; h?: number; x0?: number; x1?: number; o?: number }> = ({ y, h = 90, x0 = 60, x1 = 1020, o = 1 }) => {
  const n = 9, w = (x1 - x0) / n;
  const web = Array.from({ length: n }, (_, i) => `M ${x0 + i * w} ${y} L ${x0 + (i + 0.5) * w} ${y - h} L ${x0 + (i + 1) * w} ${y}`).join(" ");
  const top = `M ${x0 + w / 2} ${y - h} L ${x1 - w / 2} ${y - h}`;
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[0.3, 0.7].map((k) => <rect key={k} x={x0 + (x1 - x0) * k - 18} y={y} width={36} height={h * 1.1} fill="#b9b3a4" stroke={INK} strokeWidth={5} />)}
      <path d={`${web} ${top}`} stroke={INK} strokeWidth={17} /><path d={`${web} ${top}`} stroke="#8d98a3" strokeWidth={8} />
      <rect x={x0 - 30} y={y - 8} width={x1 - x0 + 60} height={22} rx={4} fill="#6f7884" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** Looking along the river from low height: rice fields left and right, bridge far away. */
export const riverPlace = (tod: "day" | "dusk" | "storm", seed = 4, bridge = true): Place => {
  const P: Place = ({ t }) => {
    const mud = tod === "dusk" ? "#b07f58" : MUD, rice = tod === "dusk" ? "#a79a4c" : RICE;
    return (
      <g>
        <Sky tod={tod} horizon={700} clouds={4} seed={seed} drift={t * 10} sun={tod === "dusk" ? [800, 560] : null} />
        <Hills y={620} color={tod === "dusk" ? "#b9765c" : "#8fb7a0"} amp={90} seed={7} />
        <rect x={-10} y={700} width={1100} height={1240} fill={rice} />
        {[740, 800, 890, 1020, 1210, 1480].map((y, i) => <path key={y} d={`M -10 ${y} L 1090 ${y + (i % 2 ? 8 : -6)}`} stroke={shade(rice, 0.8)} strokeWidth={4 + i * 2} />)}
        {[-420, -160, 120, 940, 1230, 1500].map((x) => <path key={x} d={`M 540 700 L ${x} 1930`} stroke={shade(rice, 0.8)} strokeWidth={6} />)}
        <path d="M 470 700 Q 440 860 330 1040 Q 130 1330 -120 1930 L 1200 1930 Q 960 1330 760 1040 Q 640 860 610 700 Z" fill={mud} {...st} />
        <path d="M 484 706 Q 470 860 372 1050 Q 190 1360 40 1930 L 1040 1930 Q 880 1330 716 1040 Q 610 860 596 706 Z" fill={shade(mud, 1.16)} />
        {Array.from({ length: 12 }, (_, i) => { const y = 780 + i * 62 + ((t * 22) % 62), w = 14 + (y - 700) * 0.16; return <path key={i} d={`M ${540 + Math.sin(i * 2.4) * (y - 690) * 0.28 - w} ${y} q ${w} -${w * 0.3} ${w * 2} 0`} fill="none" stroke={shade(mud, 1.45)} strokeWidth={3 + (y - 700) * 0.006} strokeLinecap="round" />; })}
        {bridge && <IronBridge y={742} h={48} x0={400} x1={690} />}
        <Tree x={170} y={860} s={0.62} kind="palm" c="#5f9a4a" /><Tree x={905} y={880} s={0.7} kind="palm" c="#5f9a4a" /><Tree x={250} y={790} s={0.34} /><Tree x={800} y={790} s={0.36} />
      </g>
    );
  };
  return P;
};

/** Hailstones driving at the camera or along a slope. */
export const Hail: React.FC<{ t: number; n?: number; slant?: number; s?: number; speed?: number }> = ({ t, n = 60, slant = 0.5, s = 1, speed = 1500 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const rnd = (k: number) => { const v = Math.sin(i * k + k) * 43758.5; return v - Math.floor(v); };
      const fall = (rnd(12.9898) * 2100 + t * (speed + (i % 5) * 190)) % 2100, r = (7 + (i % 4) * 4) * s;
      const x = rnd(78.233) * 1900 - 300 - (fall - 900) * slant, y = fall - 100;
      return <g key={i}><path d={`M ${x + 46 * slant} ${y - 46} L ${x} ${y}`} stroke="#e8f3f8" strokeWidth={r * 0.7} strokeLinecap="round" opacity={0.35} /><circle cx={x} cy={y} r={r} fill="#f2f8fb" stroke={INK} strokeWidth={3} /></g>;
    })}
  </g>
);
export const stormPlace = (seed: number, speed = 60): Place => {
  const P: Place = ({ t }) => (
    <g>
      <Sky tod="storm" horizon={1700} clouds={0} seed={seed} />
      {[[200, 420, 2.4], [820, 300, 2.8], [120, 1080, 3], [900, 1180, 3.2], [480, 1560, 3.4]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${(((x - t * speed * (1 + i * 0.15)) % 1700) + 1700) % 1700 - 300} ${y}) scale(${s})`}>
          <path d="M -110 0 Q -112 -30 -80 -34 Q -70 -70 -30 -66 Q -10 -98 30 -84 Q 62 -96 74 -60 Q 112 -60 112 -24 Q 116 0 100 0 Z" fill={i % 2 ? "#5d6875" : "#6d7885"} opacity={0.9} />
        </g>
      ))}
    </g>
  );
  P.indoor = true;
  return P;
};

/** River in side view, far bank scrolling past. dusk = quiet evening light. */
export const Bank: React.FC<{ t: number; speed?: number; dusk?: boolean }> = ({ t, speed = 0, dusk }) => {
  const mud = dusk ? "#b98762" : "#b39a68", grass = dusk ? "#a99a50" : "#86b957";
  const wrap = (x: number, k: number) => ((((x - t * speed * k) % 1500) + 1500) % 1500) - 200;
  return (
    <g>
      <Sky tod={dusk ? "dusk" : "day"} horizon={820} clouds={4} seed={9} drift={t * 8} sun={dusk ? [760, 640] : null} />
      <Hills y={730} color={dusk ? "#b9765c" : "#9cc3ab"} amp={90} seed={5} />
      <rect x={-10} y={820} width={1100} height={150} fill={grass} />
      <path d="M -10 820 H 1090" stroke={INK} strokeWidth={5} />
      {[0, 260, 520, 840, 1110, 1350].map((x, i) => <Tree key={x} x={wrap(x, 0.5)} y={880 + (i % 2) * 14} s={0.6 + (i % 3) * 0.14} kind={i % 2 ? "round" : "palm"} c={dusk ? "#7d8a45" : "#5f9a4a"} />)}
      <path d="M -10 962 H 1090 V 1010 H -10 Z" fill={shade(mud, 0.78)} stroke={INK} strokeWidth={5} />
      <rect x={-10} y={1000} width={1100} height={940} fill={mud} />
      {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M ${wrap((i * 331) % 1500, 0.7 + i * 0.05)} ${1040 + i * 48} q ${24 + i * 3} -14 ${48 + i * 6} 0`} fill="none" stroke={shade(mud, 1.4)} strokeWidth={5 + i * 0.3} strokeLinecap="round" />)}
    </g>
  );
};
