import React, {useId} from 'react';
import {INK, OW, shade} from '../style';

// ======================================================================================
// BASE OBJECT: Person (front view, picture-book style)
// Origin = point between the feet on the ground. y grows downward (SVG). Scale with `s`.
// Everything is a parameter, so a script "uplifts" this base into a pilot, a miner, a kid...
// by passing a spec (see presets.ts). Generic people only: never a real person's likeness.
// ======================================================================================

export type Build = 'kid' | 'teen' | 'adult' | 'elder';
export type Hair = 'short' | 'side' | 'curly' | 'bob' | 'pigtails' | 'bun' | 'long' | 'bald' | 'none';
export type Facial = 'none' | 'mustache' | 'beard' | 'stubble';
export type Hat = 'none' | 'pilotCap' | 'captainCap' | 'hardhat' | 'beanie' | 'fieldCap' | 'bowler' | 'sunhat' | 'spaceHelmet' | 'diveMask' | 'hood';
export type Outfit = 'jacket' | 'uniform' | 'shirt' | 'labcoat' | 'coat' | 'overalls' | 'spacesuit' | 'wetsuit' | 'dress' | 'tshirt' | 'parka' | 'sweater';
export type Expr = 'happy' | 'smile' | 'calm' | 'worried' | 'surprised' | 'determined' | 'sad' | 'scared' | 'talk';
export type Prop = 'none' | 'paper' | 'lantern' | 'flask' | 'flashlight' | 'clipboard' | 'wrench' | 'phone';
export type ArmPose = {a: number; e: number}; // a: shoulder angle from straight down, + = outward/up. e: elbow, + = further outward/up, - = inward across body

export type PersonSpec = {
  build?: Build;
  skin?: string;
  hair?: Hair; hairColor?: string;
  facial?: Facial; facialColor?: string;
  hat?: Hat; hatColor?: string;
  outfit?: Outfit; top?: string; bottom?: string; accent?: string; shoes?: string;
  tie?: boolean; scarf?: string; belt?: string; stripes?: boolean; // reflective stripes / cuff stripes
  glasses?: boolean;
  dirt?: number; // 0..1 dust/soot smudges (miners, rescuers)
  chubby?: number; // 0..1
};
export type PersonProps = PersonSpec & {
  x?: number; y?: number; s?: number; flip?: boolean;
  expr?: Expr; look?: number; // look: -1..1 shifts face features (simple head turn)
  armL?: ArmPose; armR?: ArmPose; // L = screen-left arm
  holdL?: Prop; holdR?: Prop;
  legSpread?: number; // px between feet
  blink?: boolean; mouthOpen?: number; // 0..1 for talking
  shadow?: boolean; lampOn?: boolean;
};

type Dims = {R: number; leg: number; torso: number; sh: number; hip: number; ua: number; fa: number; armW: number; legW: number; neck: number};
const DIMS: Record<Build, Dims> = {
  kid: {R: 76, leg: 80, torso: 108, sh: 44, hip: 40, ua: 50, fa: 46, armW: 24, legW: 26, neck: 6},
  teen: {R: 70, leg: 112, torso: 132, sh: 52, hip: 44, ua: 64, fa: 58, armW: 26, legW: 30, neck: 8},
  adult: {R: 74, leg: 136, torso: 150, sh: 64, hip: 52, ua: 76, fa: 70, armW: 30, legW: 36, neck: 10},
  elder: {R: 74, leg: 128, torso: 150, sh: 64, hip: 58, ua: 74, fa: 68, armW: 30, legW: 36, neck: 8},
};

export const personHeight = (b: Build = 'adult') => { const d = DIMS[b]; return d.leg + d.torso + d.neck + d.R * 2 + 14; };

const P = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const rad = (d: number) => (d * Math.PI) / 180;

// arm endpoint helpers (side s: -1 screen-left, +1 screen-right)
const armPts = (sx: number, sy: number, s: number, pose: ArmPose, ua: number, fa: number) => {
  const a1 = rad(pose.a), a2 = rad(pose.a + pose.e);
  const el = [sx + s * Math.sin(a1) * ua, sy + Math.cos(a1) * ua];
  const ha = [el[0] + s * Math.sin(a2) * fa, el[1] + Math.cos(a2) * fa];
  return {el, ha, ang: pose.a + pose.e};
};

const Hose: React.FC<{p0: number[]; p1: number[]; p2: number[]; w: number; c: string; c2?: string}> = ({p0, p1, p2, w, c, c2}) => {
  const C = [2 * p1[0] - (p0[0] + p2[0]) / 2, 2 * p1[1] - (p0[1] + p2[1]) / 2];
  const k1 = [(p0[0] + C[0]) / 2 * 0.5 + p1[0] * 0.5, (p0[1] + C[1]) / 2 * 0.5 + p1[1] * 0.5];
  const k2 = [(C[0] + p2[0]) / 2 * 0.5 + p1[0] * 0.5, (C[1] + p2[1]) / 2 * 0.5 + p1[1] * 0.5];
  const d = `M ${P(p0[0], p0[1])} Q ${P(k1[0], k1[1])} ${P(p1[0], p1[1])} Q ${P(k2[0], k2[1])} ${P(p2[0], p2[1])}`;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + OW * 2} />
      <path d={d} stroke={c} strokeWidth={w} />
      {c2 && <path d={d} stroke={c2} strokeWidth={w * 0.35} transform={`translate(${w * 0.22} 0)`} opacity={0.55} />}
    </g>
  );
};

