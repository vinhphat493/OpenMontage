import React from "react";
import { Easing } from "remotion";

// ======================================================================================
// 2D character rig for SVG + Remotion (chibi / kid proportions)
//
// - Every body part is a nested <g>: root(hip) -> torso(lean) -> shoulder -> elbow -> hand,
//   root -> hip -> knee -> foot, torso -> neck -> head. Joints rotate around fixed pivots,
//   so limbs never detach.
// - Coordinates: origin at the hip (0,0), y points DOWN. Characters are drawn facing RIGHT;
//   pass flip to mirror one to face left.
// - Limb angles in degrees: 0 = hanging straight down, 90 = pointing forward, 180 = straight up.
//   Elbow bend e > 0 folds the forearm forward/up. Knee bend k > 0 folds the shin backward.
// - Limbs are drawn as curved "hoses" through the elbow/knee (no wooden elbows).
// - groundY() puts the lowest point (feet, head or back) on the floor, so sitting, falling
//   and lying down never float.
// - armIK() places a hand exactly on a screen point (rope, box handle, another hand).
// The look of a character (head, hair, clothes, colours) is a CharacterDesign you write;
// the rig never changes per character.
// ======================================================================================

export const INK = "#2A1A16"; // outline colour
export const OW = 6; // outline width
export let GROUND = 1470; // floor y in screen px; change with setGround() before rendering
export const setGround = (y: number) => {
  GROUND = y;
};

export type Body = {
  S: number; // overall scale
  ua: number;
  fa: number; // upper arm, forearm length
  th: number;
  sh: number; // thigh, shin length
  shX: number;
  shY: number; // shoulder offset from hip (x is +/- for front/back shoulder)
  hipX: number; // hip joint offset (+/- for front/back leg)
  neckY: number;
  headOff: number;
  headR: number; // neck y, neck->head centre, head radius
  hand: number; // hand size
};
// Kid proportions (head ~ 1/3 of height). Copy and tweak per character.
export const KID_BODY: Body = {
  S: 1,
  ua: 54,
  fa: 50,
  th: 50,
  sh: 46,
  shX: 8,
  shY: -86,
  hipX: 13,
  neckY: -96,
  headOff: 80,
  headR: 84,
  hand: 14,
};
// Taller adult: longer limbs, smaller head relative to body.
export const ADULT_BODY: Body = {
  S: 1.05,
  ua: 70,
  fa: 64,
  th: 74,
  sh: 70,
  shX: 10,
  shY: -118,
  hipX: 15,
  neckY: -130,
  headOff: 66,
  headR: 66,
  hand: 15,
};

export type Pose = {
  x: number;
  lift: number;
  rot: number;
  lean: number;
  head: number;
  aF: number;
  eF: number;
  aB: number;
  eB: number; // front / back arm: shoulder angle, elbow bend
  lF: number;
  kF: number;
  lB: number;
  kB: number; // front / back leg: hip angle, knee bend
};
export const REST: Pose = {
  x: 540,
  lift: 0,
  rot: 0,
  lean: 3,
  head: 0,
  aF: 6,
  eF: 12,
  aB: -6,
  eB: 12,
  lF: 4,
  kF: 4,
  lB: -4,
  kB: 4,
};

// ---------- 2D affine matrices (same layout as SVG matrix(a b c d e f)) ----------
type M = [number, number, number, number, number, number];
const mul = (m: M, n: M): M => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const T = (x: number, y: number): M => [1, 0, 0, 1, x, y];
const R = (deg: number): M => {
  const r = (deg * Math.PI) / 180;
  return [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
};
const Sc = (s: number): M => [s, 0, 0, s, 0, 0];
const ap = (m: M, x: number, y: number) => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });

