import React from "react";
import type { SvgSceneMap, SvgSceneProps } from "@svg-kit/host";
import { Actor } from "@svg-kit/tv/Actor";
import type { Character } from "@svg-kit/tv/Actor";
import type { Mood } from "@svg-kit/tv/face";
import type { Mouth } from "@svg-kit/tv/talk";
import { turnAt, walkAt, walkPose } from "@svg-kit/tv/motion";
import { Shot } from "@svg-kit/tv/Shot";
import type { ShotSize } from "@svg-kit/tv/camera";
import type { LightName } from "@svg-kit/tv/light";
import { Station, STATION_GLOWS } from "@svg-kit/tv/sets/Station";
import { girl, Ticket } from "@svg-kit/tv/cast/girl";
import { guard, Lantern } from "@svg-kit/tv/cast/guard";

const MOODS: Mood[] = ["normal", "happy", "worried", "surprised"];
const LIPS: Mouth[] = ["closed", "small", "wide", "round"];

const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
    <rect width={1080} height={1920} fill="#d9cdbb" />
    {children}
  </svg>
);

// Four figures, two by two, inside the safe box.
const Grid: React.FC<{ k: number; draw: (i: number) => React.ReactNode }> = ({ k, draw }) => (
  <>
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${270 + (i % 2) * 440} ${760 + Math.floor(i / 2) * 560}) scale(${k})`}>
        {draw(i)}
      </g>
    ))}
  </>
);

const moods = (who: Character, k: number): React.FC<SvgSceneProps> => ({ t }) => (
  <Page>
    <Grid k={k} draw={(i) => <Actor who={who} x={0} y={0} view="front" face={{ mood: MOODS[i], blink: false }} t={t} />} />
  </Page>
);

const g_front = moods(guard, 0.64);

const g_side: React.FC<SvgSceneProps> = ({ t }) => (
  <Page>
    <Actor who={guard} x={270} view="side" face={{ mood: "normal", blink: false }} t={t} />
    <Actor who={guard} x={710} view="side" flip face={{ mood: "happy", blink: false }} t={t} />
  </Page>
);

const g_lantern: React.FC<SvgSceneProps> = ({ t }) => (
  <Page>
    <Actor who={guard} x={300} view="front" face={{ mood: "worried", look: { x: 1, y: 0.3 }, blink: false }} t={t}
      pose={{ handR: { x: 258, y: -610 } }} hold={<Lantern swing={5} lit />} />
    <Actor who={guard} x={720} view="front" face={{ mood: "normal", blink: true }} t={t} hold={<Lantern swing={-4} lit={false} />} />
  </Page>
);

const g_mouth: React.FC<SvgSceneProps> = ({ t }) => (
  <Page>
    <Grid k={0.64} draw={(i) => <Actor who={guard} x={0} y={0} view="front" face={{ mood: "normal", mouth: LIPS[i], blink: false }} t={t} />} />
  </Page>
);

const k_front = moods(girl, 0.95);

const k_side: React.FC<SvgSceneProps> = ({ t }) => (
  <Page>
    <Actor who={girl} x={270} view="side" face={{ mood: "normal", blink: false }} t={t} hold={<Ticket view="side" />} />
    <Actor who={girl} x={700} view="side" flip face={{ mood: "worried", blink: false }} t={t} hold={<Ticket view="side" />} />
    <Actor who={girl} x={490} y={740} view="front" pose={{ head: 8 }} face={{ mood: "normal", blink: true }} t={t} hold={<Ticket view="front" />} />
  </Page>
);

// Six frames of one full cycle, left foot then right foot.
const WALK = { from: 0, to: 480, start: 0, end: 2.4, stride: 96, scale: girl.body.scale, flip: false };
const k_walk: React.FC<SvgSceneProps> = ({ t }) => (
  <Page>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const w = walkAt(0.42 + (i * 0.8) / 6, WALK), y = 760 + Math.floor(i / 3) * 560;
      return (
        <g key={i} transform={`translate(${210 + (i % 3) * 290} ${y}) scale(0.9)`}>
          <Actor who={girl} x={0} y={0} view="side" pose={walkPose(girl.rest.side, w, 0.4)} face={{ mood: "normal", blink: false }} t={t} />
        </g>
      );
    })}
  </Page>
);

const k_turn: React.FC<SvgSceneProps> = ({ t }) => (
  <Page>
    {[-0.01, 0.05, 0.1, 0.15, 0.2].map((at, i) => (
      <g key={i} transform={`translate(${170 + i * 160} 1000) scale(0.55)`}>
        <Actor who={girl} x={0} y={0} {...turnAt(at, 0, "side", "front")} face={{ mood: "normal", blink: false }} t={t} />
      </g>
    ))}
  </Page>
);

const duo: React.FC<SvgSceneProps> = ({ t }) => (
  <Page>
    <Actor who={guard} x={250} view="front" face={{ mood: "normal", blink: false }} t={t} />
    <Actor who={guard} x={560} view="front" face={{ mood: "happy" }} t={t} />
    <Actor who={girl} x={430} y={1320} view="front" face={{ mood: "normal", blink: false }} t={t} hold={<Ticket view="front" />} />
    <Actor who={girl} x={760} y={1320} view="front" face={{ mood: "happy" }} t={t} />
  </Page>
);

const LAMP = { x: 522, y: 850, r: 420 };
const station = (light: LightName, size: ShotSize, on: { x: number; y: number }): React.FC<SvgSceneProps> => ({ t }) => (
  <Shot size={size} on={on} light={light} glows={[...STATION_GLOWS, LAMP]} t={t} set={Station}>
    <Actor who={guard} x={300} view="front" pose={{ handR: { x: 258, y: -610 } }} face={{ mood: "worried", look: { x: 1, y: 0.3 }, blink: false }} t={t}
      hold={<Lantern swing={4} lit />} />
    <Actor who={girl} x={700} y={1330} view="front" face={{ mood: "surprised", look: { x: -1, y: -0.3 }, blink: false }} t={t} hold={<Ticket view="front" />} />
  </Shot>
);
const FAR = { x: 540, y: 960 }, HIS_FACE = { x: 300, y: 690 }, HER_FACE = { x: 700, y: 960 };
const st_day = station("day", "wide", FAR);
const st_sunset = station("sunset", "wide", FAR);
const st_night = station("night-rain", "wide", FAR);
const st_medium = station("day", "medium", HIS_FACE);
const st_close = station("night-rain", "close", HER_FACE);

export const SCENES: SvgSceneMap = {
  g_front, g_side, g_lantern, g_mouth, k_front, k_side, k_walk, k_turn, duo, st_day, st_sunset, st_night, st_medium, st_close,
};