// ---------------- hand-held props (drawn at hand, in hand-local coords) ----------------
const PropShape: React.FC<{p: Prop; lampOn?: boolean}> = ({p, lampOn}) => {
  switch (p) {
    case 'paper': return <g><rect x={-30} y={-6} width={60} height={34} rx={4} fill="#fbf6ea" stroke={INK} strokeWidth={4} /><path d="M -20 4 H 18 M -20 14 H 10" stroke="#c8b9a0" strokeWidth={4} strokeLinecap="round" /></g>;
    case 'clipboard': return <g><rect x={-30} y={-10} width={60} height={78} rx={6} fill="#a9784f" stroke={INK} strokeWidth={4} /><rect x={-22} y={2} width={44} height={58} fill="#fbf6ea" /><rect x={-12} y={-16} width={24} height={12} rx={3} fill="#cfd3d8" stroke={INK} strokeWidth={3} /><path d="M -14 16 H 14 M -14 28 H 10 M -14 40 H 14" stroke="#c8b9a0" strokeWidth={4} /></g>;
    case 'lantern': return <g><path d="M -4 -2 V -18 M 4 -2 V -18" stroke={INK} strokeWidth={4} /><rect x={-18} y={-2} width={36} height={8} rx={2} fill="#4a3a30" stroke={INK} strokeWidth={3} /><rect x={-15} y={6} width={30} height={40} rx={6} fill={lampOn ? '#ffe28a' : '#f3d58a'} stroke={INK} strokeWidth={4} /><rect x={-18} y={44} width={36} height={8} rx={2} fill="#4a3a30" stroke={INK} strokeWidth={3} />{lampOn && <circle cx={0} cy={26} r={46} fill="#ffe7a0" opacity={0.28} />}</g>;
    case 'flask': return <g><path d="M -7 -14 H 7 V 6 L 26 44 Q 28 52 20 52 H -20 Q -28 52 -26 44 L -7 6 Z" fill="#e8f4f6" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M -17 32 L 17 32 L 22 44 Q 23 48 18 48 H -18 Q -23 48 -22 44 Z" fill="#7ac4a0" /></g>;
    case 'flashlight': return <g><rect x={-9} y={-4} width={18} height={44} rx={5} fill="#3e4a57" stroke={INK} strokeWidth={4} /><path d="M -14 40 H 14 L 11 54 H -11 Z" fill="#cfd6de" stroke={INK} strokeWidth={4} strokeLinejoin="round" />{lampOn && <path d="M -12 56 L -80 220 L 80 220 L 12 56 Z" fill="#fff2b0" opacity={0.25} />}</g>;
    case 'wrench': return <g><rect x={-6} y={-2} width={12} height={56} rx={5} fill="#b8c0c8" stroke={INK} strokeWidth={4} /><path d="M -16 54 A 16 16 0 1 0 16 54 L 8 54 L 8 64 L -8 64 L -8 54 Z" fill="#b8c0c8" stroke={INK} strokeWidth={4} /></g>;
    case 'phone': return <g><rect x={-13} y={-6} width={26} height={44} rx={5} fill="#2b2f36" stroke={INK} strokeWidth={4} /><rect x={-9} y={-1} width={18} height={30} rx={2} fill="#7fb3d5" /></g>;
    default: return null;
  }
};

// ---------------- face ----------------
const Eyes: React.FC<{R: number; cx: number; cy: number; expr: Expr; blink?: boolean}> = ({R, cx, cy, expr, blink}) => {
  const dx = R * 0.36, rx = R * 0.2, ry = R * 0.23;
  const one = (x: number, side: number) => {
    if (blink || expr === 'happy') {
      return <path key={side} d={`M ${P(x - rx, cy + 2)} Q ${P(x, cy - ry * 1.1)} ${P(x + rx, cy + 2)}`} stroke={INK} strokeWidth={OW} fill="none" strokeLinecap="round" />;
    }
    const big = expr === 'surprised' || expr === 'scared' ? 1.12 : 1;
    const ir = (expr === 'surprised' || expr === 'scared' ? 0.09 : 0.125) * R;
    const lookY = expr === 'sad' ? ir * 0.4 : 0;
    return (
      <g key={side}>
        <ellipse cx={x} cy={cy} rx={rx * big} ry={ry * big} fill="#fff" stroke={INK} strokeWidth={OW * 0.8} />
        <circle cx={x} cy={cy + lookY} r={ir} fill="#4a3328" />
        <circle cx={x} cy={cy + lookY} r={ir * 0.62} fill="#7a5a48" />
        <circle cx={x} cy={cy + lookY} r={ir * 0.36} fill="#24170f" />
        <circle cx={x - ir * 0.35} cy={cy + lookY - ir * 0.4} r={ir * 0.28} fill="#fff" />
        {expr === 'determined' && <path d={`M ${P(x - rx * 1.1, cy - ry * 0.55)} L ${P(x + rx * 1.1, cy - ry * 0.55)}`} stroke={INK} strokeWidth={OW * 0.8} transform={`rotate(${side * 14} ${x} ${cy})`} />}
      </g>
    );
  };
  return <>{one(cx - dx, -1)}{one(cx + dx, 1)}</>;
};

const Brows: React.FC<{R: number; cx: number; cy: number; expr: Expr; color: string}> = ({R, cx, cy, expr, color}) => {
  const dx = R * 0.36, y = cy - R * 0.36, w = R * 0.17;
  // tilt: + = inner end up (worried/sad), - = inner end down (determined)
  const tilt = expr === 'worried' || expr === 'sad' || expr === 'scared' ? 0.5 : expr === 'determined' ? -0.55 : 0;
  const lift = expr === 'surprised' ? -R * 0.1 : 0;
  return (
    <g stroke={color} strokeWidth={OW * 1.05} strokeLinecap="round" fill="none">
      <path d={`M ${P(cx - dx - w, y + lift + tilt * 6)} Q ${P(cx - dx, y + lift - 6)} ${P(cx - dx + w, y + lift - tilt * 8)}`} />
      <path d={`M ${P(cx + dx - w, y + lift - tilt * 8)} Q ${P(cx + dx, y + lift - 6)} ${P(cx + dx + w, y + lift + tilt * 6)}`} />
    </g>
  );
};