// ---------- Forward kinematics: joint positions on screen (facing right, before flip) ----------
export const fk = (b: Body, p: Pose, rootY: number) => {
  const root = mul(mul(T(p.x, rootY), Sc(b.S)), R(p.rot));
  const torso = mul(root, R(p.lean));
  const arm = (sx: number, a: number, e: number) => {
    const s = mul(mul(torso, T(sx, b.shY)), R(-a));
    const el = mul(mul(s, T(0, b.ua)), R(-e));
    return { shoulder: ap(s, 0, 0), elbow: ap(el, 0, 0), hand: ap(el, 0, b.fa) };
  };
  const leg = (hx: number, a: number, k: number) => {
    const h = mul(mul(root, T(hx, 0)), R(-a));
    const kn = mul(mul(h, T(0, b.th)), R(k));
    const foot = ap(kn, 6, b.sh + 4);
    return { knee: ap(kn, 0, 0), foot, footBottom: foot.y + 12 * b.S };
  };
  const headM = mul(mul(mul(torso, T(0, b.neckY)), R(p.head)), T(0, -b.headOff));
  const back = [ap(torso, -40, 12), ap(torso, -36, -90), ap(torso, 40, 12), ap(torso, 36, -90)];
  return {
    armF: arm(b.shX, p.aF, p.eF),
    armB: arm(-b.shX, p.aB, p.eB),
    legF: leg(b.hipX, p.lF, p.kF),
    legB: leg(-b.hipX, p.lB, p.kB),
    head: ap(headM, 0, 0),
    headR: b.headR * b.S,
    back,
  };
};

// Root y that puts the lowest body point on the floor (minus lift for jumps/hops).
export const rootY = (b: Body, p: Pose) => {
  const k = fk(b, p, 0);
  const lows = [k.legF.footBottom, k.legB.footBottom, k.head.y + k.headR, ...k.back.map((q) => q.y + 6)];
  return GROUND - Math.max(...lows) - p.lift;
};
export const world = (b: Body, p: Pose) => fk(b, p, rootY(b, p));

const mirrorX = (p: Pose, pt: { x: number; y: number }, flip: boolean) =>
  flip ? { x: 2 * p.x - pt.x, y: pt.y } : pt;
// Screen position of a hand / foot / head (respects flip). Use for props, effects and contact checks.
export const handAt = (b: Body, p: Pose, front: boolean, flip = false) => {
  const k = world(b, p);
  return mirrorX(p, front ? k.armF.hand : k.armB.hand, flip);
};
export const footAt = (b: Body, p: Pose, front: boolean, flip = false) => {
  const k = world(b, p);
  return mirrorX(p, front ? k.legF.foot : k.legB.foot, flip);
};
export const headAt = (b: Body, p: Pose, flip = false) => mirrorX(p, world(b, p).head, flip);

// A point attached to the chest, in torso coordinates (dx forward, dy down from the hip).
// Good IK targets: clasped hands, hand on heart, holding a cup in front of the body.
export const chestPoint = (b: Body, p: Pose, dx: number, dy: number, flip = false) => {
  const ry = rootY(b, p);
  const r = ((p.rot + p.lean) * Math.PI) / 180;
  const lx = dx * Math.cos(r) - dy * Math.sin(r);
  const ly = dx * Math.sin(r) + dy * Math.cos(r);
  return { x: p.x + (flip ? -1 : 1) * lx * b.S, y: ry + ly * b.S };
};

// ---------- Two-bone IK: returns {a, e} that put the hand on `target` (screen px) ----------
const DEG = 180 / Math.PI;
export const armIK = (b: Body, p: Pose, front: boolean, target: { x: number; y: number }, flip = false) => {
  const ry = rootY(b, p);
  const tx0 = flip ? 2 * p.x - target.x : target.x;
  const lx = (tx0 - p.x) / b.S,
    ly = (target.y - ry) / b.S;
  const r = (-(p.rot + p.lean) * Math.PI) / 180;
  const tx = lx * Math.cos(r) - ly * Math.sin(r);
  const ty = lx * Math.sin(r) + ly * Math.cos(r);
  const sx = front ? b.shX : -b.shX;
  const dx = tx - sx,
    dy = ty - b.shY;
  const d = Math.min(Math.hypot(dx, dy), b.ua + b.fa - 0.5); // out of reach: arm points at it, fully stretched
  const phi = Math.atan2(dx, dy) * DEG;
  const cosA = (b.ua * b.ua + d * d - b.fa * b.fa) / (2 * b.ua * Math.max(d, 1e-3));
  const cosB = (b.fa * b.fa + d * d - b.ua * b.ua) / (2 * b.fa * Math.max(d, 1e-3));
  const al = Math.acos(Math.max(-1, Math.min(1, cosA))) * DEG;
  const be = Math.acos(Math.max(-1, Math.min(1, cosB))) * DEG;
  return { a: phi - al, e: al + be };
};
// Convenience: set both angles of one arm from IK.
export const reach = (
  b: Body,
  p: Pose,
  front: boolean,
  target: { x: number; y: number },
  flip = false
): Pose => {
  const s = armIK(b, p, front, target, flip);
  return front ? { ...p, aF: s.a, eF: s.e } : { ...p, aB: s.a, eB: s.e };
};

