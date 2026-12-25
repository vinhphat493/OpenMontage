import React, {useId} from 'react';
import {INK, OW, shade, mix} from '../style';

// ======================================================================================
// BASE OBJECTS: location / background + weather, in the same flat picture-book style.
// Build a scene back-to-front: <Sky/> <Hills/> <Trees/> <Building/> <Ground/> ... people.
// ======================================================================================

export type TimeOfDay = 'day' | 'dusk' | 'night' | 'storm' | 'smog' | 'polar';
const SKIES: Record<TimeOfDay, [string, string, string]> = {
  // top, horizon, cloud colour
  day: ['#8ccbe6', '#cdeaf3', '#ffffff'],
  dusk: ['#d9724a', '#f6b072', '#f7c99a'],
  night: ['#13203f', '#35487a', '#5a6a96'],
  storm: ['#4d5866', '#8b95a1', '#a9b2bc'],
  smog: ['#b8a98a', '#d8cbab', '#cbbd9c'],
  polar: ['#9fc2dc', '#e4eff6', '#ffffff'],
};

export const Cloud: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = '#fff', o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M -110 0 Q -112 -30 -80 -34 Q -70 -70 -30 -66 Q -10 -98 30 -84 Q 62 -96 74 -60 Q 112 -60 112 -24 Q 116 0 100 0 Z" fill={c} />
  </g>
);

export const Sky: React.FC<{tod?: TimeOfDay; w?: number; h?: number; horizon?: number; sun?: [number, number] | null; clouds?: number; seed?: number; stars?: boolean; drift?: number}> =
  ({tod = 'day', w = 1080, h = 1920, horizon = 1100, sun, clouds = 4, seed = 1, stars, drift = 0}) => {
    const id = useId().replace(/:/g, '');
    const [a, b, c] = SKIES[tod];
    const rnd = (i: number) => { const v = Math.sin(seed * 999 + i * 77.7) * 43758.5; return v - Math.floor(v); };
    return (
      <g>
        <defs>
          <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset={Math.min(0.98, horizon / h)} stopColor={b} />
          </linearGradient>
          <radialGradient id={`glow${id}`}><stop offset="0" stopColor="#fff3c4" stopOpacity={0.8} /><stop offset="1" stopColor="#fff3c4" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={0} y={0} width={w} height={h} fill={`url(#sky${id})`} />
        {stars && Array.from({length: 60}, (_, i) => <circle key={i} cx={rnd(i) * w} cy={rnd(i + 100) * horizon * 0.8} r={1.5 + rnd(i + 200) * 2.5} fill="#fff" opacity={0.5 + rnd(i + 300) * 0.5} />)}
        {sun && (
          <g>
            <circle cx={sun[0]} cy={sun[1]} r={tod === 'night' ? 120 : 220} fill={`url(#glow${id})`} />
            <circle cx={sun[0]} cy={sun[1]} r={tod === 'night' ? 46 : 78} fill={tod === 'night' ? '#f3ecd6' : tod === 'dusk' ? '#ffe0a3' : '#fff2c0'} />
          </g>
        )}
        {Array.from({length: clouds}, (_, i) => (
          <Cloud key={i} x={((rnd(i + 7) * w + drift + 200) % (w + 400)) - 200} y={140 + rnd(i + 17) * (horizon * 0.5)} s={0.7 + rnd(i + 27) * 0.8} c={c} o={tod === 'night' ? 0.35 : 0.95} />
        ))}
      </g>
    );
  };