const Mouth: React.FC<{R: number; cx: number; cy: number; expr: Expr; open?: number}> = ({R, cx, cy, expr, open}) => {
  const w = R * 0.2;
  const o = open ?? (expr === 'happy' || expr === 'talk' ? 1 : expr === 'surprised' || expr === 'scared' ? 0.8 : 0);
  if (expr === 'surprised' || expr === 'scared') return <ellipse cx={cx} cy={cy + 4} rx={w * 0.55} ry={w * 0.45 + o * w * 0.35} fill="#8e2b2b" stroke={INK} strokeWidth={OW * 0.8} />;
  if (o > 0.05) {
    const h = w * (0.5 + 0.7 * o);
    return (
      <g>
        <path d={`M ${P(cx - w, cy)} Q ${P(cx, cy + h * 1.8)} ${P(cx + w, cy)} Z`} fill="#8e2b2b" stroke={INK} strokeWidth={OW * 0.8} strokeLinejoin="round" />
        <path d={`M ${P(cx - w * 0.5, cy + h * 0.65)} Q ${P(cx, cy + h * 0.35)} ${P(cx + w * 0.5, cy + h * 0.65)} Q ${P(cx, cy + h * 0.95)} ${P(cx - w * 0.5, cy + h * 0.65)}`} fill="#e86a72" />
      </g>
    );
  }
  if (expr === 'sad' || expr === 'worried') return <path d={`M ${P(cx - w * 0.7, cy + 8)} Q ${P(cx, cy - 2)} ${P(cx + w * 0.7, cy + 8)}`} stroke={INK} strokeWidth={OW} fill="none" strokeLinecap="round" />;
  if (expr === 'determined' || expr === 'calm') return <path d={`M ${P(cx - w * 0.6, cy + 3)} Q ${P(cx, cy + 7)} ${P(cx + w * 0.6, cy + 3)}`} stroke={INK} strokeWidth={OW} fill="none" strokeLinecap="round" />;
  return <path d={`M ${P(cx - w * 0.8, cy)} Q ${P(cx, cy + w * 0.9)} ${P(cx + w * 0.8, cy)}`} stroke={INK} strokeWidth={OW} fill="none" strokeLinecap="round" />;
};

// ---------------- hair: back layer (behind head) + front layer ----------------
const HairBack: React.FC<{R: number; hy: number; style: Hair; c: string; hatted: boolean}> = ({R, hy, style, c, hatted}) => {
  const st = {fill: c, stroke: INK, strokeWidth: OW, strokeLinejoin: 'round' as const};
  if (style === 'bob' || style === 'pigtails') {
    return <path d={`M ${P(-R * 1.08, hy)} Q ${P(-R * 1.18, hy + R * 0.9)} ${P(-R * 0.7, hy + R * 0.95)} L ${P(R * 0.7, hy + R * 0.95)} Q ${P(R * 1.18, hy + R * 0.9)} ${P(R * 1.08, hy)} Q ${P(R, hy - R * 1.15)} ${P(0, hy - R * 1.12)} Q ${P(-R, hy - R * 1.15)} ${P(-R * 1.08, hy)} Z`} {...st} />;
  }
  if (style === 'long') {
    return <path d={`M ${P(-R * 1.08, hy - R * 0.1)} Q ${P(-R * 1.3, hy + R * 1.6)} ${P(-R * 0.9, hy + R * 1.9)} L ${P(R * 0.9, hy + R * 1.9)} Q ${P(R * 1.3, hy + R * 1.6)} ${P(R * 1.08, hy - R * 0.1)} Q ${P(R, hy - R * 1.15)} ${P(0, hy - R * 1.12)} Q ${P(-R, hy - R * 1.15)} ${P(-R * 1.08, hy - R * 0.1)} Z`} {...st} />;
  }
  if (style === 'bun' && !hatted) return <circle cx={0} cy={hy - R * 1.05} r={R * 0.38} {...st} />;
  return null;
};

const HairFront: React.FC<{R: number; hy: number; style: Hair; c: string; hatted: boolean}> = ({R, hy, style, c, hatted}) => {
  const st = {fill: c, stroke: INK, strokeWidth: OW, strokeLinejoin: 'round' as const};
  const dk = shade(c, 0.82);
  if (style === 'none') return null;
  // side tufts only (under a hat or bald)
  const tufts = (
    <g>
      <path d={`M ${P(-R * 0.98, hy - R * 0.35)} Q ${P(-R * 1.16, hy - R * 0.05)} ${P(-R * 0.98, hy + R * 0.28)} Q ${P(-R * 0.84, hy - R * 0.02)} ${P(-R * 0.86, hy - R * 0.4)} Z`} {...st} />
      <path d={`M ${P(R * 0.98, hy - R * 0.35)} Q ${P(R * 1.16, hy - R * 0.05)} ${P(R * 0.98, hy + R * 0.28)} Q ${P(R * 0.84, hy - R * 0.02)} ${P(R * 0.86, hy - R * 0.4)} Z`} {...st} />
    </g>
  );
  if (style === 'bald') return tufts;
  if (hatted) {
    if (style === 'pigtails') return <g>{tufts}<Pigtails R={R} hy={hy} c={c} /></g>;
    return tufts;
  }
  if (style === 'curly') {
    const bumps: string[] = [];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (i / n) * Math.PI;
      bumps.push(P(Math.cos(a) * R * 1.06, hy - R * 0.12 + Math.sin(a) * R * 1.08));
    }
    let d = `M ${P(-R * 1.04, hy + R * 0.1)} `;
    for (let i = 0; i < bumps.length; i++) d += `Q ${P(Math.cos(Math.PI + ((i - 0.5) / n) * Math.PI) * R * 1.32, hy - R * 0.12 + Math.sin(Math.PI + ((i - 0.5) / n) * Math.PI) * R * 1.32)} ${bumps[i]} `;
    d += `L ${P(R * 1.04, hy + R * 0.1)} Q ${P(R * 0.8, hy - R * 0.5)} ${P(0, hy - R * 0.55)} Q ${P(-R * 0.8, hy - R * 0.5)} ${P(-R * 1.04, hy + R * 0.1)} Z`;
    return <path d={d} {...st} />;
  }
  // cap of hair with bangs
  const sidePart = style === 'side';
  const bangs = style === 'bob' || style === 'pigtails' || style === 'long'
    ? `Q ${P(R * 0.6, hy - R * 0.25)} ${P(R * 0.35, hy - R * 0.52)} Q ${P(R * 0.15, hy - R * 0.25)} ${P(-R * 0.1, hy - R * 0.48)} Q ${P(-R * 0.35, hy - R * 0.22)} ${P(-R * 0.6, hy - R * 0.42)}`
    : sidePart
      ? `Q ${P(R * 0.5, hy - R * 0.62)} ${P(R * 0.1, hy - R * 0.6)} Q ${P(-R * 0.45, hy - R * 0.5)} ${P(-R * 0.7, hy - R * 0.28)}`
      : `Q ${P(R * 0.55, hy - R * 0.5)} ${P(R * 0.2, hy - R * 0.55)} Q ${P(-R * 0.2, hy - R * 0.42)} ${P(-R * 0.55, hy - R * 0.5)}`;
  const d = `M ${P(-R * 1.02, hy + R * 0.12)} Q ${P(-R * 1.12, hy - R * 1.0)} ${P(0, hy - R * 1.1)} Q ${P(R * 1.12, hy - R * 1.0)} ${P(R * 1.02, hy + R * 0.12)} ${bangs} Q ${P(-R * 0.9, hy - R * 0.3)} ${P(-R * 1.02, hy + R * 0.12)} Z`;
  return (
    <g>
      <path d={d} {...st} />
      <path d={`M ${P(-R * 0.55, hy - R * 0.9)} Q ${P(-R * 0.2, hy - R * 1.0)} ${P(R * 0.15, hy - R * 0.95)}`} stroke={shade(c, 1.35)} strokeWidth={OW} fill="none" strokeLinecap="round" opacity={0.7} />
      {sidePart && <path d={`M ${P(R * 0.25, hy - R * 1.05)} Q ${P(R * 0.2, hy - R * 0.8)} ${P(R * 0.1, hy - R * 0.62)}`} stroke={dk} strokeWidth={OW * 0.8} fill="none" />}
      {style === 'pigtails' && <Pigtails R={R} hy={hy} c={c} />}
    </g>
  );
};
const Pigtails: React.FC<{R: number; hy: number; c: string}> = ({R, hy, c}) => (
  <g fill={c} stroke={INK} strokeWidth={OW} strokeLinejoin="round">
    {[-1, 1].map((s) => (
      <g key={s}>
        <path d={`M ${P(s * R * 0.95, hy + R * 0.25)} Q ${P(s * R * 1.45, hy + R * 0.55)} ${P(s * R * 1.2, hy + R * 1.25)} Q ${P(s * R * 1.0, hy + R * 0.9)} ${P(s * R * 0.85, hy + R * 0.55)} Z`} />
        <circle cx={s * R * 0.98} cy={hy + R * 0.38} r={R * 0.08} fill="#3fb6a8" />
      </g>
    ))}
  </g>
);

