import React from "react";
import type { Place } from "../../tv/Shot";
import { INK, mix } from "../style";

const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };

export const Bubbles: React.FC<{ t: number; x: number; y: number; n?: number; w?: number; rise?: number; r?: number }> = ({ t, x, y, n = 10, w = 60, rise = 700, r = 14 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const k = (t * (0.16 + rnd(i) * 0.1) + i / n) % 1;
      return <circle key={i} cx={x + (rnd(i + 9) - 0.5) * w + Math.sin(t * 2 + i * 2) * 14 * k} cy={y - k * rise} r={r * (0.45 + rnd(i + 20) * 0.7) * (0.6 + k * 0.6)}
        fill="#d8f1f8" fillOpacity={0.35} stroke="#eefaff" strokeWidth={3} opacity={1 - k * k} />;
    })}
  </g>
);

/** Open water. deep 0 = just under the surface, 1 = almost no light left. */
export const Depth: React.FC<{ t: number; deep: number; bed?: number; id: string }> = ({ t, deep, bed, id }) => {
  const top = mix("#4fb0cf", "#12384f", deep), low = mix("#1d6a8f", "#050f1a", deep), sand = mix("#b59f74", "#2b3640", deep);
  return (
    <g>
      <defs>
        <linearGradient id={`sea-${id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient>
        <linearGradient id={`ray-${id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#dff6ff" stopOpacity={0.34 * (1 - deep * 0.8)} /><stop offset="1" stopColor="#dff6ff" stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#sea-${id})`} />
      {[80, 330, 610, 860].map((x, i) => {
        const sway = Math.sin(t * 0.5 + i) * 26;
        return <path key={i} d={`M ${x} -10 L ${x + 110} -10 L ${x + 20 + sway - i * 30} 1250 L ${x - 210 + sway - i * 30} 1250 Z`} fill={`url(#ray-${id})`} />;
      })}
      {bed !== undefined && (
        <g>
          <path d={`M 0 ${bed + 26} Q 200 ${bed - 24} 430 ${bed + 14} T 820 ${bed + 6} T 1080 ${bed + 20} L 1080 1920 L 0 1920 Z`} fill={sand} stroke={INK} strokeWidth={5} />
          {[90, 300, 720, 960].map((x, i) => <path key={i} d={`M ${x} ${bed + 90 + i * 24} q 40 -14 84 0`} stroke={mix(sand, "#000000", 0.25)} strokeWidth={7} strokeLinecap="round" fill="none" />)}
        </g>
      )}
      {Array.from({ length: 46 }, (_, i) => (
        <circle key={i} cx={(rnd(i) * 1120 + t * (6 + rnd(i + 3) * 12)) % 1100 - 10} cy={(rnd(i + 50) * 1920 + t * 16) % 1920} r={2 + rnd(i + 80) * 3} fill="#d8eef5" opacity={0.18 + rnd(i + 30) * 0.3} />
      ))}
    </g>
  );
};
export const depthPlace = (id: string, deep: number, bed?: number): Place => {
  const P: Place = ({ t }) => <Depth t={t} deep={deep} bed={bed} id={id} />;
  P.indoor = true;
  return P;
};

/** Light cone of a torch, from (x,y) towards angle a (degrees, 0 = right). */
export const Beam: React.FC<{ x: number; y: number; a: number; len?: number; spread?: number; o?: number; id: string }> = ({ x, y, a, len = 800, spread = 15, o = 0.6, id }) => {
  const h = Math.tan((spread * Math.PI) / 180) * len;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} style={{ mixBlendMode: "screen" }}>
      <defs><linearGradient id={`beam-${id}`}><stop stopColor="#fff3b8" stopOpacity={o} /><stop offset="0.6" stopColor="#ffe89a" stopOpacity={o * 0.45} /><stop offset="1" stopColor="#ffe89a" stopOpacity={0} /></linearGradient></defs>
      <path d={`M 0 -12 L ${len} ${-h} Q ${len * 1.08} 0 ${len} ${h} L 0 12 Z`} fill={`url(#beam-${id})`} />
    </g>
  );
};

/** Darkness with a soft hole of light in it. */
export const Dark: React.FC<{ x: number; y: number; r: number; o?: number; id: string }> = ({ x, y, r, o = 0.86, id }) => (
  <g>
    <defs>
      <radialGradient id={`dark-${id}`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}>
        <stop offset="0.35" stopColor="#04101a" stopOpacity={0} /><stop offset="1" stopColor="#04101a" stopOpacity={o} />
      </radialGradient>
    </defs>
    <rect x={-60} y={-60} width={1200} height={2040} fill={`url(#dark-${id})`} />
  </g>
);

/** Upturned hull lying on the bed, simple side view. Origin = middle of the deck line. */
export const Wreck: React.FC<{ x: number; y: number; s?: number; rot?: number; c?: string }> = ({ x, y, s = 1, rot = 0, c = "#a5402f" }) => {
  const st = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {/* wheelhouse and funnel now hang below the deck */}
      <path d="M 40 0 L 40 62 L 210 62 L 230 0 Z" fill="#d8d3c4" {...st} />
      <path d="M 76 62 L 76 116 L 186 116 L 196 62 Z" fill="#c6c1b2" {...st} />
      {[92, 124, 156].map((k) => <rect key={k} x={k} y={74} width={22} height={24} rx={4} fill="#22384a" stroke={INK} strokeWidth={4} />)}
      <rect x={-40} y={0} width={46} height={74} fill="#f2c13a" {...st} />
      <path d="M -330 0 L -316 -120 Q -300 -170 -230 -176 L 210 -176 Q 330 -150 372 0 Z" fill="#3a3f46" {...st} />
      <path d="M -330 0 L -324 -54 L 356 -54 L 372 0 Z" fill={c} {...st} />
      <path d="M -240 -176 L 200 -176 L 180 -200 L -220 -200 Z" fill="#2c3138" {...st} />
      {/* rudder and propeller on top: the ship is upside down */}
      <path d="M -330 -110 L -372 -226 L -300 -214 L -288 -160 Z" fill="#5a636e" {...st} />
      <g transform="translate(-262 -206)"><ellipse cy={-26} rx={11} ry={26} fill="#c9a24a" stroke={INK} strokeWidth={4} /><ellipse cy={26} rx={11} ry={26} fill="#c9a24a" stroke={INK} strokeWidth={4} /><circle r={9} fill="#8c7340" stroke={INK} strokeWidth={4} /></g>
      <path d="M -300 -22 L 340 -22" stroke="#f3e6cc" strokeWidth={8} opacity={0.6} />
    </g>
  );
};
