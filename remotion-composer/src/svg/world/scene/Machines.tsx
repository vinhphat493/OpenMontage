import React from 'react';
import {INK, OW, shade} from '../style';

// ======================================================================================
// BASE OBJECTS: machines and small hardware in 2D (front or side view).
// ControlPanel, Telegraph key, DivingBell, Chamber (decompression / pressure vessel),
// Pivot (trunnion pin cutaway with rust), Bomb (casing, optional parachute),
// Parachute (striped canopy for capsules and cargo), Marker (roadside history sign),
// DeckChair, Bolt, Sled (dog sled), Truck (fire truck, ambulance, pickup).
// No real logos, insignia or national markings.
// ======================================================================================
const st = (fill: string, w = OW) => ({fill, stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});

export const ControlPanel: React.FC<{x: number; y: number; w?: number; h?: number; screens?: number; alarm?: boolean; dark?: number}> = ({x, y, w = 600, h = 320, screens = 2, alarm, dark = 0}) => {
  const L = x - w / 2, top = y - h;
  return (
    <g>
      <path d={`M ${L} ${y} L ${L + 30} ${top} L ${L + w - 30} ${top} L ${L + w} ${y} Z`} {...st('#6f7884')} />
      {Array.from({length: screens}, (_, i) => {
        const sw = (w - 120) / screens - 20, sx = L + 60 + i * (sw + 20);
        return <g key={i}><rect x={sx} y={top + 30} width={sw} height={h * 0.42} rx={10} {...st(dark > 0.5 ? '#1a1f24' : '#1f3b2f', 4)} />{dark <= 0.5 && <path d={`M ${sx + 14} ${top + 30 + h * 0.3} L ${sx + sw * 0.3} ${top + 30 + h * 0.18} L ${sx + sw * 0.55} ${top + 30 + h * 0.26} L ${sx + sw - 14} ${top + 30 + h * 0.08}`} fill="none" stroke="#7ed36a" strokeWidth={5} />}</g>;
      })}
      {Array.from({length: 8}, (_, i) => (
        <circle key={i} cx={L + 80 + i * ((w - 160) / 7)} cy={y - h * 0.22} r={14} {...st(dark > 0.5 ? '#3a3f46' : alarm && i % 3 === 0 ? '#d9443a' : ['#f4c430', '#7ed36a', '#4a90c2'][i % 3], 3)} />
      ))}
      {alarm && dark <= 0.5 && <circle cx={x} cy={top - 30} r={26} {...st('#d9443a', 4)} />}
      {alarm && dark <= 0.5 && <circle cx={x} cy={top - 30} r={50} fill="#d9443a" opacity={0.25} />}
    </g>
  );
};

export const Telegraph: React.FC<{x: number; y: number; s?: number; spark?: boolean}> = ({x, y, s = 1, spark}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-160} y={-30} width={320} height={30} rx={6} {...st('#8a5a36')} />
    <rect x={-120} y={-60} width={40} height={30} {...st('#b08d57', 4)} />
    <path d="M -100 -66 L 110 -86" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M -100 -66 L 110 -86" stroke="#c9a24a" strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={120} cy={-92} rx={30} ry={14} {...st('#2b2b30')} />
    <path d="M 40 -30 L 40 -74" stroke={INK} strokeWidth={6} />
    {spark && <path d="M 40 -40 L 70 -60 L 56 -62 L 86 -90 M 40 -40 L 10 -64 L 24 -64 L 0 -92" fill="none" stroke="#f4c430" strokeWidth={6} strokeLinejoin="round" />}
  </g>
);