// Layered rolling hills / mountains. kind 'hills' = round, 'mountains' = peaks, 'dunes' = desert
export const Hills: React.FC<{y: number; color: string; amp?: number; kind?: 'hills' | 'mountains' | 'dunes'; seed?: number; w?: number; snow?: boolean; outline?: boolean}> =
  ({y, color, amp = 80, kind = 'hills', seed = 3, w = 1080, snow, outline = false}) => {
    const rnd = (i: number) => { const v = Math.sin(seed * 131 + i * 12.9898) * 43758.5; return v - Math.floor(v); };
    const n = kind === 'mountains' ? 5 : 4;
    let d = `M -20 ${y + amp} `;
    const peaks: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const x = -20 + (i / n) * (w + 40);
      const py = y + amp - amp * (0.5 + rnd(i) * 0.9);
      if (kind === 'mountains') {
        d += `L ${x - (w / n) * 0.5 * (0.6 + rnd(i + 5) * 0.4)} ${y + amp * 0.6} L ${x} ${py} `;
        peaks.push([x, py]);
      } else {
        const cx = x - w / n / 2;
        d += `Q ${cx} ${py - amp * 0.3} ${x} ${y + amp * (kind === 'dunes' ? 0.4 : 0.55) + rnd(i + 3) * amp * 0.2} `;
      }
    }
    d += `L ${w + 20} ${y + amp * 3} L -20 ${y + amp * 3} Z`;
    return (
      <g>
        <path d={d} fill={color} stroke={outline ? INK : 'none'} strokeWidth={outline ? OW * 0.6 : 0} />
        {snow && peaks.map(([px, py], i) => (
          <path key={i} d={`M ${px} ${py} L ${px - amp * 0.35} ${py + amp * 0.45} Q ${px - amp * 0.1} ${py + amp * 0.35} ${px} ${py + amp * 0.5} Q ${px + amp * 0.12} ${py + amp * 0.35} ${px + amp * 0.35} ${py + amp * 0.45} Z`} fill="#f6f8fa" />
        ))}
      </g>
    );
  };

// Round bushy tree like a children's book; kind 'round' | 'pine' | 'palm' | 'dead'
export const Tree: React.FC<{x: number; y: number; s?: number; kind?: 'round' | 'pine' | 'palm' | 'dead'; c?: string; outline?: boolean}> =
  ({x, y, s = 1, kind = 'round', c = '#7bb661', outline = true}) => {
    const st = outline ? {stroke: INK, strokeWidth: OW * 0.8, strokeLinejoin: 'round' as const} : {};
    const dk = shade(c, 0.82);
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {kind === 'round' && (
          <g>
            <rect x={-12} y={-90} width={24} height={90} fill="#8a5a3a" {...st} />
            <path d="M -90 -110 Q -110 -170 -60 -190 Q -50 -250 10 -240 Q 70 -260 85 -200 Q 125 -175 100 -125 Q 110 -80 60 -80 L -60 -80 Q -110 -80 -90 -110 Z" fill={c} {...st} />
            <path d="M 20 -100 Q 70 -100 86 -130 Q 100 -110 80 -90 Q 50 -82 20 -100 Z" fill={dk} />
            {[[-40, -180], [30, -205], [55, -150], [-55, -130]].map(([a, b], i) => <path key={i} d={`M ${a} ${b} q 8 -10 18 -4`} stroke={dk} strokeWidth={4} fill="none" strokeLinecap="round" />)}
          </g>
        )}
        {kind === 'pine' && (
          <g>
            <rect x={-10} y={-50} width={20} height={50} fill="#7a4f32" {...st} />
            <path d="M 0 -260 L 60 -170 L 30 -170 L 80 -100 L 45 -100 L 95 -40 L -95 -40 L -45 -100 L -80 -100 L -30 -170 L -60 -170 Z" fill={c} {...st} />
          </g>
        )}
        {kind === 'palm' && (
          <g>
            <path d="M -8 0 Q 10 -120 30 -240 L 44 -238 Q 26 -120 12 0 Z" fill="#9a6b45" {...st} />
            {[-150, -110, -60, -20, 20].map((a, i) => <path key={i} d="M 37 -240 Q 80 -270 140 -230 Q 90 -245 37 -230 Z" fill={c} transform={`rotate(${a + 90} 37 -238)`} {...st} />)}
          </g>
        )}
        {kind === 'dead' && (
          <path d="M -8 0 L -6 -120 L -40 -170 M -6 -120 L 4 -150 L 30 -200 M 4 -150 L -10 -220" stroke="#5a4636" strokeWidth={12} strokeLinecap="round" fill="none" />
        )}
      </g>
    );
  };

