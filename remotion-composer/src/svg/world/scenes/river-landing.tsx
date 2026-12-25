import React from "react";
import type { SvgSceneProps } from "../../host";
import { Shot } from "../../tv/Shot";
import { ease, lerp } from "./ease";
import { Cloud } from "../scene/Backdrop";
import { INK, shade } from "../style";
import { Tag } from "../ui/Overlay";
import { AIRCRAFT, buildAircraft } from "../vehicle/aircraft";
import { Mesh } from "../vehicle/mesh3d";

const Panel = () => (
  <g>
    <rect width={1080} height={1920} fill="#46505c" />
    {[230, 1330].map((y) => <path key={y} d={`M -10 ${y} H 1090`} stroke="#363e48" strokeWidth={14} />)}
    {[70, 1010].map((x) => [300, 1260].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={16} fill="#8a939e" stroke={INK} strokeWidth={5} />))}
  </g>
);
const blob = (x: number, y: number, s: number) => `M ${x - 120 * s} ${y} C ${x - 130 * s} ${y - 110 * s} ${x - 30 * s} ${y - 150 * s} ${x + 30 * s} ${y - 120 * s} C ${x + 130 * s} ${y - 110 * s} ${x + 140 * s} ${y + 40 * s} ${x + 80 * s} ${y + 90 * s} C ${x + 10 * s} ${y + 150 * s} ${x - 110 * s} ${y + 110 * s} ${x - 120 * s} ${y} Z`;
/** Weather radar: two red cells with a gap between them. */
export const WeatherRadar: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const a = (globalSec * 95) % 360, k = ease(t, dur * 0.3, dur * 0.95);
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} push={t / dur} light="day" t={globalSec} set={Panel}>
      <rect x={70} y={350} width={840} height={880} rx={60} fill="#59626d" stroke={INK} strokeWidth={9} />
      <circle cx={490} cy={790} r={385} fill="#c9ccd0" stroke={INK} strokeWidth={9} /><circle cx={490} cy={790} r={352} fill="#0f231c" stroke={INK} strokeWidth={8} />
      <defs><clipPath id="g3-r"><circle cx={490} cy={790} r={348} /></clipPath></defs>
      <g clipPath="url(#g3-r)">
        {[110, 220, 330].map((r) => <circle key={r} cx={490} cy={790} r={r} fill="none" stroke="#3f8f5a" strokeWidth={4} />)}
        <path d="M 490 440 V 1140 M 140 790 H 840" stroke="#3f8f5a" strokeWidth={4} />
        <g transform={`translate(0 ${k * 60})`}>
          {[[300, 640, 1.25], [700, 610, 1.3]].map(([x, y, s], i) => <g key={i}><path d={blob(x, y, s)} fill="#6aa84f" /><path d={blob(x, y, s * 0.8)} fill="#f4c430" /><path d={blob(x, y, s * 0.58)} fill="#d9443a" /></g>)}
        </g>
        <path d={`M 490 790 L ${490 + 360 * Math.cos((a * Math.PI) / 180)} ${790 + 360 * Math.sin((a * Math.PI) / 180)} A 360 360 0 0 0 ${490 + 360 * Math.cos(((a - 34) * Math.PI) / 180)} ${790 + 360 * Math.sin(((a - 34) * Math.PI) / 180)} Z`} fill="#7ed36a" opacity={0.28} />
        <path d={`M 502 ${1030 - k * 330} L 502 ${1100}`} stroke="#eafbe6" strokeWidth={6} strokeDasharray="14 14" />
      </g>
      <g transform={`translate(502 ${1000 - k * 330}) scale(1.5)`}><path d="M 0 -44 Q 10 -34 10 -14 L 46 12 L 46 22 L 10 12 L 8 34 L 20 44 L 20 50 L 0 45 L -20 50 L -20 44 L -8 34 L -10 12 L -46 22 L -46 12 L -10 -14 Q -10 -34 0 -44 Z" fill="#f7f4ee" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>
      <Tag x={490} y={300} text="Khe hở giữa 2 ổ giông" size={50} c="#f4c430" o={ease(t, dur * 0.5, dur * 0.6)} />
    </Shot>
  );
};