const FacialHair: React.FC<{R: number; cx: number; cy: number; kind: Facial; c: string}> = ({R, cx, cy, kind, c}) => {
  const st = {fill: c, stroke: INK, strokeWidth: OW * 0.9, strokeLinejoin: 'round' as const};
  if (kind === 'mustache') {
    return <path d={`M ${P(cx, cy - R * 0.04)} Q ${P(cx - R * 0.25, cy - R * 0.16)} ${P(cx - R * 0.42, cy + R * 0.02)} Q ${P(cx - R * 0.3, cy + R * 0.12)} ${P(cx - R * 0.14, cy + R * 0.06)} Q ${P(cx, cy + R * 0.1)} ${P(cx + R * 0.14, cy + R * 0.06)} Q ${P(cx + R * 0.3, cy + R * 0.12)} ${P(cx + R * 0.42, cy + R * 0.02)} Q ${P(cx + R * 0.25, cy - R * 0.16)} ${P(cx, cy - R * 0.04)} Z`} {...st} />;
  }
  if (kind === 'beard') {
    return <path d={`M ${P(cx - R * 0.92, cy - R * 0.35)} Q ${P(cx - R * 0.85, cy + R * 0.7)} ${P(cx, cy + R * 0.78)} Q ${P(cx + R * 0.85, cy + R * 0.7)} ${P(cx + R * 0.92, cy - R * 0.35)} Q ${P(cx + R * 0.6, cy + R * 0.25)} ${P(cx + R * 0.3, cy + R * 0.1)} Q ${P(cx, cy + R * 0.42)} ${P(cx - R * 0.3, cy + R * 0.1)} Q ${P(cx - R * 0.6, cy + R * 0.25)} ${P(cx - R * 0.92, cy - R * 0.35)} Z`} {...st} />;
  }
  if (kind === 'stubble') {
    return <path d={`M ${P(cx - R * 0.78, cy - R * 0.1)} Q ${P(cx - R * 0.6, cy + R * 0.6)} ${P(cx, cy + R * 0.66)} Q ${P(cx + R * 0.6, cy + R * 0.6)} ${P(cx + R * 0.78, cy - R * 0.1)} Q ${P(cx + R * 0.4, cy + R * 0.32)} ${P(cx, cy + R * 0.3)} Q ${P(cx - R * 0.4, cy + R * 0.32)} ${P(cx - R * 0.78, cy - R * 0.1)} Z`} fill={c} opacity={0.22} />;
  }
  return null;
};