// Flat ground with a soft perspective band and specks.
export const Ground: React.FC<{y: number; color: string; w?: number; h?: number; stripe?: string; specks?: boolean}> = ({y, color, w = 1080, h = 1920, stripe, specks = true}) => (
  <g>
    <rect x={0} y={y} width={w} height={h - y} fill={color} />
    <rect x={0} y={y} width={w} height={12} fill={shade(color, 0.88)} />
    {stripe && <rect x={0} y={y + 28} width={w} height={14} fill={stripe} />}
    {specks && Array.from({length: 40}, (_, i) => <circle key={i} cx={(i * 197) % w} cy={y + 60 + ((i * 89) % (h - y - 80))} r={2.5} fill={shade(color, 0.8)} opacity={0.6} />)}
  </g>
);

// Water surface (sea / river / lake) with flat wave lines.
export const Water: React.FC<{y: number; color?: string; w?: number; h?: number; t?: number; calm?: boolean}> = ({y, color = '#4b9cc8', w = 1080, h = 1920, t = 0, calm}) => (
  <g>
    <rect x={0} y={y} width={w} height={h - y} fill={color} />
    <rect x={0} y={y} width={w} height={8} fill={shade(color, 1.35)} />
    {Array.from({length: calm ? 6 : 14}, (_, i) => {
      const yy = y + 40 + i * ((h - y) / (calm ? 6 : 14));
      const off = ((t * 40 + i * 90) % 200) - 100;
      return <path key={i} d={`M ${((i * 211) % w) + off} ${yy} q 20 -10 40 0 q 20 10 40 0`} stroke={shade(color, 1.3)} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />;
    })}
  </g>
);

