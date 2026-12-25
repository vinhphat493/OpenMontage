import React from "react";
import { Easing, interpolate } from "remotion";
import type { SvgSceneMap, SvgSceneProps } from "@svg-kit/host";
import { Actor } from "@svg-kit/tv/Actor";
import { Shot } from "@svg-kit/tv/Shot";
import type { Place } from "@svg-kit/tv/Shot";
import { granny } from "@svg-kit/tv/cast/granny";
import { LIVING_GLOWS, LivingRoom, SOFA } from "@svg-kit/tv/sets/LivingRoom";
import { sitPose } from "@svg-kit/tv/skeleton";
import { WorldMap } from "@svg-kit/world/map/WorldMap";
import { Person } from "@svg-kit/world/person/Person";
import { PEOPLE } from "@svg-kit/world/person/presets";
import { Cloud, Ground, Hills, Sky } from "@svg-kit/world/scene/Backdrop";
import { Truss } from "@svg-kit/world/scene/Props";
import { CrossSection } from "@svg-kit/world/scene/Structures";
import { DateCard } from "@svg-kit/world/ui/Overlay";
import { AIRCRAFT, buildAircraft } from "@svg-kit/world/vehicle/aircraft";
import { Mesh } from "@svg-kit/world/vehicle/mesh3d";

const ease = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

const MineYard: Place = ({ t }) => (
  <>
    <Sky tod="day" horizon={720} clouds={3} seed={4} drift={t * 14} />
    <Hills y={640} color="#c98a62" amp={130} kind="mountains" seed={8} />
    <Ground y={720} color="#e3c79c" stripe="#d4b385" />
  </>
);
const OpenSky: Place = ({ t }) => (
  <>
    <Sky tod="day" horizon={1920} clouds={4} seed={2} drift={t * 30} />
    <Cloud x={240 - t * 22} y={1240} s={2.2} o={0.9} />
    <Cloud x={960 - t * 26} y={1480} s={2.6} o={0.9} />
  </>
);
const Nothing: Place = () => null;

const mine: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => (
  <Shot size="wide" on={{ x: 540, y: 960 }} push={t / dur} light="sunset" t={globalSec} set={MineYard}>
    <Truss x={450} y={800} w={190} h={390} c="#c2553f" wheel spin={t * 120} />
    <Person {...PEOPLE.miner} x={760} y={800} s={0.95} expr="worried" look={-0.5} armL={{ a: 70, e: 40 }} armR={{ a: 14, e: -20 }} />
    <CrossSection x={490} y={1325} w={790} h={485} kind="mine" progress={0.25 + 0.75 * ease(t, 0.2, 2.4)} />
  </Shot>
);

const map: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => (
  <Shot size="wide" on={{ x: 540, y: 960 }} push={t / dur} light="day" t={globalSec} set={Nothing}>
    <WorldMap kind="mercator" center={[-68, -36]} scale={1150} x={490} y={760} highlight={[{ name: "Chile", color: "#e98a6b" }]}
      markers={[{ at: [-70.5, -27.2], kind: "pin", label: "Mỏ San José", size: 20 }, { at: [-70.65, -33.45], label: "Santiago" }]}
      routes={[{ from: [-70.65, -33.45], to: [-70.5, -27.2], progress: ease(t, 0.3, 1.6) }]} />
    <DateCard x={735} y={1215} date="5/8/2010" place="Sa mạc Atacama" />
  </Shot>
);

const A320 = buildAircraft(AIRCRAFT.a320);
const plane: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => (
  <Shot size="wide" on={{ x: 540, y: 760 }} push={t / dur} light="day" t={globalSec} set={OpenSky}>
    <Mesh faces={A320} x={440 + 70 * t} y={790 - 24 * t} scale={18} yaw={-32} pitch={5} roll={-4 + 3 * Math.sin(globalSec)} camTilt={12} outline={5} />
  </Shot>
);

const mixed: React.FC<SvgSceneProps> = ({ t, globalSec }) => (
  <Shot size="medium" on={{ x: 560, y: 760 }} light="night-rain" glows={LIVING_GLOWS} t={globalSec} set={LivingRoom}>
    <DateCard x={475} y={560} date="13/10/2010" place="Ngày thứ 69" />
    <Actor who={granny} x={690} y={SOFA.y} view="front" t={globalSec}
      pose={{ ...sitPose(granny.body, granny.rest.front, "front", SOFA.seat / granny.body.scale), head: -5 * ease(t, 0, 0.5) }}
      face={{ mood: "happy", look: { x: -1, y: -0.4 } }} />
  </Shot>
);

export const SCENES: SvgSceneMap = { mine, map, plane, mixed };