// ---------------- hats ----------------
const HatShape: React.FC<{R: number; hy: number; hat: Hat; c: string; lampOn?: boolean}> = ({R, hy, hat, c, lampOn}) => {
  const st = (fill: string) => ({fill, stroke: INK, strokeWidth: OW, strokeLinejoin: 'round' as const});
  const top = hy - R * 0.55;
  switch (hat) {
    case 'pilotCap':
    case 'captainCap': {
      const crown = hat === 'captainCap' ? '#f6f3ec' : c;
      const band = hat === 'captainCap' ? c : shade(c, 0.75);
      return (
        <g>
          <path d={`M ${P(-R * 1.0, top + 6)} Q ${P(-R * 1.25, top - R * 0.55)} ${P(0, top - R * 0.62)} Q ${P(R * 1.25, top - R * 0.55)} ${P(R * 1.0, top + 6)} Z`} {...st(crown)} />
          <path d={`M ${P(-R * 0.98, top - 4)} H ${(R * 0.98).toFixed(1)} V ${(top + R * 0.22).toFixed(1)} H ${(-R * 0.98).toFixed(1)} Z`} {...st(band)} />
          <path d={`M ${P(-R * 0.9, top + R * 0.2)} Q ${P(0, top + R * 0.5)} ${P(R * 0.9, top + R * 0.2)} Z`} {...st('#262a33')} />
          <path d={`M ${P(-R * 0.98, top + R * 0.04)} H ${(R * 0.98).toFixed(1)}`} stroke="#e0a93a" strokeWidth={OW * 0.9} />
          <circle cx={0} cy={top - R * 0.18} r={R * 0.14} {...st('#f0bd3c')} />
        </g>
      );
    }
    case 'hardhat':
      return (
        <g>
          <path d={`M ${P(-R * 0.98, top + 10)} Q ${P(-R, top - R * 0.85)} ${P(0, top - R * 0.88)} Q ${P(R, top - R * 0.85)} ${P(R * 0.98, top + 10)} Z`} {...st(c)} />
          <path d={`M ${P(0, top - R * 0.86)} V ${top + 6}`} stroke={shade(c, 0.75)} strokeWidth={R * 0.18} />
          <rect x={-R * 1.22} y={top + 2} width={R * 2.44} height={R * 0.2} rx={R * 0.1} {...st(shade(c, 0.88))} />
          <rect x={-R * 0.2} y={top - R * 0.52} width={R * 0.4} height={R * 0.3} rx={R * 0.08} {...st('#3d4650')} />
          <circle cx={0} cy={top - R * 0.37} r={R * 0.1} fill={lampOn ? '#fff6c2' : '#cfd6de'} stroke={INK} strokeWidth={3} />
          {lampOn && <circle cx={0} cy={top - R * 0.37} r={R * 0.4} fill="#fff4b0" opacity={0.3} />}
        </g>
      );
    case 'beanie':
      return (
        <g>
          <path d={`M ${P(-R * 1.0, top + 12)} Q ${P(-R * 1.05, top - R * 0.85)} ${P(0, top - R * 0.9)} Q ${P(R * 1.05, top - R * 0.85)} ${P(R * 1.0, top + 12)} Z`} {...st(c)} />
          <rect x={-R * 1.05} y={top - 2} width={R * 2.1} height={R * 0.3} rx={R * 0.12} {...st(shade(c, 0.85))} />
          <circle cx={0} cy={top - R * 0.95} r={R * 0.18} {...st(shade(c, 1.2))} />
        </g>
      );
    case 'fieldCap':
      return (
        <g>
          <path d={`M ${P(-R * 0.98, top + 8)} Q ${P(-R * 0.95, top - R * 0.7)} ${P(0, top - R * 0.72)} Q ${P(R * 0.95, top - R * 0.7)} ${P(R * 0.98, top + 8)} Z`} {...st(c)} />
          <path d={`M ${P(-R * 0.8, top + 6)} Q ${P(0, top + R * 0.42)} ${P(R * 0.8, top + 6)} Z`} {...st(shade(c, 0.8))} />
        </g>
      );
    case 'bowler':
      return (
        <g>
          <ellipse cx={0} cy={top + 4} rx={R * 1.25} ry={R * 0.18} {...st(c)} />
          <path d={`M ${P(-R * 0.82, top + 2)} Q ${P(-R * 0.85, top - R * 0.9)} ${P(0, top - R * 0.92)} Q ${P(R * 0.85, top - R * 0.9)} ${P(R * 0.82, top + 2)} Z`} {...st(c)} />
          <path d={`M ${P(-R * 0.82, top - R * 0.12)} H ${(R * 0.82).toFixed(1)}`} stroke={shade(c, 1.4)} strokeWidth={R * 0.1} />
        </g>
      );
    case 'sunhat':
      return (
        <g>
          <ellipse cx={0} cy={top + 6} rx={R * 1.55} ry={R * 0.3} {...st(c)} />
          <path d={`M ${P(-R * 0.85, top + 4)} Q ${P(-R * 0.8, top - R * 0.75)} ${P(0, top - R * 0.78)} Q ${P(R * 0.8, top - R * 0.75)} ${P(R * 0.85, top + 4)} Z`} {...st(c)} />
          <path d={`M ${P(-R * 0.85, top - R * 0.08)} H ${(R * 0.85).toFixed(1)}`} stroke="#d9534f" strokeWidth={R * 0.14} />
        </g>
      );
    case 'hood':
      return <path d={`M ${P(-R * 1.15, hy + R * 0.5)} Q ${P(-R * 1.35, hy - R * 1.3)} ${P(0, hy - R * 1.32)} Q ${P(R * 1.35, hy - R * 1.3)} ${P(R * 1.15, hy + R * 0.5)} Q ${P(R * 0.95, hy - R * 0.85)} ${P(0, hy - R * 0.88)} Q ${P(-R * 0.95, hy - R * 0.85)} ${P(-R * 1.15, hy + R * 0.5)} Z`} {...st(c)} />;
    case 'diveMask':
      return (
        <g>
          <path d={`M ${P(-R * 1.0, hy - R * 0.05)} H ${(R * 1.0).toFixed(1)}`} stroke="#22262c" strokeWidth={R * 0.16} />
          <rect x={-R * 0.7} y={hy - R * 0.42} width={R * 1.4} height={R * 0.62} rx={R * 0.22} fill="#9fd8ea" fillOpacity={0.55} stroke="#22262c" strokeWidth={OW * 1.4} />
          <path d={`M ${P(R * 0.95, hy - R * 0.1)} V ${hy - R * 1.2} Q ${P(R * 0.95, hy - R * 1.4)} ${P(R * 0.75, hy - R * 1.35)}`} stroke="#f2c230" strokeWidth={R * 0.12} fill="none" strokeLinecap="round" />
        </g>
      );
    default: return null;
  }
};

