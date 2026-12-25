import React from 'react';
import {INK, OW, shade} from '../style';

// ======================================================================================
// BASE OBJECT: Animal (2D, side view, facing right). Same picture-book look as the people:
// dark-brown outline, round eyes with a highlight, soft one-side shading.
// Kinds: dog (sled dog / husky), bird (seabird, gull), fish, turtle, cow.
// Uplift with presets (Togo, Balto, seabird...) by colour, size and pose.
// ======================================================================================
export type AnimalKind = 'dog' | 'bird' | 'fish' | 'turtle' | 'cow';
export type AnimalProps = {
  kind: AnimalKind; x: number; y: number; s?: number; flip?: boolean;
  c?: string; c2?: string; mask?: string; // main colour, belly / face colour, face-mask colour
  run?: number;       // 0..1 gait phase (legs / wings / tail)
  mouth?: 'closed' | 'open' | 'tongue';
  harness?: string;   // sled-dog harness colour
  wings?: 'up' | 'down' | 'glide';
  shadow?: boolean;
};
const st = (fill: string, w = OW) => ({fill, stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});
const Eye = ({x, y, r = 9}: {x: number; y: number; r?: number}) => (
  <g><circle cx={x} cy={y} r={r} fill={INK} /><circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill="#fff" /></g>
);

const Dog: React.FC<AnimalProps> = ({c = '#5d6670', c2 = '#f4efe6', mask, run = 0, mouth = 'tongue', harness}) => {
  const ph = run * Math.PI * 2;
  const leg = (bx: number, k: number) => {
    const sw = Math.sin(ph + k) * 22;
    return <path d={`M ${bx} -80 Q ${bx + sw * 0.4} -40 ${bx + sw} -6`} {...st('none', 26)} stroke={INK} />;
  };
  const legC = (bx: number, k: number, col: string) => {
    const sw = Math.sin(ph + k) * 22;
    return <path d={`M ${bx} -80 Q ${bx + sw * 0.4} -40 ${bx + sw} -6`} fill="none" stroke={col} strokeWidth={16} strokeLinecap="round" />;
  };
  const tail = Math.sin(ph) * 8;
  return (
    <g>
      {/* far legs */}
      {leg(-55, Math.PI)}{legC(-55, Math.PI, shade(c, 0.8))}
      {leg(45, 0)}{legC(45, 0, shade(c, 0.8))}
      {/* curled tail */}
      <path d={`M -82 -98 C -120 -120 ${-118 + tail} -170 ${-82 + tail} -160 C -70 -150 -86 -130 -70 -112`} {...st(c)} />
      <path d={`M ${-104 + tail} -150 C ${-96 + tail} -162 ${-84 + tail} -160 ${-80 + tail} -150`} fill="none" stroke={c2} strokeWidth={6} strokeLinecap="round" />
      {/* body */}
      <path d="M -90 -110 C -96 -140 -40 -150 20 -146 C 70 -144 96 -128 92 -100 C 88 -66 40 -62 -10 -64 C -60 -66 -86 -76 -90 -110 Z" {...st(c)} />
      <path d="M -70 -78 C -30 -66 30 -66 80 -82 C 70 -66 30 -62 -10 -64 C -40 -66 -60 -68 -70 -78 Z" fill={c2} />
      {harness && <g>
        <path d="M 20 -146 C 28 -118 30 -86 26 -64" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <path d="M 20 -146 C 28 -118 30 -86 26 -64" fill="none" stroke={harness} strokeWidth={9} strokeLinecap="round" />
        <path d="M -60 -130 L 30 -128" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d="M -60 -130 L 30 -128" fill="none" stroke={harness} strokeWidth={7} strokeLinecap="round" />
      </g>}
      {/* near legs */}
      {leg(-40, Math.PI * 0.2)}{legC(-40, Math.PI * 0.2, c)}
      {leg(60, Math.PI * 1.2)}{legC(60, Math.PI * 1.2, c)}
      {/* head */}
      <g transform="translate(96 -150)">
        <path d="M -40 -6 L -34 -62 L -10 -30 Z" {...st(c)} /><path d="M -32 -14 L -30 -46 L -16 -26 Z" fill="#e7a6a0" />
        <path d="M 4 -14 L 16 -66 L 30 -24 Z" {...st(c)} /><path d="M 10 -22 L 16 -52 L 24 -26 Z" fill="#e7a6a0" />
        <path d="M -42 10 C -46 -30 -10 -40 20 -34 C 44 -30 50 -10 74 -2 C 92 4 90 26 70 30 C 40 36 0 40 -26 34 C -40 30 -42 20 -42 10 Z" {...st(c)} />
        <path d={`M -10 -20 C 10 -28 30 -18 40 -6 C 54 2 70 4 76 10 C 80 26 60 32 30 32 C 0 34 -20 26 -24 10 C -26 -4 -20 -14 -10 -20 Z`} fill={mask ?? c2} />
        <ellipse cx={82} cy={8} rx={11} ry={9} fill={INK} />
        <Eye x={22} y={-6} r={8} />
        <ellipse cx={8} cy={12} rx={9} ry={5} fill="#f29b9b" opacity={0.6} />
        {mouth !== 'closed' && <path d="M 44 22 Q 60 34 76 24" {...st('#7a2c2c', 3)} />}
        {mouth === 'tongue' && <path d="M 56 28 Q 60 50 70 46 Q 74 38 70 28 Z" {...st('#e46a6a', 3)} />}
      </g>
    </g>
  );
};

