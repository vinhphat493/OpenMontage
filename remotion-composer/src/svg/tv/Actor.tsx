import React from "react";
import type { FaceState } from "./face";
import { FlipContext, Tube } from "./ink";
import { blinkAt, breathe } from "./motion";
import { settle, solve } from "./skeleton";
import type { Body, Limb, Pose, Pt, View } from "./skeleton";

type Cloth = { fill: string; shade: string; w: [number, number] };
export type Character = {
  body: Body;
  rest: Record<View, Pose>;
  /** Keeps characters from blinking and breathing in step. */
  seed: number;
  /** tilt is the head angle in degrees, for hair that lags behind. */
  Head: React.FC<{ view: View; face: FaceState; t: number; tilt: number }>;
  Torso: React.FC<{ view: View }>;
  /** Worn over both head and body, such as a scarf. */
  Over?: React.FC<{ view: View }>;
  /** Drawn around the ankle. shin is how far the ankle sits sideways from the knee, per unit of height. */
  Foot: React.FC<{ view: View; side: 1 | -1; shin: number }>;
  /** Drawn around the palm, forearm coming from above. */
  Hand: React.FC<{ view: View }>;
  arm: Cloth;
  leg: Cloth;
};

export const GROUND = 1300;

const toward = (from: Pt, to: Pt, px: number): Pt => {
  const len = Math.hypot(from.x - to.x, from.y - to.y) || 1;
  return { x: to.x + ((from.x - to.x) / len) * px, y: to.y + ((from.y - to.y) / len) * px };
};

/** Seen from the front a knee bends toward the viewer, so most of its sideways offset disappears. */
const straighten = ({ root, joint, end }: Limb): Pt => ({ x: joint.x * 0.3 + (root.x + end.x) * 0.35, y: joint.y });

export const Actor: React.FC<{
  who: Character; x: number; y?: number; view: View; flip?: boolean; squash?: number;
  pose?: Partial<Pose>; face: FaceState; t: number;
  /** Drawn at the palm of the R hand, under the fingers. */
  hold?: React.ReactNode;
}> = ({ who, x, y = GROUND, view, flip = false, squash = 1, pose: change, face, t, hold }) => {
  const { body, seed, Head, Torso, Over, Foot, Hand } = who;
  const asked = { ...who.rest[view], ...change };
  const pose = settle(body, { ...asked, y: asked.y + breathe(t, seed) }, view);
  const j = solve(body, pose, view);

  const leg = (l: Limb, side: 1 | -1) => {
    const knee = view === "front" ? straighten(l) : l.joint;
    return (<>
      <Tube a={l.root} b={knee} c={l.end} {...who.leg} />
      <g transform={`translate(${l.end.x} ${l.end.y})`}>
        <Foot view={view} side={side} shin={(l.end.x - knee.x) / Math.max(20, l.end.y - knee.y)} />
      </g>
    </>);
  };
  const sleeve = (l: Limb) => <Tube a={l.root} b={l.joint} c={toward(l.joint, l.end, 14)} {...who.arm} />;
  const hand = (l: Limb) => {
    const angle = (Math.atan2(l.end.y - l.joint.y, l.end.x - l.joint.x) * 180) / Math.PI - 90;
    return <g transform={`translate(${l.end.x} ${l.end.y}) rotate(${angle})`}><Hand view={view} /></g>;
  };
  const upper = `translate(0 ${pose.y}) rotate(${pose.lean} 0 ${body.hipY})`;
  const inHand = hold && <g transform={`translate(${j.armR.end.x} ${j.armR.end.y})`}>{hold}</g>;

  return (
    <FlipContext.Provider value={flip}>
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * body.scale * squash} ${body.scale})`}>
      <ellipse cx={0} cy={2} rx={body.hipX * 3.8} ry={body.hipX * 0.46} fill="#6b5a4c" opacity={0.35} />
      {view === "side" && <>{sleeve(j.armL)}{hand(j.armL)}</>}
      {leg(j.legL, -1)}
      {leg(j.legR, 1)}
      <g transform={upper}>
        <Torso view={view} />
      </g>
      {view === "front" && sleeve(j.armL)}
      {sleeve(j.armR)}
      <g transform={upper}>
        <g transform={`rotate(${pose.head} 0 ${body.neckY})`}>
          <Head view={view} face={{ ...face, blink: face.blink ?? blinkAt(t, seed) }} t={t} tilt={pose.head} />
        </g>
        {Over && <Over view={view} />}
      </g>
      {inHand}
      {view === "front" && hand(j.armL)}
      {hand(j.armR)}
    </g>
    </FlipContext.Provider>
  );
};