// Generic building: house / station / hospital / lab / hangar. No real logos.
export const Building: React.FC<{x: number; y: number; w?: number; h?: number; wall?: string; roof?: string; kind?: 'house' | 'station' | 'hall' | 'tower' | 'shed'; sign?: string; windows?: number; lit?: boolean}> =
  ({x, y, w = 320, h = 260, wall = '#f3e6cc', roof = '#4f7a7a', kind = 'house', sign, windows = 2, lit}) => {
    const st = {stroke: INK, strokeWidth: OW * 0.9, strokeLinejoin: 'round' as const};
    const win = lit ? '#ffe7a3' : '#a9d4e6';
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x={-w / 2} y={-h} width={w} height={h} fill={wall} {...st} />
        <rect x={w * 0.18} y={-h} width={w * 0.32} height={h} fill={shade(wall, 0.9)} />
        <rect x={-w / 2} y={-h} width={w} height={h} fill="none" {...st} />
        {kind === 'house' || kind === 'station' ? (
          <path d={`M ${-w / 2 - 40} ${-h} L ${-w / 2 + 40} ${-h - h * 0.38} L ${w / 2 - 40} ${-h - h * 0.38} L ${w / 2 + 40} ${-h} Z`} fill={roof} {...st} />
        ) : kind === 'hall' ? (
          <path d={`M ${-w / 2 - 20} ${-h} L 0 ${-h - h * 0.3} L ${w / 2 + 20} ${-h} Z`} fill={roof} {...st} />
        ) : kind === 'shed' ? (
          <path d={`M ${-w / 2 - 20} ${-h} Q 0 ${-h - h * 0.5} ${w / 2 + 20} ${-h} Z`} fill={roof} {...st} />
        ) : (
          <rect x={-w / 2 - 10} y={-h - 24} width={w + 20} height={24} fill={roof} {...st} />
        )}
        {Array.from({length: windows}, (_, i) => {
          const ww = Math.min(80, (w * 0.7) / windows - 16);
          const wx = -w / 2 + (w / (windows + 1)) * (i + 1) - ww / 2;
          return (
            <g key={i}>
              <rect x={wx} y={-h * 0.72} width={ww} height={h * 0.36} fill={win} {...st} />
              <path d={`M ${wx + ww / 2} ${-h * 0.72} V ${-h * 0.36} M ${wx} ${-h * 0.54} H ${wx + ww}`} stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
        {kind !== 'tower' && <rect x={-w * 0.1} y={-h * 0.42} width={w * 0.2} height={h * 0.42} fill={shade(roof, 0.85)} {...st} />}
        {sign && (
          <g>
            <rect x={-sign.length * 13 - 20} y={-h - 18} width={sign.length * 26 + 40} height={52} rx={6} fill="#2f5a92" stroke="#f3e6cc" strokeWidth={4} />
            <text x={0} y={-h + 18} textAnchor="middle" fontFamily="Be Vietnam Pro" fontWeight={800} fontSize={32} fill="#fff">{sign}</text>
          </g>
        )}
      </g>
    );
  };

// ---------------- weather ----------------
export const Rain: React.FC<{t: number; w?: number; h?: number; n?: number; color?: string; slant?: number}> = ({t, w = 1080, h = 1920, n = 90, color = '#cfe3f0', slant = 0.25}) => (
  <g opacity={0.7}>
    {Array.from({length: n}, (_, i) => {
      const x0 = (i * 137.5) % w, sp = 1400 + (i % 5) * 160;
      const yy = ((t * sp + i * 311) % (h + 200)) - 100;
      return <path key={i} d={`M ${x0 + yy * slant} ${yy} l ${30 * slant} 30`} stroke={color} strokeWidth={4} strokeLinecap="round" />;
    })}
  </g>
);
export const Snow: React.FC<{t: number; w?: number; h?: number; n?: number}> = ({t, w = 1080, h = 1920, n = 70}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const sp = 70 + (i % 7) * 20;
      const yy = ((t * sp + i * 271) % (h + 60)) - 30;
      const xx = ((i * 157) % w) + Math.sin(t * 1.5 + i) * 20;
      return <circle key={i} cx={xx} cy={yy} r={4 + (i % 3) * 2.5} fill="#fff" opacity={0.9} />;
    })}
  </g>
);
export const Lightning: React.FC<{x: number; y: number; len?: number; o?: number}> = ({x, y, len = 600, o = 1}) => (
  <g opacity={o}>
    <path d={`M ${x} ${y} l -40 ${len * 0.3} l 50 0 l -60 ${len * 0.35} l 45 0 l -70 ${len * 0.35}`} stroke="#fff7c7" strokeWidth={14} fill="none" strokeLinejoin="round" />
    <path d={`M ${x} ${y} l -40 ${len * 0.3} l 50 0 l -60 ${len * 0.35} l 45 0 l -70 ${len * 0.35}`} stroke="#ffe066" strokeWidth={5} fill="none" strokeLinejoin="round" />
  </g>
);
// Smoke / ash / smog plume as stacked soft blobs. dark=1 for volcanic ash.
export const Plume: React.FC<{x: number; y: number; h?: number; w?: number; t?: number; dark?: number; seed?: number}> = ({x, y, h = 700, w = 260, t = 0, dark = 0.5, seed = 2}) => {
  const base = mix('#d8d2c8', '#4a4440', dark);
  return (
    <g>
      {Array.from({length: 14}, (_, i) => {
        const k = i / 13;
        const r = w * (0.35 + k * 0.7);
        const cx = x + Math.sin(i * 1.7 + seed + t * 0.6) * w * 0.25 * k;
        const cy = y - k * h;
        return <circle key={i} cx={cx} cy={cy} r={r} fill={shade(base, 0.9 + (i % 3) * 0.06)} opacity={0.95} />;
      })}
    </g>
  );
};