const JET = buildAircraft(AIRCRAFT.b737);
/** Fields and a winding river seen from high above. */
const Land = ({ t }: { t: number }) => (
  <g>
    <rect width={1080} height={1920} fill="#8fbf68" />
    <g transform={`translate(0 ${-790 + t * 26})`}>
      {Array.from({ length: 40 }, (_, i) => <rect key={i} x={(i % 5) * 230 - 40 + (Math.floor(i / 5) % 2) * 60} y={Math.floor(i / 5) * 250 - 80} width={214} height={234} fill={["#7fb15a", "#9ccb70", "#c9b765", "#88bb74"][(i * 7) % 4]} stroke={shade("#8fbf68", 0.8)} strokeWidth={6} transform={`rotate(${(i % 3) - 1} 540 960)`} />)}
      <path d="M 860 -120 C 1010 220 520 330 470 620 C 420 900 860 960 760 1290 C 690 1530 360 1560 380 2060" fill="none" stroke={INK} strokeWidth={132} />
      <path d="M 860 -120 C 1010 220 520 330 470 620 C 420 900 860 960 760 1290 C 690 1530 360 1560 380 2060" fill="none" stroke="#b39a68" strokeWidth={118} />
      <path d="M 860 -120 C 1010 220 520 330 470 620 C 420 900 860 960 760 1290 C 690 1530 360 1560 380 2060" fill="none" stroke="#c9b485" strokeWidth={34} strokeDasharray="90 70" />
    </g>
  </g>
);
/** The clouds part over a winding river. */
export const RiverFromAbove: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const open = ease(t, 0, dur * 0.42);
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} push={t / dur} light="day" t={globalSec} set={Land}>
      <Mesh faces={JET} x={lerp(430, 520, t / dur)} y={740} scale={17} yaw={-98} roll={Math.sin(globalSec) * 4} camTilt={62} />
      {[[-1, 300, 4.4], [1, 520, 4.8], [-1, 820, 5], [1, 1060, 4.8], [-1, 1420, 5.2], [1, 1640, 5]].map(([d, y, s], i) => <Cloud key={i} x={540 + d * (260 + open * 620)} y={y + 120} s={s} c={i % 2 ? "#a9b2bc" : "#bcc4cc"} o={0.97} />)}
      <Tag x={490} y={350} text="Khoảng 2.400 mét" size={56} c="#fbf6ea" o={ease(t, 0.1, 0.5) * (1 - ease(t, dur * 0.52, dur * 0.6))} />
      <Tag x={490} y={350} text="Sông Bengawan Solo" size={56} c="#f4c430" o={ease(t, dur * 0.62, dur * 0.72)} />
    </Shot>
  );
};

const Deck: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={-20} y={y - 34} width={1120} height={68} fill="#8d98a3" stroke={INK} strokeWidth={7} />
    <path d={`M -10 ${y} H 1090`} stroke="#59626d" strokeWidth={26} />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${i * 84 - 20} ${y - 34} l 42 68 l 42 -68`} fill="none" stroke={INK} strokeWidth={5} />)}
  </g>
);
/** Map-like view from above: two iron bridges, the landing in between. */
const Above = ({ t }: { t: number }) => (
  <g>
    <rect width={1080} height={1920} fill="#86b957" />
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={(i % 2) * 830 - 20} y={Math.floor(i / 2) * 170 - 30} width={270} height={154} fill={["#7fb15a", "#9ccb70", "#c9b765"][(i * 5) % 3]} stroke={shade("#86b957", 0.8)} strokeWidth={6} />)}
    <path d="M 250 -20 Q 200 480 236 900 Q 260 1400 210 1940 L 850 1940 Q 880 1400 838 900 Q 800 480 850 -20 Z" fill="#b39a68" stroke={INK} strokeWidth={8} />
    <path d="M 610 860 Q 780 900 800 1130 Q 780 1330 600 1340 Q 520 1100 610 860 Z" fill="#cdb98a" opacity={0.75} />
    {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${300 + ((i * 173) % 440)} ${((i * 131 + t * 40) % 1960) - 20} q 26 -14 52 0`} fill="none" stroke="#d9c79a" strokeWidth={6} strokeLinecap="round" />)}
  </g>
);
/** The plane touches down between the bridges, slows and swings. */
export const LandingFromAbove: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const k = ease(t, -dur * 0.25, dur * 0.8), y = lerp(330, 905, k), wet = ease(t, dur * 0.1, dur * 0.22), slow = 1 - ease(t, dur * 0.55, dur * 0.82), turn = ease(t, dur * 0.4, dur * 0.85) * 14;
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} push={0.6 * t / dur} light="day" t={globalSec} set={Above}>
      <Deck y={1240} />
      <g opacity={wet}>
        {Array.from({ length: 18 }, (_, i) => { const u = (globalSec * 1.7 + i * 0.37) % 1, side = i % 2 ? 1 : -1; return <circle key={i} cx={lerp(500, 540, k) + side * (40 + u * 150)} cy={y - 60 - u * 240 + (i % 5) * 26} r={(8 + (i % 4) * 7) * (0.4 + slow)} fill="#f4ead0" opacity={(1 - u) * slow} />; })}
        {[-1, 1].map((d) => <path key={d} d={`M ${lerp(500, 540, k) + d * 24} ${y - 110} Q ${lerp(500, 540, k) + d * 60} ${y - 330} ${lerp(500, 540, k) + d * 130} ${y - 620}`} fill="none" stroke="#f4ead0" strokeWidth={26} strokeLinecap="round" opacity={0.6 * slow} />)}
      </g>
      <Mesh faces={JET} x={lerp(500, 540, k)} y={y} scale={lerp(17, 15, k)} yaw={90 + turn} camTilt={86} />
      <Deck y={300} />
      <Tag x={490} y={440} text="Khúc sông nông" size={50} c="#f4c430" o={ease(t, dur * 0.76, dur * 0.88)} />
    </Shot>
  );
};