// ---------- Walk cycle: legs, bounce, opposite arm swing ----------
// Call with the time window of the walk; outside it the character stands still at x1.
export const walk = (
  t: number,
  t0: number,
  t1: number,
  x0: number,
  x1: number,
  steps: number,
  o: { swing?: number; knee?: number; bounce?: number; armSwing?: number } = {}
): Partial<Pose> => {
  const swing = o.swing ?? 24,
    knee = o.knee ?? 24,
    bounce = o.bounce ?? 6,
    armSwing = o.armSwing ?? 0.9;
  const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  const prog = Easing.bezier(0.25, 0.3, 0.6, 1)(u);
  const s = steps * u;
  const taper = 1 - Math.min(1, Math.max(0, (s - (steps - 0.4)) / 0.4)); // last step settles
  const sw = swing * Math.sin(Math.PI * s) * taper;
  const c = Math.cos(Math.PI * s);
  return {
    x: x0 + (x1 - x0) * prog,
    lift: bounce * Math.abs(c) * taper,
    lF: sw,
    lB: -sw,
    kF: 6 + knee * Math.max(0, c) * taper,
    kB: 6 + knee * Math.max(0, -c) * taper,
    aF: -armSwing * sw + 6,
    eF: 20,
    aB: armSwing * sw + 6,
    eB: 20,
    head: 2 * Math.sin(Math.PI * s * 2) * taper,
  };
};

// ---------- Keyframed poses (good for action scenes) ----------
export type Eyes = "open" | "closed" | "smile" | "wide" | "angry" | "hurt" | "dizzy";
export type Mouth = "closed" | "smile" | "small" | "wide" | "o" | "grin" | "flat" | "wavy";
export type FaceState = {
  eyes: Eyes;
  mouth: Mouth;
  look: number;
  lookY: number;
  turn: number;
  brows?: number;
};
export const FACE: FaceState = { eyes: "open", mouth: "smile", look: 0, lookY: 0, turn: 0, brows: 0 };

export type Ease = "io" | "out" | "in" | "lin" | "back";
export type KF = Partial<Pose> & { t: number; ease?: Ease; face?: Partial<FaceState> };
const EASE: Record<Ease, (x: number) => number> = {
  io: Easing.inOut(Easing.quad),
  out: Easing.out(Easing.cubic),
  in: Easing.in(Easing.quad),
  lin: (x) => x,
  back: Easing.out(Easing.back(1.6)),
};
type Resolved = { t: number; pose: Pose; face: FaceState; ease: Ease };
// Each keyframe only lists what changes; missing fields carry over from the previous keyframe.
export const resolve = (kfs: KF[], start: Pose = REST): Resolved[] => {
  let pose = { ...start };
  let face = { ...FACE };
  return kfs.map((k) => {
    const { t, face: f, ease, ...rest } = k;
    pose = { ...pose, ...rest };
    if (f) face = { ...face, ...f };
    return { t, pose, face, ease: ease ?? "io" };
  });
};
// Pose is interpolated with the NEXT keyframe's easing; the face switches at each keyframe.
export const poseAt = (r: Resolved[], t: number): { pose: Pose; face: FaceState } => {
  if (t <= r[0].t) return r[0];
  for (let i = 0; i < r.length - 1; i++) {
    const a = r[i],
      b = r[i + 1];
    if (t < b.t) {
      const k = EASE[b.ease]((t - a.t) / (b.t - a.t));
      const pose = {} as Pose;
      (Object.keys(a.pose) as (keyof Pose)[]).forEach((key) => {
        pose[key] = a.pose[key] + (b.pose[key] - a.pose[key]) * k;
      });
      return { pose, face: a.face };
    }
  }
  return r[r.length - 1];
};