// ======================================================================================
export const Person: React.FC<PersonProps> = (props) => {
  const {
    build = 'adult', skin = '#f6c49a', hair = 'short', hairColor = '#5b3a29', facial = 'none', facialColor,
    hat = 'none', hatColor = '#2f4f8a', outfit = 'jacket', top = '#4a78c2', bottom = '#3c4250', accent = '#ee7b35',
    shoes = '#6b4430', tie, scarf, belt, stripes, glasses, dirt = 0, chubby = 0,
    x = 0, y = 0, s = 1, flip, expr = 'smile', look = 0,
    armL = {a: 8, e: 4}, armR = {a: 8, e: 4}, holdL = 'none', holdR = 'none', legSpread, blink, mouthOpen,
    shadow = true, lampOn,
  } = props;
  const uid = useId().replace(/:/g, '');
  const d = DIMS[build];
  const R = d.R;
  const hipY = -d.leg;
  const shY = hipY - d.torso;
  const hy = shY - d.neck - R * 0.92; // head centre
  const sh = d.sh * (1 + chubby * 0.15), hip = d.hip * (1 + chubby * 0.35);
  const bulky = outfit === 'spacesuit' || outfit === 'parka';
  const shW = bulky ? sh * 1.2 : sh, hipW = bulky ? hip * 1.25 : hip;
  const topDk = shade(top, 0.82), botDk = shade(bottom, 0.82);
  const skinDk = shade(skin, 0.86);
  const fx = look * R * 0.22; // face feature offset
  const longCoat = outfit === 'labcoat' || outfit === 'coat' || outfit === 'parka';
  const dress = outfit === 'dress';
  const kidish = build === 'kid';
  const hatted = hat !== 'none' && hat !== 'diveMask' && hat !== 'sunhat';
  const sleeve = outfit === 'tshirt' || outfit === 'dress' ? 'short' : 'long';
  const legGap = legSpread ?? hip * 0.95;

  // ---------- legs ----------
  const footY = -4;
  const legs = [-1, 1].map((sd) => {
    const x0 = sd * hip * 0.5, x1 = sd * legGap * 0.5;
    const legColor = outfit === 'spacesuit' ? '#eef0f2' : outfit === 'wetsuit' ? '#2a2e35' : kidish && (outfit === 'tshirt' || dress) ? skin : bottom;
    const w = outfit === 'spacesuit' ? d.legW * 1.35 : d.legW;
    const boot = outfit === 'spacesuit' ? '#cfd4da' : outfit === 'wetsuit' ? '#1d2026' : shoes;
    return (
      <g key={sd}>
        <path d={`M ${P(x0, hipY)} L ${P(x1, footY - 16)}`} stroke={INK} strokeWidth={w + OW * 2} strokeLinecap="round" />
        <path d={`M ${P(x0, hipY)} L ${P(x1, footY - 16)}`} stroke={legColor} strokeWidth={w} strokeLinecap="round" />
        {kidish && outfit === 'tshirt' && <path d={`M ${P(x0, hipY)} L ${P(x0 + (x1 - x0) * 0.45, hipY + d.leg * 0.45)}`} stroke={bottom} strokeWidth={w + 8} strokeLinecap="butt" />}
        <path d={`M ${P(x1 - w * 0.55 + (sd < 0 ? -8 : 0), footY + 2)} Q ${P(x1 - w * 0.6 + (sd < 0 ? -8 : 0), footY - 30)} ${P(x1, footY - 30)} Q ${P(x1 + w * 0.6 + (sd > 0 ? 8 : 0), footY - 30)} ${P(x1 + w * 0.6 + (sd > 0 ? 8 : 0), footY + 2)} Z`} fill={boot} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
      </g>
    );
  });

  // ---------- torso ----------
  const tLen = longCoat ? d.torso + d.leg * 0.55 : dress ? d.torso + d.leg * 0.4 : d.torso + 6;
  const tBot = shY + tLen;
  const flare = longCoat ? 1.25 : dress ? 1.55 : 1;
  const torsoD = `M ${P(-shW, shY + 14)} Q ${P(-shW, shY - 2)} ${P(-shW + 18, shY - 4)} L ${P(shW - 18, shY - 4)} Q ${P(shW, shY - 2)} ${P(shW, shY + 14)} L ${P(hipW * flare, tBot)} Q ${P(0, tBot + 6)} ${P(-hipW * flare, tBot)} Z`;
  const torsoColor = outfit === 'spacesuit' ? '#f1f2f4' : outfit === 'wetsuit' ? '#2a2e35' : outfit === 'labcoat' ? '#f7f8fa' : top;
  const torsoDk = shade(torsoColor, 0.84);
  const clipT = `t${uid}`;
  const torso = (
    <g>
      <defs><clipPath id={clipT}><path d={torsoD} /></clipPath></defs>
      <path d={torsoD} fill={torsoColor} />
      <g clipPath={`url(#${clipT})`}>
        <path d={`M ${P(shW * 0.45, shY - 10)} Q ${P(shW * 0.7, (shY + tBot) / 2)} ${P(hipW * flare * 0.5, tBot + 10)} L ${P(shW * 2, tBot + 10)} L ${P(shW * 2, shY - 10)} Z`} fill={torsoDk} opacity={0.6} />
        {/* outfit details */}
        {(outfit === 'jacket' || outfit === 'uniform' || outfit === 'coat') && (
          <g>
            {Array.from({length: outfit === 'coat' ? 5 : 4}, (_, i) => <circle key={i} cx={outfit === 'coat' ? -10 : 0} cy={shY + 34 + i * (outfit === 'coat' ? 34 : 30)} r={5.5} fill="#f0bd3c" stroke={INK} strokeWidth={2.5} />)}
            {outfit === 'coat' && Array.from({length: 5}, (_, i) => <circle key={'b' + i} cx={14} cy={shY + 34 + i * 34} r={5.5} fill="#f0bd3c" stroke={INK} strokeWidth={2.5} />)}
            <path d={`M 0 ${shY} V ${tBot}`} stroke={INK} strokeWidth={2.5} opacity={0.35} />
          </g>
        )}
        {outfit === 'shirt' && <path d={`M 0 ${shY + 8} V ${tBot}`} stroke={topDk} strokeWidth={3} />}
        {(outfit === 'shirt' || outfit === 'labcoat') && tie && <path d={`M -8 ${shY + 10} L 8 ${shY + 10} L 6 ${shY + 24} L 12 ${shY + 80} L 0 ${shY + 94} L -12 ${shY + 80} L -6 ${shY + 24} Z`} fill={accent} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
        {outfit === 'labcoat' && (
          <g>
            <path d={`M -30 ${shY - 4} L 0 ${shY + 70} L 30 ${shY - 4} Z`} fill={top} />
            {tie && <path d={`M -7 ${shY + 8} L 7 ${shY + 8} L 5 ${shY + 20} L 10 ${shY + 60} L 0 ${shY + 72} L -10 ${shY + 60} L -5 ${shY + 20} Z`} fill={accent} stroke={INK} strokeWidth={3} />}
            <path d={`M -30 ${shY - 4} L 0 ${shY + 70} L 0 ${tBot}`} stroke={INK} strokeWidth={3.5} fill="none" />
            <path d={`M 30 ${shY - 4} L 0 ${shY + 70}`} stroke={INK} strokeWidth={3.5} fill="none" />
            <rect x={-hipW * 0.95} y={hipY + 6} width={34} height={30} rx={4} fill="none" stroke={INK} strokeWidth={3} opacity={0.6} />
            <rect x={hipW * 0.95 - 34} y={hipY + 6} width={34} height={30} rx={4} fill="none" stroke={INK} strokeWidth={3} opacity={0.6} />
          </g>
        )}
        {outfit === 'overalls' && (
          <g>
            <path d={`M 0 ${shY + 4} V ${tBot}`} stroke={topDk} strokeWidth={4} />
            <rect x={-shW * 0.7} y={shY + 30} width={30} height={26} rx={4} fill={topDk} stroke={INK} strokeWidth={2.5} />
            {stripes && <><rect x={-shW * 1.2} y={shY + 70} width={shW * 2.4} height={13} fill="#e8eef2" /><rect x={-shW * 1.2} y={shY + 74} width={shW * 2.4} height={5} fill="#b9c3cc" /></>}
          </g>
        )}
        {outfit === 'spacesuit' && (
          <g>
            <rect x={-shW * 0.55} y={shY + 30} width={shW * 1.1} height={52} rx={8} fill="#cdd3da" stroke={INK} strokeWidth={3} />
            <circle cx={-shW * 0.3} cy={shY + 56} r={7} fill="#d9443a" /><circle cx={0} cy={shY + 56} r={7} fill="#4a78c2" /><circle cx={shW * 0.3} cy={shY + 56} r={7} fill="#f4c430" />
          </g>
        )}
        {outfit === 'wetsuit' && <path d={`M ${-shW} ${shY + 50} L ${shW} ${shY + 20} L ${shW} ${shY + 40} L ${-shW} ${shY + 70} Z`} fill={accent} />}
        {(outfit === 'sweater' || outfit === 'parka') && Array.from({length: 3}, (_, i) => <path key={i} d={`M ${-shW * 1.2} ${shY + 50 + i * 40} Q 0 ${shY + 62 + i * 40} ${shW * 1.2} ${shY + 50 + i * 40}`} stroke={topDk} strokeWidth={5} fill="none" />)}
        {outfit === 'parka' && <path d={`M 0 ${shY} V ${tBot}`} stroke={INK} strokeWidth={3} opacity={0.5} />}
        {dress && <path d={`M ${-hipW * 1.6} ${hipY + 4} Q 0 ${hipY + 20} ${hipW * 1.6} ${hipY + 4}`} stroke={topDk} strokeWidth={4} fill="none" />}
        {belt && !longCoat && <><rect x={-hipW * 1.3} y={hipY - 18} width={hipW * 2.6} height={16} fill={belt} /><rect x={-11} y={hipY - 20} width={22} height={20} rx={3} fill="#f0bd3c" stroke={INK} strokeWidth={2.5} /></>}
        {dirt > 0 && Array.from({length: 7}, (_, i) => <ellipse key={i} cx={((i * 37) % 70) - 35} cy={shY + 30 + ((i * 53) % (tLen - 40))} rx={10 + (i % 3) * 5} ry={6 + (i % 2) * 4} fill="#4a3a2a" opacity={0.18 * dirt} />)}
      </g>
      <path d={torsoD} fill="none" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
      {/* collar / scarf */}
      {scarf ? (
        <path d={`M ${-shW * 0.62} ${shY - 6} Q 0 ${shY + 22} ${shW * 0.62} ${shY - 6} Q ${shW * 0.66} ${shY + 10} ${shW * 0.5} ${shY + 16} Q 0 ${shY + 40} ${-shW * 0.5} ${shY + 16} Q ${-shW * 0.66} ${shY + 10} ${-shW * 0.62} ${shY - 6} Z`} fill={scarf} stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
      ) : (outfit === 'shirt' || outfit === 'uniform' || outfit === 'jacket') ? (
        <g fill={outfit === 'shirt' ? shade(top, 1.15) : '#f7f4ee'} stroke={INK} strokeWidth={3.5} strokeLinejoin="round">
          <path d={`M -4 ${shY + 2} L -26 ${shY - 6} L -18 ${shY + 18} Z`} />
          <path d={`M 4 ${shY + 2} L 26 ${shY - 6} L 18 ${shY + 18} Z`} />
        </g>
      ) : outfit === 'spacesuit' ? (
        <rect x={-R * 0.75} y={shY - 14} width={R * 1.5} height={22} rx={10} fill="#bfc6ce" stroke={INK} strokeWidth={OW} />
      ) : null}
      {outfit === 'uniform' && [-1, 1].map((sd) => <rect key={sd} x={sd > 0 ? shW - 40 : -shW + 4} y={shY - 4} width={36} height={12} rx={3} fill={shade(top, 0.7)} stroke={INK} strokeWidth={2.5} />)}
    </g>
  );

  // ---------- arms ----------
  const armColor = outfit === 'spacesuit' ? '#eef0f2' : outfit === 'wetsuit' ? '#2a2e35' : outfit === 'labcoat' ? '#f7f8fa' : top;
  const armW = outfit === 'spacesuit' || outfit === 'parka' ? d.armW * 1.35 : d.armW * (1 + chubby * 0.2);
  const arms = ([[-1, armL, holdL], [1, armR, holdR]] as [number, ArmPose, Prop][]).map(([sd, pose, prop]) => {
    const sx = sd * (shW - armW * 0.45), sy = shY + armW * 0.55;
    const {el, ha, ang} = armPts(sx, sy, sd, pose, d.ua, d.fa);
    const handC = outfit === 'spacesuit' ? '#d4d9df' : outfit === 'wetsuit' ? '#2a2e35' : skin;
    const short = sleeve === 'short';
    return (
      <g key={sd}>
        <Hose p0={[sx, sy]} p1={el} p2={ha} w={armW} c={short ? skin : armColor} />
        {short && <path d={`M ${P(sx, sy)} L ${P(sx + (el[0] - sx) * 0.45, sy + (el[1] - sy) * 0.45)}`} stroke={INK} strokeWidth={armW + 10 + OW * 2} strokeLinecap="round" />}
        {short && <path d={`M ${P(sx, sy)} L ${P(sx + (el[0] - sx) * 0.45, sy + (el[1] - sy) * 0.45)}`} stroke={armColor} strokeWidth={armW + 10} strokeLinecap="round" />}
        {outfit === 'uniform' && stripes && <circle cx={ha[0] - (ha[0] - el[0]) * 0.22} cy={ha[1] - (ha[1] - el[1]) * 0.22} r={armW * 0.42} fill="#e0a93a" opacity={0.9} />}
        {prop !== 'none' && <g transform={`translate(${P(ha[0], ha[1])})`}><PropShape p={prop} lampOn={lampOn} /></g>}
        <circle cx={ha[0]} cy={ha[1]} r={armW * 0.58} fill={handC} stroke={INK} strokeWidth={OW} />
        <path d={`M ${P(ha[0] - armW * 0.3 * sd, ha[1] - 2)} Q ${P(ha[0], ha[1] + armW * 0.35)} ${P(ha[0] + armW * 0.3 * sd, ha[1] - 4)}`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.5} />
        {false && ang}
      </g>
    );
  });

  // ---------- head ----------
  const clipH = `h${uid}`;
  const faceD = `M ${P(-R, hy)} Q ${P(-R, hy - R * 1.02)} ${P(0, hy - R * 1.02)} Q ${P(R, hy - R * 1.02)} ${P(R, hy)} Q ${P(R * 0.98, hy + R * 0.92)} ${P(0, hy + R * 0.95)} Q ${P(-R * 0.98, hy + R * 0.92)} ${P(-R, hy)} Z`;
  const ink = facialColor ?? hairColor;
  const head = (
    <g>
      {/* neck */}
      <rect x={-R * 0.26} y={hy + R * 0.7} width={R * 0.52} height={R * 0.5} fill={skinDk} stroke={INK} strokeWidth={OW} />
      {/* ears */}
      {[-1, 1].map((sd) => <ellipse key={sd} cx={sd * R * 0.98} cy={hy + R * 0.08} rx={R * 0.17} ry={R * 0.22} fill={skin} stroke={INK} strokeWidth={OW} />)}
      <defs><clipPath id={clipH}><path d={faceD} /></clipPath></defs>
      <path d={faceD} fill={skin} />
      <g clipPath={`url(#${clipH})`}>
        <ellipse cx={R * 1.15} cy={hy + R * 0.2} rx={R * 0.5} ry={R * 1.3} fill={skinDk} opacity={0.55} />
        {dirt > 0 && <><ellipse cx={-R * 0.5} cy={hy + R * 0.5} rx={R * 0.2} ry={R * 0.1} fill="#4a3a2a" opacity={0.25 * dirt} /><ellipse cx={R * 0.4} cy={hy - R * 0.5} rx={R * 0.18} ry={R * 0.08} fill="#4a3a2a" opacity={0.2 * dirt} /></>}
      </g>
      <path d={faceD} fill="none" stroke={INK} strokeWidth={OW} />
      {/* blush */}
      {[-1, 1].map((sd) => <ellipse key={sd} cx={fx + sd * R * 0.56} cy={hy + R * 0.34} rx={R * 0.15} ry={R * 0.09} fill="#f2867f" opacity={0.55} />)}
      <Eyes R={R} cx={fx} cy={hy + R * 0.02} expr={expr} blink={blink} />
      {hat !== 'diveMask' && <Brows R={R} cx={fx} cy={hy + R * 0.02} expr={expr} color={hair === 'bald' || hair === 'none' ? shade(hairColor, 0.8) : ink} />}
      {glasses && <g fill="none" stroke={INK} strokeWidth={OW * 0.8}><circle cx={fx - R * 0.36} cy={hy + R * 0.02} r={R * 0.27} /><circle cx={fx + R * 0.36} cy={hy + R * 0.02} r={R * 0.27} /><path d={`M ${P(fx - R * 0.09, hy - R * 0.02)} Q ${P(fx, hy - R * 0.08)} ${P(fx + R * 0.09, hy - R * 0.02)}`} /></g>}
      {/* nose */}
      <ellipse cx={fx} cy={hy + R * 0.3} rx={R * 0.11} ry={R * 0.08} fill={shade(skin, 0.88)} stroke={INK} strokeWidth={OW * 0.6} />
      <FacialHair R={R} cx={fx} cy={hy + R * 0.42} kind={facial} c={facialColor ?? hairColor} />
      <Mouth R={R} cx={fx} cy={hy + R * (facial === 'mustache' ? 0.58 : 0.52)} expr={expr} open={mouthOpen} />
    </g>
  );

  const spaceHelmet = hat === 'spaceHelmet';
  const H = personHeight(build);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {shadow && <ellipse cx={0} cy={0} rx={hipW * 1.9} ry={14} fill="#3b2a24" opacity={0.16} />}
      {outfit === 'spacesuit' && <rect x={-shW * 1.15} y={shY - 10} width={shW * 2.3} height={d.torso * 0.85} rx={18} fill="#d6dbe1" stroke={INK} strokeWidth={OW} />}
      <HairBack R={R} hy={hy} style={hair} c={hairColor} hatted={hatted} />
      {legs}
      {torso}
      {head}
      <HairFront R={R} hy={hy} style={hair} c={hairColor} hatted={hatted} />
      <HatShape R={R} hy={hy} hat={hat} c={hatColor} lampOn={lampOn} />
      {spaceHelmet && (
        <g>
          <circle cx={0} cy={hy} r={R * 1.42} fill="#cfe9f5" fillOpacity={0.28} stroke={INK} strokeWidth={OW} />
          <path d={`M ${P(-R * 0.95, hy - R * 0.7)} Q ${P(-R * 0.6, hy - R * 1.15)} ${P(-R * 0.05, hy - R * 1.2)}`} stroke="#fff" strokeWidth={R * 0.12} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      )}
      {arms}
      {false && H}
    </g>
  );
};
