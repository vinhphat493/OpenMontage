import React from "react";
import { interpolate, Easing } from "remotion";
import type { SvgSceneMap, SvgSceneProps } from "@svg-kit/host";
import { Actor } from "@svg-kit/tv/Actor";
import { Shot } from "@svg-kit/tv/Shot";
import { girl, Ticket } from "@svg-kit/tv/cast/girl";
import { guard, Lantern } from "@svg-kit/tv/cast/guard";
import type { FaceState } from "@svg-kit/tv/face";
import type { Glow } from "@svg-kit/tv/light";
import { turnAt, walkAt, walkPose } from "@svg-kit/tv/motion";
import { Station, STATION_GLOWS } from "@svg-kit/tv/sets/Station";
import { mixPose } from "@svg-kit/tv/skeleton";
import { mouthAt } from "@svg-kit/tv/talk";
import { LIGHT } from "./light";

const HIM = { x: 300, y: 1300 }, HER = { x: 700, y: 1330 };
const LOWERED = guard.rest.front;
const RAISED = { ...LOWERED, lean: 1.5, head: 3, handR: { x: 258, y: -615 } };

const ease = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

const Him: React.FC<{ t: number; up: number; swing: number; face: FaceState }> = ({ t, up, swing, face }) => (
  <Actor who={guard} {...HIM} view="front" pose={mixPose(LOWERED, RAISED, up)} face={face} t={t} hold={<Lantern swing={swing} lit />} />
);

// The lantern body hangs about 75 px under his palm.
const glows = (up: number): Glow[] => {
  const { handR } = mixPose(LOWERED, RAISED, up);
  return [...STATION_GLOWS, { x: HIM.x + handR.x * guard.body.scale, y: HIM.y + handR.y * guard.body.scale + 75, r: 420 }];
};

const WALK = { from: 1180, to: HER.x, start: 0, end: 2.6, stride: 96, scale: girl.body.scale, flip: true };

const s01: React.FC<SvgSceneProps> = ({ t, globalSec }) => {
  const walk = walkAt(t, WALK);
  const { view, squash } = turnAt(t, 2.65, "side", "front");
  return (
    <Shot size="wide" on={{ x: 540, y: 960 }} light={LIGHT} glows={glows(0)} t={globalSec} set={Station}>
      <Him t={globalSec} up={0} swing={2 * Math.sin(globalSec * 2.4)}
        face={{ mood: "normal", look: { x: ease(t, 0.3, 0.7), y: 0.3 * ease(t, 0.3, 0.7) } }} />
      <Actor who={girl} x={walk.x} y={HER.y} view={view} flip={view === "side"} squash={squash} t={globalSec}
        pose={view === "side" ? walkPose(girl.rest.side, walk, 0.06) : undefined}
        face={{ mood: "normal", look: { x: view === "side" ? 0.4 : -0.8, y: -0.4 } }} hold={<Ticket view={view} />} />
    </Shot>
  );
};

const s02: React.FC<SvgSceneProps> = ({ t, globalSec, wordTuples }) => {
  const up = ease(t, 0, 0.5);
  return (
    <Shot size="medium" on={{ x: 480, y: 700 }} light={LIGHT} glows={glows(up)} t={globalSec} set={Station}>
      <Him t={globalSec} up={up} swing={9 * Math.sin(t * 6) * Math.exp(-1.1 * t)}
        face={{ mood: "worried", look: { x: 1, y: 0.35 }, mouth: mouthAt(t, wordTuples) }} />
      <Actor who={girl} {...HER} view="front" t={globalSec} face={{ mood: "normal", look: { x: -0.8, y: -0.4 } }} hold={<Ticket view="front" />} />
    </Shot>
  );
};

const s03: React.FC<SvgSceneProps> = ({ t, globalSec }) => {
  const smile = t >= 0.9;
  const hop = t < 0.24 ? 10 * Math.sin((Math.PI * t) / 0.24) : 0;
  return (
    <Shot size="close" on={{ x: HER.x, y: 975 }} push={t / 2.2} light={LIGHT} glows={glows(1)} t={globalSec} set={Station}>
      <Him t={globalSec} up={1} swing={2 * Math.sin(globalSec * 2.4)} face={{ mood: "normal", look: { x: 1, y: 0.35 } }} />
      <Actor who={girl} x={HER.x} y={HER.y - hop} view="front" t={globalSec} pose={{ head: -5 * ease(t, 0.85, 1.15) }}
        face={{ mood: smile ? "happy" : "surprised", look: { x: -0.7, y: -0.5 } }} hold={<Ticket view="front" />} />
    </Shot>
  );
};

const s04: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => (
  <Shot size="wide" on={{ x: 510, y: 900 }} push={t / dur} light={LIGHT} glows={glows(1)} t={globalSec} set={Station}>
    <Him t={globalSec} up={1} swing={5 * Math.sin(globalSec * 2.6)} face={{ mood: "happy" }} />
    <Actor who={girl} {...HER} view="front" t={globalSec} pose={{ head: -4 + 2 * Math.sin(t * 2.5) }} face={{ mood: "happy" }} hold={<Ticket view="front" />} />
  </Shot>
);

export const SCENES: SvgSceneMap = { s01, s02, s03, s04 };