// ---------- Lip sync ----------
// words = [start, end] of each syllable in seconds RELATIVE to the voice clip start
// (get them from tools/voice_check.py peaks or from listening). Alternates wide/small shapes
// and closes the mouth at the tail of each syllable so it doesn't look frozen open.
export const mouthFromWords = (
  t: number,
  voiceStart: number,
  words: [number, number][],
  idle: Mouth = "closed"
): Mouth => {
  const u = t - voiceStart;
  for (let i = 0; i < words.length; i++) {
    const [a, b] = words[i];
    if (u >= a && u < b) {
      if ((u - a) / (b - a) > 0.78) return "small";
      return i % 2 === 0 ? "wide" : "o";
    }
  }
  return idle;
};
// Without timings: n evenly spaced syllables of `dur` seconds starting at `start`.
export const mouthFromSyllables = (t: number, start: number, n: number, dur: number): Mouth => {
  const u = (t - start) / dur;
  if (u < 0 || u >= n) return "closed";
  return u - Math.floor(u) > 0.72 ? "closed" : Math.floor(u) % 2 === 0 ? "small" : "wide";
};

// ======================================================================================
// Drawing
// ======================================================================================
type Pt = [number, number];
const dir = (deg: number): Pt => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const f = (p: Pt) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;

// Quadratic curve through p0 -> p1 (elbow/knee) -> p2, split at p1 so the two halves can have
// different colours (sleeve / skin). Control point C = 2*p1 - (p0+p2)/2 makes the curve pass
// exactly through p1. soft = 0 gives a sharp joint, 1 a smooth rubber-hose bend.
export const Hose: React.FC<{
  p0: Pt;
  p1: Pt;
  p2: Pt;
  w1: number;
  w2: number;
  c1: string;
  c2: string;
  soft?: number;
}> = ({ p0, p1, p2, w1, w2, c1, c2, soft = 1 }) => {
  const C: Pt = [2 * p1[0] - (p0[0] + p2[0]) / 2, 2 * p1[1] - (p0[1] + p2[1]) / 2];
  const q1 = mid(p0, C),
    q2 = mid(C, p2);
  const k1: Pt = [p1[0] + (q1[0] - p1[0]) * soft, p1[1] + (q1[1] - p1[1]) * soft];
  const k2: Pt = [p1[0] + (q2[0] - p1[0]) * soft, p1[1] + (q2[1] - p1[1]) * soft];
  const up = `M ${f(p0)} Q ${f(k1)} ${f(p1)}`;
  const lo = `M ${f(p1)} Q ${f(k2)} ${f(p2)}`;
  return (
    <>
      <path d={up} stroke={INK} strokeWidth={w1 + OW * 2} fill="none" strokeLinecap="round" />
      <path d={lo} stroke={INK} strokeWidth={w2 + OW * 2} fill="none" strokeLinecap="round" />
      <path d={lo} stroke={c2} strokeWidth={w2} fill="none" strokeLinecap="round" />
      <path d={up} stroke={c1} strokeWidth={w1} fill="none" strokeLinecap="round" />
    </>
  );
};
const Stub: React.FC<{ p0: Pt; p1: Pt; w: number; c: string }> = ({ p0, p1, w, c }) => (
  <>
    <path d={`M ${f(p0)} L ${f(p1)}`} stroke={INK} strokeWidth={w + OW * 2} strokeLinecap="round" />
    <path d={`M ${f(p0)} L ${f(p1)}`} stroke={c} strokeWidth={w} strokeLinecap="round" />
  </>
);

