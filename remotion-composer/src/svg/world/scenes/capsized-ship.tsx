import React from "react";
import type { SvgSceneProps } from "../../host";
import { Shot } from "../../tv/Shot";
import { ease, lerp } from "./ease";
import { Hand } from "../person/Hand";
import { Person } from "../person/Person";
import { PEOPLE } from "../person/presets";
import { Beam, Bubbles, Dark, Wreck, depthPlace } from "../scene/Sea";
import { CrossSection } from "../scene/Structures";
import { PAL } from "../style";
import { Tag } from "../ui/Overlay";

const DimSea = depthPlace("SinkingWreck", 0.55, 1230);
/** Hook: the upturned tug sinks out of the light. */
export const SinkingWreck: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const k = ease(t, -0.8, dur + 0.4), y = lerp(520, 1090, k);
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} push={t / dur} light="day" t={globalSec} set={DimSea}>
      <Beam id="SinkingWreck" x={420} y={-60} a={84} len={1300} spread={16} o={0.35} />
      <Bubbles t={globalSec} x={360} y={y - 120} n={16} w={260} rise={760} r={20} />
      <Bubbles t={globalSec + 2} x={640} y={y - 60} n={12} w={200} rise={620} r={15} />
      <Wreck x={505} y={y} s={1.12} rot={lerp(-17, -4, k)} />
    </Shot>
  );
};

const DarkSea = depthPlace("AirPocket", 0.8);
/** Cut-away hull; we push into the one room that kept its air. */
export const AirPocket: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const z = lerp(1, 2.35, ease(t, dur * 0.12, dur * 0.72)), into = ease(t, dur * 0.2, dur * 0.6);
  const x = lerp(330, 500, into);
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} light="day" t={globalSec} set={DarkSea}>
      <g transform={`translate(490 730) scale(${z}) translate(-490 -730)`}>
        <CrossSection x={490} y={1190} w={900} h={900} kind="ship-upside-down" water={0.46} />
        <g transform={`rotate(${lerp(-38, 0, into)} ${x} 780)`}>
          <Person {...PEOPLE.cook} x={x} y={829} s={0.55} expr="worried" look={0.5} shadow={false} armL={{ a: 46 + Math.sin(t * 5) * 12, e: 40 }} armR={{ a: lerp(120, 60, into), e: 20 }} />
        </g>
        <rect x={385} y={706} width={210} height={124} fill="#2b6f95" opacity={0.72} />
        <path d={`M 385 706 Q 437 ${700 + Math.sin(t * 3) * 4} 490 706 T 595 706`} fill="none" stroke="#d9f1f8" strokeWidth={4} />
      </g>
      <Tag x={490} y={330} text="Túi khí" size={60} c="#f4c430" o={ease(t, dur * 0.74, dur * 0.84)} />
    </Shot>
  );
};

const BlackSea = depthPlace("HandsInTheDark", 1);
/** Two hands in the dark; his closes. */
export const HandsInTheDark: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => {
  const seen = ease(t, 0, dur * 0.3), reach = ease(t, dur * 0.36, dur * 0.62), grip = ease(t, dur * 0.72, dur * 0.82);
  const squeeze = 1 + 0.03 * Math.sin(Math.PI * ease(t, dur * 0.82, dur * 0.96));
  const y = 800 + Math.sin(globalSec * 1.4) * 8;
  return (
    <Shot size="wide" on={{ x: 540, y: 800 }} push={t / dur} light="day" t={globalSec} set={BlackSea}>
      <Beam id="HandsInTheDark" x={-60} y={620} a={11} len={1150} spread={24} o={0.35 + 0.35 * seen} />
      <g transform={`translate(540 ${y}) scale(${squeeze}) translate(-540 ${-y})`}>
        <Hand x={lerp(-330, 318, reach)} y={y + 14} s={1.75} rot={-3} c="#3a4049" sleeve="#2a2e35" curl={0.55 * grip} glove />
        <Hand x={lerp(1010, 800, Math.max(seen * 0.35, grip))} y={y - 8} s={1.7} rot={3 + Math.sin(globalSec * 2.2) * 2 * (1 - grip)} flip c={PAL.skin[4]} curl={grip} />
      </g>
      <Bubbles t={globalSec} x={260} y={640} n={8} w={160} rise={520} r={18} />
      <Dark id="HandsInTheDark" x={600} y={800} r={lerp(620, 860, seen)} o={0.92} />
    </Shot>
  );
};