export const DivingBell: React.FC<{x: number; y: number; s?: number; lit?: boolean}> = ({x, y, s = 1, lit = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -260 L 0 -200" stroke={INK} strokeWidth={8} />
    <path d="M -90 0 L -90 -140 C -90 -200 90 -200 90 -140 L 90 0 Z" {...st('#e7b232')} />
    <path d="M 40 -170 C 70 -160 84 -140 84 -110 L 84 0 L 50 0 Z" fill={shade('#e7b232', 0.85)} />
    <circle cx={0} cy={-110} r={36} {...st(lit ? '#f8e7a2' : '#2a3a4c', 5)} />
    <rect x={-100} y={-10} width={200} height={22} rx={6} {...st('#7a8592')} />
    <path d="M -90 0 L -90 -140 C -90 -200 90 -200 90 -140 L 90 0 Z" fill="none" stroke={INK} strokeWidth={OW} />
  </g>
);

export const Chamber: React.FC<{x: number; y: number; w?: number; c?: string}> = ({x, y, w = 420, c = '#d9dde2'}) => {
  const r = w * 0.2, L = x - w / 2;
  return (
    <g>
      <rect x={L} y={y - r * 2 - 30} width={w} height={r * 2} rx={r} {...st(c)} />
      <rect x={L + r * 0.4} y={y - r * 2 - 30} width={w - r * 0.8} height={r * 0.5} fill="#fff" opacity={0.3} />
      {[0.3, 0.55].map((k) => <circle key={k} cx={L + w * k} cy={y - r - 30} r={r * 0.32} {...st('#8fc3de', 4)} />)}
      <circle cx={L + w - r * 0.55} cy={y - r - 30} r={r * 0.8} {...st(shade(c, 0.9))} />
      <circle cx={L + w - r * 0.55} cy={y - r - 30} r={r * 0.2} {...st('#7a8592', 3)} />
      <rect x={L + w * 0.15} y={y - 30} width={30} height={30} {...st('#7a8592', 4)} /><rect x={L + w * 0.75} y={y - 30} width={30} height={30} {...st('#7a8592', 4)} />
    </g>
  );
};

// Trunnion pin cutaway: the pivot of a radial gate. rust 0..1, crack 0..1 on the brace.
export const Pivot: React.FC<{x: number; y: number; r?: number; rust?: number; crack?: number}> = ({x, y, r = 140, rust = 0.7, crack = 0}) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.5} {...st('#8b939d')} />
    <circle cx={x} cy={y} r={r * 1.08} {...st('#5a626c')} />
    <circle cx={x} cy={y} r={r} {...st('#b9c0c8')} />
    {Array.from({length: Math.round(rust * 18)}, (_, i) => { const a = (i / 18) * Math.PI * 2 + 0.3; const rr = r * (0.75 + 0.2 * ((i * 37) % 7) / 7); return <circle key={i} cx={x + Math.cos(a) * rr} cy={y + Math.sin(a) * rr} r={r * 0.09 + (i % 3) * 4} fill="#a45a2a" opacity={0.85} />; })}
    <circle cx={x} cy={y} r={r * 0.25} {...st('#6f7680', 4)} />
    {/* brace arm */}
    <path d={`M ${x + r * 1.3} ${y - r * 0.3} L ${x + r * 3.6} ${y - r * 1.4} L ${x + r * 3.8} ${y - r * 0.9} L ${x + r * 1.4} ${y + r * 0.3} Z`} {...st('#7a8592')} />
    {crack > 0 && <path d={`M ${x + r * 2.6} ${y - r * 1.05} l ${r * 0.1} ${r * 0.18 * crack} l ${-r * 0.12} ${r * 0.14 * crack} l ${r * 0.1} ${r * 0.18 * crack}`} fill="none" stroke={INK} strokeWidth={5} />}
  </g>
);