export type Colors = {
  skin: string;
  skinDark: string;
  top: string;
  topDark: string;
  bottom: string;
  bottomDark: string;
  shoe: string;
  shoeDark: string;
  hair: string;
  hairDark: string;
  accent: string;
};
export type HeadProps = { c: Colors; fs: FaceState; blink: boolean; t: number; b: Body };
export type CharacterDesign = {
  name: string;
  body: Body;
  colors: Colors;
  sleeve: number; // short sleeve length in px; 0 = long sleeves (whole arm in top colour)
  legs: "shorts" | "pants" | "skirt";
  Head: React.FC<HeadProps>; // drawn around (0,0) = head centre, facing right
  Torso: React.FC<{ c: Colors; b: Body }>; // drawn in hip coordinates (hip at 0,0, shoulders at y = b.shY)
  Foot?: React.FC<{ c: Colors; back: boolean; b: Body }>; // drawn in shin coordinates, sole near y = b.sh + 12
};

export type HandShape = "rest" | "point" | "open" | "grip" | "fist";
// Hand in forearm coordinates (+y runs along the forearm).
const Hand: React.FC<{ b: Body; shape: HandShape; skin: string }> = ({ b, shape, skin }) => {
  const h = b.hand;
  if (shape === "point")
    return (
      <g>
        <rect x={-4.5} y={2} width={9} height={30} rx={4.5} fill={skin} stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={0} rx={h * 0.9} ry={h * 0.95} fill={skin} stroke={INK} strokeWidth={OW - 1} />
      </g>
    );
  if (shape === "open")
    return (
      <g>
        <ellipse cx={0} cy={6} rx={h * 0.8} ry={h * 1.35} fill={skin} stroke={INK} strokeWidth={OW - 1} />
        <ellipse
          cx={h * 0.85}
          cy={-2}
          rx={4.5}
          ry={8}
          transform={`rotate(-30 ${h * 0.85} -2)`}
          fill={skin}
          stroke={INK}
          strokeWidth={3.5}
        />
      </g>
    );
  if (shape === "grip" || shape === "fist")
    return (
      <g>
        <circle
          cx={0}
          cy={4}
          r={shape === "fist" ? h * 1.25 : h * 1.05}
          fill={skin}
          stroke={INK}
          strokeWidth={OW - 1}
        />
        <path
          d={`M -6 ${h * 0.6} Q 0 ${h * 1.2} 8 ${h * 0.5}`}
          stroke={INK}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  return <ellipse cx={0} cy={2} rx={h * 0.85} ry={h * 1.2} fill={skin} stroke={INK} strokeWidth={OW - 1} />;
};

const Arm: React.FC<{
  d: CharacterDesign;
  sx: number;
  a: number;
  e: number;
  shape: HandShape;
  back?: boolean;
}> = ({ d, sx, a, e, shape, back }) => {
  const { body: b, colors: c } = d;
  const top = back ? c.topDark : c.top;
  const skin = back ? c.skinDark : c.skin;
  const s0: Pt = [sx, b.shY];
  const el = add(s0, dir(a), b.ua);
  const wr = add(el, dir(a + e), b.fa - 8);
  const hand = add(el, dir(a + e), b.fa);
  const long = d.sleeve <= 0;
  return (
    <g>
      <Hose
        p0={s0}
        p1={el}
        p2={wr}
        w1={long ? 28 : 22}
        w2={long ? 24 : 20}
        c1={long ? top : skin}
        c2={long ? top : skin}
      />
      {!long && <Stub p0={s0} p1={add(s0, dir(a), d.sleeve)} w={30} c={top} />}
      <g transform={`translate(${f(hand)}) rotate(${-(a + e)})`}>
        <Hand b={b} shape={shape} skin={skin} />
      </g>
    </g>
  );
};

const DefaultFoot: React.FC<{ c: Colors; back: boolean; b: Body }> = ({ c, back, b }) => {
  const sh = b.sh;
  const shoe = back ? c.shoeDark : c.shoe;
  return (
    <g>
      <path
        d={`M -12 ${sh + 12} Q -14 ${sh - 8} 2 ${sh - 10} Q 18 ${sh - 10} 28 ${sh} Q 36 ${sh + 6} 32 ${sh + 12} Z`}
        fill={shoe}
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <path d={`M -12 ${sh + 13} H 32`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

const Leg: React.FC<{ d: CharacterDesign; hx: number; a: number; k: number; back?: boolean }> = ({
  d,
  hx,
  a,
  k,
  back,
}) => {
  const { body: b, colors: c } = d;
  const skin = back ? c.skinDark : c.skin;
  const bot = back ? c.bottomDark : c.bottom;
  const h0: Pt = [hx, 0];
  const kn = add(h0, dir(a), b.th);
  const an = add(kn, dir(a - k), b.sh - 6);
  const Foot = d.Foot ?? DefaultFoot;
  const pants = d.legs === "pants";
  return (
    <g>
      <Hose
        p0={h0}
        p1={kn}
        p2={an}
        w1={pants ? 30 : 24}
        w2={pants ? 28 : 22}
        c1={pants ? bot : skin}
        c2={pants ? bot : skin}
      />
      {d.legs === "shorts" && <Stub p0={h0} p1={add(h0, dir(a), 22)} w={40} c={bot} />}
      <g transform={`translate(${f(kn)}) rotate(${-a + k})`}>
        <Foot c={c} back={!!back} b={b} />
      </g>
    </g>
  );
};

// ---------- Shared face parts for your Head components ----------
export const Eye: React.FC<{
  cx: number;
  cy: number;
  fs: FaceState;
  blink: boolean;
  t: number;
  left?: boolean;
}> = ({ cx, cy, fs, blink, t, left }) => {
  const w = 13;
  const { eyes } = fs;
  if (eyes === "closed" || ((eyes === "open" || eyes === "wide") && blink))
    return (
      <path
        d={`M ${cx - w} ${cy} Q ${cx} ${cy + w * 0.8} ${cx + w} ${cy}`}
        stroke={INK}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
    );
  if (eyes === "smile")
    return (
      <path
        d={`M ${cx - w} ${cy + 3} Q ${cx} ${cy - w * 0.9} ${cx + w} ${cy + 3}`}
        stroke={INK}
        strokeWidth={5.5}
        fill="none"
        strokeLinecap="round"
      />
    );
  if (eyes === "hurt") {
    const s = left ? 1 : -1;
    return (
      <path
        d={`M ${cx - 12 * s} ${cy - 11} L ${cx + 10 * s} ${cy} L ${cx - 12 * s} ${cy + 11}`}
        stroke={INK}
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  if (eyes === "dizzy") {
    let d = "";
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * 2.4 * Math.PI * 2 + t * 9,
        rr = (i / 36) * 16;
      d += `${i ? "L" : "M"} ${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `;
    }
    return <path d={d} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  }
  const ry = eyes === "wide" ? 19 : 16;
  const rx = eyes === "wide" ? w : w * 0.9;
  return (
    <g transform={`translate(${cx + fs.look * 4} ${cy + fs.lookY * 4})`}>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={INK} />
      <circle cx={-3 + fs.look} cy={-ry * 0.42} r={eyes === "wide" ? 6 : 5} fill="#fff" />
      <circle cx={4} cy={ry * 0.4} r={2.4} fill="#fff" />
    </g>
  );
};
// brows: -1 sad/worried, 0 none, 1 angry/determined
export const Brows: React.FC<{ e1: number; e2: number; y: number; k: number; color?: string }> = ({
  e1,
  e2,
  y,
  k,
  color = INK,
}) => {
  if (!k) return null;
  const d = 10 * k;
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round">
      <line x1={e1 - 14} y1={y - d} x2={e1 + 12} y2={y + d * 0.3} />
      <line x1={e2 - 12} y1={y + d * 0.3} x2={e2 + 14} y2={y - d} />
    </g>
  );
};
export const MouthShape: React.FC<{ x: number; y: number; m: Mouth }> = ({ x, y, m }) => {
  switch (m) {
    case "small":
      return <ellipse cx={x} cy={y + 3} rx={9} ry={6.5} fill="#9C2A2A" stroke={INK} strokeWidth={4} />;
    case "o":
      return <ellipse cx={x} cy={y + 5} rx={7.5} ry={10} fill="#9C2A2A" stroke={INK} strokeWidth={4} />;
    case "wide":
      return (
        <g>
          <path
            d={`M ${x - 14} ${y - 2} Q ${x} ${y + 27} ${x + 14} ${y - 2} Z`}
            fill="#9C2A2A"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <ellipse cx={x} cy={y + 12} rx={6} ry={4} fill="#FF8787" />
        </g>
      );
    case "grin":
      return (
        <g>
          <path
            d={`M ${x - 18} ${y - 4} Q ${x} ${y + 24} ${x + 18} ${y - 4} Z`}
            fill="#9C2A2A"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <path
            d={`M ${x - 14} ${y - 2} L ${x + 14} ${y - 2} L ${x + 12} ${y + 4} L ${x - 12} ${y + 4} Z`}
            fill="#fff"
          />
        </g>
      );
    case "smile":
      return (
        <path
          d={`M ${x - 15} ${y - 2} Q ${x} ${y + 13} ${x + 15} ${y - 2}`}
          stroke={INK}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
      );
    case "flat":
      return (
        <path
          d={`M ${x - 12} ${y + 2} L ${x + 12} ${y}`}
          stroke={INK}
          strokeWidth={5}
          strokeLinecap="round"
        />
      );
    case "wavy":
      return (
        <path
          d={`M ${x - 16} ${y} Q ${x - 8} ${y - 8} ${x} ${y} Q ${x + 8} ${y + 8} ${x + 16} ${y}`}
          stroke={INK}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
      );
    default:
      return (
        <path
          d={`M ${x - 9} ${y} Q ${x} ${y + 6} ${x + 9} ${y}`}
          stroke={INK}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
        />
      );
  }
};
export const Blush: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <ellipse cx={x} cy={y} rx={14} ry={8} fill="#FF8FA3" opacity={0.6} />
);

// ---------- The character ----------
export type CharacterProps = {
  d: CharacterDesign;
  pose: Pose;
  fs: FaceState;
  t: number;
  blinkOffset?: number;
  handF?: HandShape;
  handB?: HandShape;
  flip?: boolean;
  // Drawn between the body and the front arm, in SCREEN coordinates: props held in the hands.
  mid?: React.ReactNode;
  shadow?: boolean;
};
export const Character: React.FC<CharacterProps> = ({
  d,
  pose: p,
  fs,
  t,
  blinkOffset = 0,
  handF = "rest",
  handB = "rest",
  flip,
  mid,
  shadow = true,
}) => {
  const b = d.body;
  const y = rootY(b, p);
  const blink = (t + blinkOffset) % 2.9 < 0.09; // blink every ~3 s for ~3 frames
  const mirror = flip ? `translate(${p.x} 0) scale(-1 1) translate(${-p.x} 0)` : "";
  const place = `${mirror} translate(${p.x} ${y}) scale(${b.S}) rotate(${p.rot})`;
  const Head = d.Head,
    Torso = d.Torso;
  return (
    <g>
      {shadow && <ellipse cx={p.x} cy={GROUND + 6} rx={74 * b.S} ry={14} fill="#000" opacity={0.15} />}
      <g transform={place}>
        <Leg d={d} hx={-b.hipX} a={p.lB} k={p.kB} back />
        <g transform={`rotate(${p.lean})`}>
          <Arm d={d} sx={-b.shX} a={p.aB} e={p.eB} shape={handB} back />
        </g>
        <Leg d={d} hx={b.hipX} a={p.lF} k={p.kF} />
        <g transform={`rotate(${p.lean})`}>
          <Torso c={d.colors} b={b} />
          <g transform={`translate(0 ${b.neckY}) rotate(${p.head}) translate(0 ${-b.headOff})`}>
            <Head c={d.colors} fs={fs} blink={blink} t={t} b={b} />
          </g>
        </g>
      </g>
      {mid}
      <g transform={place}>
        <g transform={`rotate(${p.lean})`}>
          <Arm d={d} sx={b.shX} a={p.aF} e={p.eF} shape={handF} />
        </g>
      </g>
    </g>
  );
};
