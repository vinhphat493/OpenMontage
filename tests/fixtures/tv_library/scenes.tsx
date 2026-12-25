import React from "react";
import type { SvgSceneMap, SvgSceneProps } from "@svg-kit/host";
import { FONT } from "@svg-kit/core";
import { Actor } from "@svg-kit/tv/Actor";
import type { Character } from "@svg-kit/tv/Actor";
import type { Mood } from "@svg-kit/tv/face";
import { mixPose, sitPose } from "@svg-kit/tv/skeleton";
import { girl } from "@svg-kit/tv/cast/girl";
import { Cane, granny } from "@svg-kit/tv/cast/granny";
import { Lantern, guard } from "@svg-kit/tv/cast/guard";
import { mom } from "@svg-kit/tv/cast/mom";
import { pupil } from "@svg-kit/tv/cast/pupil";
import { IllustrationTag, PEOPLE, Silhouette } from "@svg-kit/tv/cast/Silhouette";
import { youth } from "@svg-kit/tv/cast/youth";
import { CHAIR_SEAT, CLASS_GLOWS, Classroom, SchoolDesk } from "@svg-kit/tv/sets/Classroom";
import { COUNTRY_GLOWS, Countryside } from "@svg-kit/tv/sets/Countryside";
import { EmptyStation } from "@svg-kit/tv/sets/EmptyStation";
import { LIVING_GLOWS, LivingRoom, SOFA } from "@svg-kit/tv/sets/LivingRoom";
import { STATION_GLOWS, Station } from "@svg-kit/tv/sets/Station";
import { STREET_GLOWS, Street } from "@svg-kit/tv/sets/Street";
import { Shot } from "@svg-kit/tv/Shot";
import type { Place } from "@svg-kit/tv/Shot";
import type { Glow, LightName } from "@svg-kit/tv/light";

// One page per character: standing, side, sitting twice, then the seven moods and shut eyes.
const FACES: [Mood, boolean, string][] = [
  ["normal", false, "bình thường"], ["happy", false, "vui"], ["worried", false, "lo"], ["surprised", false, "ngạc nhiên"],
  ["sad", false, "buồn"], ["angry", false, "giận"], ["scared", false, "sợ"], ["normal", true, "nhắm mắt"],
];
const page = (who: Character, hold?: React.ReactNode): React.FC<SvgSceneProps> => ({ t }) => {
  const k = Math.min(0.55, 253 / -who.body.neckY), face = { mood: "normal", blink: false } as const;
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
      {FACES.map(([mood, blink, label], i) => {
        const x = 60 + (i % 4) * 215, y = 748 + Math.floor(i / 4) * 292;
        return (
          <React.Fragment key={label}>
            <svg x={x} y={y} width={205} height={246} viewBox="-102 -130 205 246">
              <g transform={`scale(0.72) translate(0 ${-who.body.neckY * who.body.scale + 120})`}>
                <Actor who={who} x={0} y={0} view="front" face={{ mood, blink }} t={t} />
              </g>
            </svg>
            <text x={x + 102} y={y + 278} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={29} fill="#2b2320">{label}</text>
          </React.Fragment>
        );
      })}
    </svg>
  );
};

// Every place in every light, with people in it: <name>_day, <name>_sunset, <name>_night.
const place = (set: Place, glows: Glow[], people: (t: number) => React.ReactNode) => (light: LightName): React.FC<SvgSceneProps> => ({ t }) => (
  <Shot size="wide" on={{ x: 540, y: 960 }} light={light} glows={glows} t={t} set={set}>{people(t)}</Shot>
);

const station = place(Station, [...STATION_GLOWS, { x: 522, y: 850, r: 420 }], (t) => (
  <>
    <Actor who={guard} x={300} view="front" pose={{ handR: { x: 258, y: -610 } }} face={{ mood: "happy", blink: false }} t={t} hold={<Lantern swing={4} lit />} />
    <Actor who={girl} x={700} y={1330} view="front" face={{ mood: "surprised", look: { x: -1, y: -0.3 }, blink: false }} t={t} />
  </>
));

const empty = place(EmptyStation, STATION_GLOWS, (t) => (
  <Actor who={girl} x={420} y={1330} view="front" face={{ mood: "worried", blink: false }} t={t} />
));

