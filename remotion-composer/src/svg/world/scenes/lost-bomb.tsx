import React from "react";
import type { SvgSceneProps } from "../../host";
import { Shot } from "../../tv/Shot";
import { ease, lerp } from "./ease";
import { FONT } from "../../fonts";
import { Sky } from "../scene/Backdrop";
import { Bomb } from "../scene/Machines";
import { Piece, Soil } from "../scene/Soil";
import { INK } from "../style";
import { ArmSwitch, SwitchPanel, Tag } from "../ui/Overlay";

const Plain = () => <rect width={1080} height={1920} fill="#26344a" />;
/** One square against 250 squares. */
export const OneAgainstMany: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const n = Math.round(250 * ease(t, dur * 0.22, dur * 0.72));
  const txt = (x: number, y: number, s: string, size = 46) => <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill="#f3ead8">{s}</text>;
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} push={0.5 * t / dur} light="day" t={globalSec} set={Plain}>
      {txt(490, 380, "Bom ở Hiroshima")}
      <rect x={476} y={420} width={28} height={28} rx={5} fill="#f4c430" stroke={INK} strokeWidth={4} />
      {txt(490, 560, "Mỗi quả bom trên B-52")}
      {Array.from({ length: n }, (_, i) => <rect key={i} x={125 + (i % 20) * 36.6} y={600 + Math.floor(i / 20) * 36.6} width={28} height={28} rx={5} fill="#d9443a" stroke={INK} strokeWidth={4} />)}
      <Tag x={490} y={1160} text="Khoảng 250 lần" size={64} c="#f4c430" o={ease(t, dur * 0.68, dur * 0.78)} />
    </Shot>
  );
};

const DarkRoom = () => <rect width={1080} height={1920} fill="#1c2534" />;
/** Lamp after lamp turns on; the last switch holds. */
export const LampsInTurn: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const on = Math.min(6, Math.floor(6 * ease(t, dur * 0.04, dur * 0.58) + 0.02)), k = ease(t, dur * 0.56, dur * 0.66);
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} push={t / dur} light="day" t={globalSec} set={DarkRoom}>
      <SwitchPanel x={490} y={450} n={7} on={on} />
      <path d="M 778 566 V 640 H 490 V 700" fill="none" stroke="#59626d" strokeWidth={16} />
      <ArmSwitch x={490} y={960} s={0.84 + 0.06 * k} pos={-1} glow={k * (0.7 + 0.3 * Math.sin(globalSec * 5))} />
    </Shot>
  );
};

const NightSky = () => <Sky tod="night" horizon={1900} clouds={0} stars />;
/** Bomb two hits the mud and breaks up below. */
export const MudImpact: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const hit = dur * 0.24, fall = Math.min(1, t / hit), sink = ease(t, hit, dur * 0.95), jolt = t > hit && t < hit + 0.4 ? Math.sin((t - hit) * 60) * 12 * (1 - (t - hit) / 0.4) : 0;
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} push={t / dur} light="day" t={globalSec} set={NightSky}>
      <g transform={`translate(0 ${jolt})`}>
        {fall < 1 && <Bomb x={490} y={lerp(120, 560, fall * fall)} s={1.1} rot={180} />}
        <Soil top={680} />
        {fall >= 1 && (
          <g>
            <path d={`M 400 676 L 440 ${760 + sink * 260} L 540 ${760 + sink * 260} L 586 676 Z`} fill="#4a3526" stroke="#3b2a24" strokeWidth={6} strokeLinejoin="round" />
            {[-1, 1].map((d) => <path key={d} d={`M ${490 + d * 92} 684 q ${d * 40} -70 ${d * 120} -20 q ${d * 40} 10 ${d * 50} 20 Z`} fill="#7d5d40" stroke="#3b2a24" strokeWidth={7} strokeLinejoin="round" />)}
            <Piece kind={2} x={lerp(490, 350, sink)} y={lerp(700, 900, sink)} r={-50 * sink} />
            <Piece kind={1} x={lerp(490, 640, sink)} y={lerp(740, 1030, sink)} r={70 * sink} />
            <Piece kind={0} x={lerp(490, 480, sink)} y={lerp(780, 1200, sink)} r={18 * sink} s={1.1} />
            {t < hit + 0.7 && Array.from({ length: 12 }, (_, i) => { const u = (t - hit) / 0.7, a = -Math.PI * (0.12 + 0.76 * (i / 11)); return <circle key={i} cx={490 + Math.cos(a) * 380 * u} cy={680 + Math.sin(a) * 420 * u + 340 * u * u} r={10 + (i % 4) * 6} fill="#6b4f38" stroke="#3b2a24" strokeWidth={5} />; })}
          </g>
        )}
      </g>
    </Shot>
  );
};

const DaySky = () => <Sky tod="day" horizon={1900} clouds={2} />;
/** The camera sinks through the layers to the piece that was never found. */
export const DeepDescent: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const down = 1560 * ease(t, 0.1, dur * 0.92);
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} push={0.4 * t / dur} light="day" t={globalSec} set={DaySky}>
      <g transform={`translate(0 ${-down})`}>
        <Soil top={620} />
        <path d="M -20 620 H 1100" stroke="#7fae57" strokeWidth={30} />
        <circle cx={490} cy={2400} r={210} fill="#f4c430" opacity={0.14 + 0.06 * Math.sin(globalSec * 3)} />
        <Piece kind={0} x={490} y={2390} s={1.5} r={24} />
      </g>
    </Shot>
  );
};
