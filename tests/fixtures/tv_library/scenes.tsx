import React from "react";
import type { SvgSceneMap, SvgSceneProps } from "@svg-kit/host";
import { Actor } from "@svg-kit/tv/Actor";
import type { Character } from "@svg-kit/tv/Actor";
import { MOODS } from "@svg-kit/tv/face";
import { sitPose } from "@svg-kit/tv/skeleton";
import { girl } from "@svg-kit/tv/cast/girl";
import { Cane, granny } from "@svg-kit/tv/cast/granny";
import { guard } from "@svg-kit/tv/cast/guard";
import { mom } from "@svg-kit/tv/cast/mom";
import { pupil } from "@svg-kit/tv/cast/pupil";
import { youth } from "@svg-kit/tv/cast/youth";

// One page per character: standing, side, sitting twice, then the seven moods.
const page = (who: Character, hold?: React.ReactNode): React.FC<SvgSceneProps> => ({ t }) => {
  const k = 380 / Math.abs(who.body.neckY * 1.5), face = { mood: "normal", blink: false } as const;
  const seat = (view: "front" | "side") => sitPose(who.body, who.rest[view], view);
  const at = (x: number, y: number, body: React.ReactNode) => <g transform={`translate(${x} ${y}) scale(${k / who.body.scale})`}>{body}</g>;
  const box = (seatH: number) => <rect x={-95} y={-seatH + 40} width={190} height={seatH - 40} rx={8} fill="#b98b63" stroke="#2b2320" strokeWidth={4} transform={`scale(${who.body.scale})`} />;
  const h = -(who.body.hipY + seat("front").y);
  return (
    <svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
      <rect width={1080} height={1920} fill="#d9cdbb" />
      {at(170, 700, <Actor who={who} x={0} y={0} view="front" face={face} t={t} hold={hold} />)}
      {at(390, 700, <Actor who={who} x={0} y={0} view="side" face={face} t={t} hold={hold} />)}
      {at(610, 700, <>{box(h)}<Actor who={who} x={0} y={0} view="front" pose={seat("front")} face={{ mood: "happy" }} t={t} /></>)}
      {at(810, 700, <>{box(h)}<Actor who={who} x={0} y={0} view="side" pose={seat("side")} face={face} t={t} /></>)}
      {MOODS.map((mood, i) => (
        <svg key={mood} x={60 + (i % 4) * 215} y={760 + Math.floor(i / 4) * 280} width={205} height={260} viewBox="-102 -130 205 260">
          <g transform={`scale(0.72) translate(0 ${-who.body.neckY * who.body.scale + 120})`}>
            <Actor who={who} x={0} y={0} view="front" face={{ mood, blink: false }} t={t} />
          </g>
        </svg>
      ))}
    </svg>
  );
};

export const SCENES: SvgSceneMap = {
  c_guard: page(guard), c_girl: page(girl), c_mom: page(mom), c_youth: page(youth), c_pupil: page(pupil), c_granny: page(granny, <Cane />),
};
