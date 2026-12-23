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
import type { Pose } from "@svg-kit/tv/skeleton";
import { mouthAt } from "@svg-kit/tv/talk";
import { LIGHT } from "./light";

const HIM = { x: 300, y: 1300 }, HER = { x: 700, y: 1330 };
const LOWERED = guard.rest.front;
const RAISED = { ...LOWERED, lean: 1.5, head: 3, handR: { x: 258, y: -615 } };

const ease = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

const Him: React.FC<{ t: number; up: number; swing: number; face: FaceState; act?: Partial<Pose> }> = ({ t, up, swing, face, act }) => (
  <Actor who={guard} {...HIM} view="front" pose={{ ...mixPose(LOWERED, RAISED, up), ...act }} face={face} t={t} hold={<Lantern swing={swing} lit />} />
);

// The lantern body hangs about 75 px under his palm.
const glows = (up: number): Glow[] => {
  const { handR } = mixPose(LOWERED, RAISED, up);
  return [...STATION_GLOWS, { x: HIM.x + handR.x * guard.body.scale, y: HIM.y + handR.y * guard.body.scale + 75, r: 420 }];
};

/** Her resting pose with both hands lifted, and the whole body h px off the floor or squashed by y. */
const her = ({ hands = 0, h = 0, y = 0, head = 0 }): Partial<Pose> => {
  const up = (p: { x: number; y: number }, by: number) => ({ x: p.x, y: p.y - by });
  const r = girl.rest.front;
  return { y: y - h, head, handL: up(r.handL, hands + h - y), handR: up(r.handR, hands + h - y), footL: up(r.footL, h), footR: up(r.footR, h) };
};
const spring = (t: number, size: number) => (t < 0 ? 0 : size * Math.abs(Math.sin(t * 10)) * Math.exp(-4 * t));

const WALK = { from: 1180, to: HER.x, start: 0, end: 2.6, stride: 96, scale: girl.body.scale, flip: true };

const s01: React.FC<SvgSceneProps> = ({ t, globalSec }) => {
  const walk = walkAt(t, WALK);
  const turn = turnAt(t, 2.6, "side", "front"), side = turn.view === "side";
  const seen = ease(t, 0.7, 1.3);
  return (
    <Shot size="wide" on={{ x: 540, y: 960 }} light={LIGHT} glows={glows(0)} t={globalSec} set={Station}>
      <Him t={globalSec} up={0} swing={3 * Math.sin(globalSec * 2.4)} act={{ head: 5 * seen, lean: 1.2 * seen }}
        face={{ mood: "normal", look: { x: ease(t, 0.3, 0.7), y: 0.3 * ease(t, 0.3, 0.7) } }} />
      <Actor who={girl} x={walk.x} y={HER.y} {...turn} flip={side} t={globalSec}
        pose={side ? walkPose(girl.rest.side, walk, 0.06) : her({ y: spring(t - 3, 6) })}
        face={{ mood: "normal", look: { x: side ? 0.4 : -0.8, y: -0.4 } }} hold={<Ticket view={turn.view} />} />
    </Shot>
  );
};

const s02: React.FC<SvgSceneProps> = ({ t, globalSec, wordTuples }) => {
  // A small drop first, then past the mark and back: the lantern has weight.
  const up = -0.1 * ease(t, 0, 0.14) + 1.17 * ease(t, 0.14, 0.44) - 0.07 * ease(t, 0.44, 0.7);
  const ask = ease(t, 0.3, 0.7), sway = t > 0.4 && t < 1.6 ? Math.sin((2 * Math.PI * (t - 0.4)) / 1.2) : 0;
  return (
    <Shot size="medium" on={{ x: 480, y: 700 }} light={LIGHT} glows={glows(up)} t={globalSec} set={Station}>
      <Him t={globalSec} up={up} swing={12 * Math.sin(t * 6) * Math.exp(-1.1 * t)}
        act={{ lean: 1.5 * up + 1.5 * ask, head: 3 + 4 * sway, handL: { x: -174 + 100 * ask, y: -336 - 120 * ask + 8 * sway } }}
        face={{ mood: "worried", look: { x: 1, y: 0.35 }, mouth: mouthAt(t, wordTuples) }} />
      <Actor who={girl} {...HER} view="front" t={globalSec} pose={her({ hands: 10 * ask, head: -5 * ask })} face={{ mood: "normal", look: { x: -0.8, y: -0.4 } }} hold={<Ticket view="front" />} />
    </Shot>
  );
};

const s03: React.FC<SvgSceneProps> = ({ t, globalSec }) => {
  const smile = t >= 0.9;
  // Startled: crouch, jump, land soft. Then a blink turns into a smile and she bounces.
  const crouch = t < 0.1 ? 10 * Math.sin((Math.PI * t) / 0.1) : 0;
  const h = t > 0.1 && t < 0.36 ? 26 * Math.sin((Math.PI * (t - 0.1)) / 0.26) : 0;
  const y = crouch + spring(t - 0.36, 14) + spring(t - 0.95, 14);
  const hands = 26 * ease(t, 0.08, 0.2) - 14 * ease(t, 0.5, 0.8) + 8 * ease(t, 0.9, 1.1);
  return (
    <Shot size="close" on={{ x: HER.x, y: 975 }} push={t / 2.2} light={LIGHT} glows={glows(1)} t={globalSec} set={Station}>
      <Him t={globalSec} up={1} swing={2 * Math.sin(globalSec * 2.4)} face={{ mood: "normal", look: { x: 1, y: 0.35 } }} />
      <Actor who={girl} x={HER.x} y={HER.y} view="front" t={globalSec} pose={her({ hands, h, y, head: -6 * ease(t, 0.85, 1.15) })}
        face={{ mood: smile ? "happy" : "surprised", look: { x: -0.7, y: -0.5 }, blink: t > 0.8 && t < 0.9 }} hold={<Ticket view="front" />} />
    </Shot>
  );
};

const s04: React.FC<SvgSceneProps> = ({ t, dur, globalSec }) => (
  <Shot size="wide" on={{ x: 510, y: 900 }} push={t / dur} light={LIGHT} glows={glows(1)} t={globalSec} set={Station}>
    <Him t={globalSec} up={1} swing={5 * Math.sin(globalSec * 2.6)} face={{ mood: "happy" }}
      act={{ y: 6 * Math.abs(Math.sin(t * 7)), head: 2 + 2 * Math.sin(t * 3.5) }} />
    <Actor who={girl} {...HER} view="front" t={globalSec} 
      pose={her({ hands: 10, h: t < 1.05 ? 18 * Math.abs(Math.sin(t * 6)) : 0, y: spring(t - 1.05, 8), head: -4 + 3 * Math.sin(t * 6) })} face={{ mood: "happy" }} hold={<Ticket view="front" />} />
  </Shot>
);

export const SCENES: SvgSceneMap = { s01, s02, s03, s04 };
