import React from 'react';
import {INK, OW, shade} from '../style';

// ======================================================================================
// BASE OBJECTS: things / props. Each is a parametric 2D shape in the same outline style;
// scripts uplift them (Cylinder -> rescue capsule, Truss -> mine headframe or radio mast...).
// ======================================================================================
const st = (fill: string, w = OW) => ({fill, stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const});

// Upright cylinder with optional coloured bands (rescue capsule, tank, boiler, silo).
export const Cylinder: React.FC<{x: number; y: number; w: number; h: number; c?: string; bands?: {at: number; h: number; c: string}[]; domeTop?: boolean; domeBottom?: boolean; window?: boolean}> =
  ({x, y, w, h, c = '#eef0f2', bands = [], domeTop, domeBottom, window}) => {
    const r = w / 2;
    const top = y - h;
    const body = `M ${x - r} ${top + (domeTop ? r * 0.6 : 0)} ${domeTop ? `Q ${x - r} ${top - r * 0.3} ${x} ${top - r * 0.35} Q ${x + r} ${top - r * 0.3} ${x + r} ${top + r * 0.6}` : `L ${x + r} ${top}`} L ${x + r} ${y - (domeBottom ? r * 0.6 : 0)} ${domeBottom ? `Q ${x + r} ${y + r * 0.3} ${x} ${y + r * 0.35} Q ${x - r} ${y + r * 0.3} ${x - r} ${y - r * 0.6}` : `L ${x - r} ${y}`} Z`;
    const id = `cy${Math.round(x)}${Math.round(y)}`;
    return (
      <g>
        <defs><clipPath id={id}><path d={body} /></clipPath></defs>
        <path d={body} fill={c} />
        <g clipPath={`url(#${id})`}>
          {bands.map((b, i) => <rect key={i} x={x - r} y={top + b.at * h} width={w} height={b.h * h} fill={b.c} />)}
          <rect x={x + r * 0.3} y={top - r} width={r * 0.7} height={h + r * 2} fill="#000" opacity={0.12} />
          <rect x={x - r * 0.75} y={top - r} width={r * 0.18} height={h + r * 2} fill="#fff" opacity={0.35} />
        </g>
        {window && <rect x={x - r * 0.35} y={top + h * 0.25} width={r * 0.7} height={h * 0.14} rx={8} {...st('#6aa6c8', OW * 0.7)} />}
        <path d={body} fill="none" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
      </g>
    );
  };

// Lattice tower / frame (mine headframe, radio mast, launch tower, crane).
export const Truss: React.FC<{x: number; y: number; w: number; h: number; c?: string; wheel?: boolean; taper?: number; spin?: number}> = ({x, y, w, h, c = '#b5473a', wheel, taper = 0.45, spin = 0}) => {
  const tw = w * taper;
  const n = Math.max(3, Math.round(h / 90));
  const L = (k: number) => x - w / 2 + ((w - tw) / 2) * k;
  const Rr = (k: number) => x + w / 2 - ((w - tw) / 2) * k;
  const lines: string[] = [];
  for (let i = 0; i < n; i++) {
    const k0 = i / n, k1 = (i + 1) / n;
    const y0 = y - h * k0, y1 = y - h * k1;
    lines.push(`M ${L(k0)} ${y0} L ${Rr(k1)} ${y1} M ${Rr(k0)} ${y0} L ${L(k1)} ${y1} M ${L(k1)} ${y1} L ${Rr(k1)} ${y1}`);
  }
  return (
    <g>
      <path d={lines.join(' ')} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={lines.join(' ')} stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
      {[[L(0), y, L(1), y - h], [Rr(0), y, Rr(1), y - h]].map(([a, b, cc, d], i) => (
        <g key={i}><path d={`M ${a} ${b} L ${cc} ${d}`} stroke={INK} strokeWidth={18} strokeLinecap="round" /><path d={`M ${a} ${b} L ${cc} ${d}`} stroke={c} strokeWidth={9} strokeLinecap="round" /></g>
      ))}
      {wheel && (
        <g>
          <circle cx={x} cy={y - h - 10} r={tw * 0.9} {...st('none', OW * 1.6)} />
          <circle cx={x} cy={y - h - 10} r={tw * 0.9} fill="none" stroke={shade(c, 1.2)} strokeWidth={6} />
          {[0, 45, 90, 135].map((a) => a + spin).map((a, i) => <path key={i} d={`M ${x - Math.cos((a * Math.PI) / 180) * tw * 0.9} ${y - h - 10 - Math.sin((a * Math.PI) / 180) * tw * 0.9} L ${x + Math.cos((a * Math.PI) / 180) * tw * 0.9} ${y - h - 10 + Math.sin((a * Math.PI) / 180) * tw * 0.9}`} stroke={INK} strokeWidth={4} />)}
          <circle cx={x} cy={y - h - 10} r={10} {...st('#4a4f57', 3)} />
        </g>
      )}
    </g>
  );
};

// Box / crate / machine housing with simple shading.
export const Crate: React.FC<{x: number; y: number; w: number; h: number; c?: string; depth?: number; label?: string}> = ({x, y, w, h, c = '#c99a5b', depth = 0.25, label}) => {
  const d = w * depth;
  return (
    <g>
      <path d={`M ${x - w / 2} ${y - h} L ${x - w / 2 + d} ${y - h - d * 0.6} L ${x + w / 2 + d} ${y - h - d * 0.6} L ${x + w / 2} ${y - h} Z`} {...st(shade(c, 1.15))} />
      <path d={`M ${x + w / 2} ${y} L ${x + w / 2 + d} ${y - d * 0.6} L ${x + w / 2 + d} ${y - h - d * 0.6} L ${x + w / 2} ${y - h} Z`} {...st(shade(c, 0.8))} />
      <rect x={x - w / 2} y={y - h} width={w} height={h} {...st(c)} />
      {label && <text x={x} y={y - h / 2 + 12} textAnchor="middle" fontFamily="Be Vietnam Pro" fontWeight={800} fontSize={Math.min(40, w / label.length * 1.4)} fill={INK}>{label}</text>}
    </g>
  );
};

// Screen / sign / note panel for numbers and short words.
export const Panel: React.FC<{x: number; y: number; w: number; h: number; c?: string; text?: string; color?: string; size?: number; rot?: number}> = ({x, y, w, h, c = '#fbf6ea', text, color = INK, size = 44, rot = 0}) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    <rect x={x - w / 2 + 8} y={y - h / 2 + 10} width={w} height={h} rx={14} fill="#000" opacity={0.15} />
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={14} {...st(c)} />
    {text && <text x={x} y={y + size * 0.35} textAnchor="middle" fontFamily="Be Vietnam Pro" fontWeight={800} fontSize={size} fill={color}>{text}</text>}
  </g>
);

// Rock / boulder / rubble pile.
export const Rock: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#9a8f84'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -70 0 L -60 -40 L -20 -66 L 30 -60 L 66 -30 L 72 0 Z" {...st(c)} />
    <path d="M 30 -60 L 66 -30 L 72 0 L 20 0 Z" fill={shade(c, 0.85)} />
    <path d="M -70 0 L -60 -40 L -20 -66 L 30 -60 L 66 -30 L 72 0 Z" fill="none" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
  </g>
);