export const Parachute: React.FC<{x: number; y: number; r?: number; c?: string; c2?: string; lines?: number; open?: number}> = ({x, y, r = 160, c = '#e04a3a', c2 = '#f7f4ee', lines = 6, open = 1}) => {
  const rr = r * (0.3 + 0.7 * open), hh = r * 0.55 * open + r * 0.2;
  const gores = 8;
  return (
    <g>
      {Array.from({length: lines}, (_, i) => { const px = x - rr + (2 * rr * i) / (lines - 1); return <path key={i} d={`M ${px} ${y - r * 1.5} L ${x} ${y}`} stroke={INK} strokeWidth={2.5} opacity={0.8} />; })}
      {Array.from({length: gores}, (_, i) => {
        const a = x - rr + (2 * rr * i) / gores, b = x - rr + (2 * rr * (i + 1)) / gores;
        const ya = y - r * 1.5 - Math.sqrt(Math.max(0, 1 - Math.pow((a - x) / rr, 2))) * hh;
        const yb = y - r * 1.5 - Math.sqrt(Math.max(0, 1 - Math.pow((b - x) / rr, 2))) * hh;
        return <path key={i} d={`M ${a} ${y - r * 1.5} L ${a} ${ya} Q ${(a + b) / 2} ${Math.min(ya, yb) - 8} ${b} ${yb} L ${b} ${y - r * 1.5} Q ${(a + b) / 2} ${y - r * 1.44} ${a} ${y - r * 1.5} Z`} fill={i % 2 ? c2 : c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      })}
    </g>
  );
};

export const Bomb: React.FC<{x: number; y: number; s?: number; rot?: number; chute?: boolean}> = ({x, y, s = 1, rot = 0, chute}) => (
  <g>
    {chute && <Parachute x={x} y={y - 60 * s} r={150 * s} c="#d8cdb8" c2="#efe6d4" />}
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M -40 -110 C -40 -150 40 -150 40 -110 L 40 80 L -40 80 Z" {...st('#8d949c')} />
      <path d="M 20 -140 C 36 -130 40 -120 40 -110 L 40 80 L 24 80 Z" fill={shade('#8d949c', 0.82)} />
      <path d="M -40 80 L -64 130 L 64 130 L 40 80 Z" {...st('#6f7680')} />
      <path d="M -40 -40 L 40 -40" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

export const Marker: React.FC<{x: number; y: number; title?: string; lines?: string[]}> = ({x, y, title = '', lines = []}) => (
  <g>
    <rect x={x - 8} y={y - 320} width={16} height={320} {...st('#6f7680', 4)} />
    <rect x={x - 180} y={y - 520} width={360} height={220} rx={16} {...st('#2f4f8a')} />
    <rect x={x - 166} y={y - 506} width={332} height={192} rx={10} fill="none" stroke="#f3ead8" strokeWidth={4} />
    <text x={x} y={y - 460} textAnchor="middle" fontFamily="Be Vietnam Pro" fontWeight={800} fontSize={34} fill="#f3ead8">{title}</text>
    {lines.map((l, i) => <text key={i} x={x} y={y - 410 + i * 34} textAnchor="middle" fontFamily="Be Vietnam Pro" fontWeight={600} fontSize={24} fill="#f3ead8">{l}</text>)}
  </g>
);

export const DeckChair: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* wooden steamer chair, side view: back frame, front legs, slatted seat and back */}
    <path d="M -80 0 L -40 -150 M 60 0 L 40 -60 M -70 -50 L 70 -60" stroke={INK} strokeWidth={16} strokeLinecap="round" />
    <path d="M -80 0 L -40 -150 M 60 0 L 40 -60 M -70 -50 L 70 -60" stroke="#b07a46" strokeWidth={8} strokeLinecap="round" />
    <path d="M -66 -58 L 64 -68 L 66 -54 L -64 -44 Z" {...st('#c99a5b', 4)} />
    <path d="M -64 -60 L -36 -150 L -22 -146 L -50 -56 Z" {...st('#c99a5b', 4)} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-60 + i * 7} ${-80 - i * 18} L ${-48 + i * 7} ${-76 - i * 18}`} stroke={INK} strokeWidth={3} />)}
    <path d="M 64 -66 L 90 -40" stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d="M 64 -66 L 90 -40" stroke="#b07a46" strokeWidth={4} strokeLinecap="round" />
  </g>
);

export const Bolt: React.FC<{x: number; y: number; len?: number; d?: number; c?: string}> = ({x, y, len = 200, d = 30, c = '#b9c0c8'}) => (
  <g>
    <rect x={x - d * 0.9} y={y - len - d * 0.8} width={d * 1.8} height={d * 0.8} rx={4} {...st(shade(c, 0.9))} />
    <rect x={x - d / 2} y={y - len} width={d} height={len} {...st(c)} />
    {Array.from({length: Math.floor(len / 14)}, (_, i) => <path key={i} d={`M ${x - d / 2} ${y - len + 20 + i * 14} L ${x + d / 2} ${y - len + 12 + i * 14}`} stroke={INK} strokeWidth={2.5} opacity={0.6} />).slice(0, Math.floor((len - 30) / 14))}
  </g>
);

export const Sled: React.FC<{x: number; y: number; s?: number; load?: boolean}> = ({x, y, s = 1, load = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 0 L 120 0 Q 160 0 160 -40" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M -150 0 L 120 0 Q 160 0 160 -40" fill="none" stroke="#9a6b43" strokeWidth={7} strokeLinecap="round" />
    {[-120, -40, 40, 110].map((px) => <path key={px} d={`M ${px} 0 L ${px} -40`} stroke={INK} strokeWidth={8} />)}
    <rect x={-140} y={-56} width={270} height={18} rx={4} {...st('#b88f5d', 4)} />
    <path d="M -150 -40 L -170 -130" stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d="M -150 -40 L -170 -130" stroke="#9a6b43" strokeWidth={6} strokeLinecap="round" />
    {load && <path d="M -100 -56 C -100 -110 60 -110 60 -56 Z" {...st('#7a6a58')} />}
  </g>
);

export type TruckKind = 'fire' | 'ambulance' | 'pickup';
export const Truck: React.FC<{x: number; y: number; s?: number; kind?: TruckKind; flip?: boolean; lights?: boolean}> = ({x, y, s = 1, kind = 'fire', flip, lights}) => {
  const body = kind === 'fire' ? '#d23a2e' : kind === 'ambulance' ? '#f4f1e8' : '#4a78c2';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={230} ry={14} fill="#000" opacity={0.15} />
      {kind === 'pickup' ? (
        <path d="M -200 -40 L -200 -100 L 10 -100 L 40 -160 L 140 -160 L 190 -100 L 210 -90 L 210 -40 Z" {...st(body)} />
      ) : (
        <g>
          <rect x={-210} y={-190} width={290} height={150} rx={12} {...st(body)} />
          <path d="M 80 -40 L 80 -160 L 150 -160 L 200 -100 L 210 -40 Z" {...st(body)} />
        </g>
      )}
      <path d="M 92 -150 L 146 -150 L 186 -104 L 92 -104 Z" {...st('#9fd0e6', 4)} />
      {kind === 'fire' && <g><path d="M -190 -210 L 60 -210" stroke={INK} strokeWidth={16} strokeLinecap="round" /><path d="M -190 -210 L 60 -210" stroke="#c9ccd0" strokeWidth={8} strokeLinecap="round" />{[-160, -110, -60, -10, 40].map((px) => <path key={px} d={`M ${px} -216 L ${px} -204`} stroke={INK} strokeWidth={4} />)}<rect x={-200} y={-120} width={270} height={14} fill="#f4c430" /></g>}
      {/* no red cross emblem (protected symbol): plain chequered stripe only */}
      {kind === 'ambulance' && <g>{Array.from({length: 14}, (_, i) => <rect key={i} x={-208 + i * 30} y={-92} width={30} height={18} fill={i % 2 ? '#2f6fb0' : '#f4c430'} />)}</g>}
      {lights && <g><rect x={100} y={-176} width={40} height={16} rx={6} {...st('#4a90c2', 3)} /><circle cx={120} cy={-168} r={30} fill="#4a90c2" opacity={0.3} /></g>}
      {[-130, 130].map((px) => <g key={px}><circle cx={px} cy={-30} r={38} {...st('#2b2b30')} /><circle cx={px} cy={-30} r={16} {...st('#c9ccd0', 3)} /></g>)}
    </g>
  );
};