const Bird: React.FC<AnimalProps> = ({c = '#f7f4ee', c2 = '#9aa3ad', run = 0, wings = 'glide'}) => {
  const flap = wings === 'glide' ? 0 : wings === 'up' ? -1 : wings === 'down' ? 1 : Math.sin(run * Math.PI * 2);
  const wy = -40 + flap * 50;
  return (
    <g>
      <path d={`M -10 -40 Q -40 ${wy - 30} -110 ${wy - 10} Q -60 ${wy + 10} -10 -30 Z`} {...st(shade(c2, 0.9))} />
      <path d="M -70 -40 L -100 -56 L -96 -30 Z" {...st(c)} />
      <path d="M -80 -40 C -60 -66 20 -66 50 -50 C 64 -42 60 -26 40 -20 C 0 -10 -50 -16 -80 -40 Z" {...st(c)} />
      <circle cx={44} cy={-54} r={22} {...st(c)} />
      <path d="M 62 -56 L 92 -50 L 62 -44 Z" {...st('#f2b134', 3)} />
      <path d="M 70 -50 L 74 -46" stroke="#d9443a" strokeWidth={4} />
      <Eye x={50} y={-58} r={5} />
      <path d={`M 10 -46 Q -20 ${wy - 40} -100 ${wy - 30} Q -60 ${wy - 4} 0 -36 Z`} {...st(c2)} />
      <path d={`M -100 ${wy - 30} Q -90 ${wy - 22} -78 ${wy - 24}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

const Fish: React.FC<AnimalProps> = ({c = '#4a90c2', c2 = '#cfe6f2', run = 0}) => {
  const t = Math.sin(run * Math.PI * 2) * 10;
  return (
    <g>
      <path d={`M -70 -40 L ${-110} ${-70 + t} L ${-104} ${-10 + t} Z`} {...st(shade(c, 0.85))} />
      <path d="M -80 -40 C -50 -80 40 -80 70 -40 C 40 0 -50 0 -80 -40 Z" {...st(c)} />
      <path d="M -60 -30 C -20 -12 30 -14 62 -36 C 40 -8 -30 -6 -60 -30 Z" fill={c2} />
      <path d="M -10 -70 C 0 -90 20 -88 26 -68" {...st(shade(c, 0.85), 4)} />
      <path d="M 28 -62 Q 18 -40 28 -20" fill="none" stroke={shade(c, 0.7)} strokeWidth={4} />
      <Eye x={46} y={-46} r={6} />
    </g>
  );
};

const Turtle: React.FC<AnimalProps> = ({c = '#6aa84f', c2 = '#8a6a3d', run = 0}) => {
  const f = Math.sin(run * Math.PI * 2) * 14;
  return (
    <g>
      <path d={`M 20 -30 Q 60 ${-10 + f} 70 ${10 + f} Q 40 0 10 -20 Z`} {...st(c)} />
      <path d={`M -50 -30 Q -80 ${-6 - f} -86 ${8 - f} Q -60 0 -40 -20 Z`} {...st(c)} />
      <ellipse cx={0} cy={-40} rx={70} ry={42} {...st(c2)} />
      <path d="M -40 -58 L -10 -72 L 20 -58 L 10 -30 L -30 -30 Z M 20 -58 L 50 -50 M -40 -58 L -62 -46 M 10 -30 L 40 -26 M -30 -30 L -56 -26" fill="none" stroke={shade(c2, 0.7)} strokeWidth={4} />
      <circle cx={84} cy={-46} r={22} {...st(c)} />
      <Eye x={92} y={-52} r={5} />
      <path d="M 92 -38 Q 98 -34 104 -38" fill="none" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Cow: React.FC<AnimalProps> = ({c = '#f7f4ee', c2 = '#3b2f2c', run = 0}) => {
  const ph = run * Math.PI * 2;
  const legs = [-70, -40, 50, 80].map((bx, i) => {
    const sw = Math.sin(ph + i * Math.PI) * 10;
    return <g key={i}><path d={`M ${bx} -60 L ${bx + sw} -4`} stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d={`M ${bx} -60 L ${bx + sw} -4`} stroke={i % 2 ? shade(c, 0.85) : c} strokeWidth={14} strokeLinecap="round" /></g>;
  });
  return (
    <g>
      {legs}
      <path d="M -100 -80 C -104 -140 -60 -150 10 -148 C 80 -146 104 -130 100 -80 C 96 -50 60 -50 0 -50 C -60 -50 -96 -50 -100 -80 Z" {...st(c)} />
      <path d="M -60 -140 C -40 -150 -10 -140 -20 -110 C -30 -90 -70 -100 -60 -140 Z M 30 -100 C 50 -110 70 -96 60 -76 C 40 -64 20 -80 30 -100 Z" fill={c2} />
      <path d="M -98 -110 Q -120 -100 -116 -70" fill="none" stroke={INK} strokeWidth={6} />
      <g transform="translate(110 -130)">
        <path d="M -20 -20 L -36 -36 M 20 -22 L 32 -38" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M -30 -10 C -30 -40 30 -40 30 -10 L 26 30 C 20 50 -20 50 -26 30 Z" {...st(c)} />
        <ellipse cx={0} cy={34} rx={26} ry={18} {...st('#f2b8b0')} />
        <circle cx={-8} cy={34} r={3} fill={INK} /><circle cx={8} cy={34} r={3} fill={INK} />
        <Eye x={-12} y={0} r={6} /><Eye x={12} y={0} r={6} />
      </g>
    </g>
  );
};

export const Animal: React.FC<AnimalProps> = (p) => {
  const {x, y, s = 1, flip, shadow = true} = p;
  const body = p.kind === 'dog' ? <Dog {...p} /> : p.kind === 'bird' ? <Bird {...p} /> : p.kind === 'fish' ? <Fish {...p} /> : p.kind === 'turtle' ? <Turtle {...p} /> : <Cow {...p} />;
  const grounded = p.kind === 'dog' || p.kind === 'cow';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {shadow && grounded && <ellipse cx={0} cy={0} rx={110} ry={14} fill="#000" opacity={0.15} />}
      {body}
    </g>
  );
};

// Uplifted presets.
export const ANIMALS: Record<string, Omit<AnimalProps, 'x' | 'y'>> = {
  // Togo: small black-and-white Siberian husky (lead dog, longest leg of the 1925 run)
  togo: {kind: 'dog', c: '#4a4f57', c2: '#f4efe6', harness: '#d9443a', s: 0.9},
  // Balto: black husky with white chest (final leg into Nome)
  balto: {kind: 'dog', c: '#2e2b2a', c2: '#ece6db', mask: '#3a3633', harness: '#f4c430'},
  'sled-dog': {kind: 'dog', c: '#8a7a68', c2: '#f4efe6', harness: '#4a78c2'},
  seabird: {kind: 'bird', c: '#f7f4ee', c2: '#7f8b96'},
  fish: {kind: 'fish'},
  'sea-turtle': {kind: 'turtle'},
  cow: {kind: 'cow'},
};