const onSofa = (who: Character) => sitPose(who.body, who.rest.front, "front", SOFA.seat / who.body.scale);
const living = place(LivingRoom, LIVING_GLOWS, (t) => (
  <>
    <Actor who={mom} x={500} view="front" pose={onSofa(mom)} face={{ mood: "happy", blink: false }} t={t} />
    <Actor who={granny} x={740} view="front" pose={onSofa(granny)} face={{ mood: "normal", look: { x: -1, y: 0 }, blink: false }} t={t} />
    <Actor who={girl} x={200} y={1330} view="side" face={{ mood: "normal", blink: false }} t={t} />
  </>
));

const atDesk = (who: Character) => ({
  ...sitPose(who.body, who.rest.front, "front", CHAIR_SEAT / who.body.scale), handL: { x: -70, y: -200 }, handR: { x: 30, y: -200 },
});
const classroom = place(Classroom, CLASS_GLOWS, (t) => (
  <>
    <Actor who={pupil} x={270} y={1330} view="front" pose={atDesk(pupil)} face={{ mood: "happy", blink: false }} t={t} />
    <SchoolDesk x={270} />
    <Actor who={girl} x={690} y={1330} view="front" pose={atDesk(girl)} face={{ mood: "normal", look: { x: -1, y: 0 }, blink: false }} t={t} />
    <SchoolDesk x={690} />
  </>
));

const street = place(Street, STREET_GLOWS, (t) => (
  <>
    <Actor who={youth} x={180} view="front" face={{ mood: "happy", blink: false }} t={t} />
    <Actor who={mom} x={600} view="side" flip face={{ mood: "normal", blink: false }} t={t} />
  </>
));
const country = place(Countryside, COUNTRY_GLOWS, (t) => (
  <>
    <Actor who={granny} x={230} view="side" face={{ mood: "normal", blink: false }} t={t} hold={<Cane />} />
    <Actor who={pupil} x={500} y={1330} view="front" pose={{ handR: { x: 128, y: -330 } }} face={{ mood: "happy", blink: false }} t={t} />
  </>
));

// Six steps of sitting down, from the front and from the side.
const c_sitting: React.FC<SvgSceneProps> = ({ t }) => (
  <svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
    <rect width={1080} height={1920} fill="#d9cdbb" />
    {(["front", "side"] as const).flatMap((view, row) => [0, 0.3, 0.45, 0.55, 0.75, 1].map((k, i) => (
      <g key={view + k} transform={`translate(${130 + i * 145} ${700 + row * 520}) scale(0.5)`}>
        <rect x={-85} y={-118} width={170} height={118} rx={8} fill="#b98b63" stroke="#2b2320" strokeWidth={4} />
        <Actor who={mom} x={0} y={0} view={view} pose={mixPose(mom.rest[view], sitPose(mom.body, mom.rest[view], view), k)} face={{ mood: "normal", blink: false }} t={t} />
      </g>
    )))}
  </svg>
);

// Real people in a true story.
const c_shapes: React.FC<SvgSceneProps> = ({ t }) => (
  <>
    <Shot size="wide" on={{ x: 540, y: 960 }} light="day" t={t} set={Countryside}>
      <Silhouette who="man" x={165} view="front" t={t} />
      <Silhouette who="woman" x={440} view="side" t={t} />
      <Silhouette who="child" x={640} y={1330} view="front" pose={{ handR: { x: 128, y: -330 } }} t={t} />
      <rect x={805} y={1160} width={150} height={140} rx={10} fill="#b98b63" stroke="#2b2320" strokeWidth={4} />
      <Silhouette who="man" x={865} view="side" flip pose={sitPose(PEOPLE.man.body, PEOPLE.man.rest.side, "side")} t={t} />
    </Shot>
    <IllustrationTag />
  </>
);

export const SCENES: SvgSceneMap = {
  c_guard: page(guard), c_girl: page(girl), c_mom: page(mom), c_youth: page(youth), c_pupil: page(pupil), c_granny: page(granny, <Cane />), c_shapes, c_sitting,
  station_day: station("day"), station_sunset: station("sunset"), station_night: station("night-rain"),
  living_day: living("day"), living_sunset: living("sunset"), living_night: living("night-rain"),
  class_day: classroom("day"), class_sunset: classroom("sunset"), class_night: classroom("night-rain"),
  street_day: street("day"), street_sunset: street("sunset"), street_night: street("night-rain"),
  country_day: country("day"), country_sunset: country("sunset"), country_night: country("night-rain"),
  empty_day: empty("day"), empty_sunset: empty("sunset"), empty_night: empty("night-rain"),
};
