import React from 'react';
import {INK, OW, shade} from '../style';

// ======================================================================================
// BASE OBJECTS: big structures and landforms in 2D side view, plus cross-sections.
// Bridge (suspension), Dam (spillway with radial gates), Volcano, Wave, Iceberg,
// CrossSection (layered ground with a mine, cave, crater lake or an upturned hull cut open).
// ======================================================================================
const st = (fill: string, w = OW) => ({fill, stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});

// Suspension bridge, side profile. arch: 1 = normal upward camber of the deck, 0 = flattened.
// sway: 0..1 twist wave along the deck (for a "dancing" bridge), phase animates it.
export const SuspensionBridge: React.FC<{x: number; y: number; w: number; tower?: number; c?: string; arch?: number; sway?: number; phase?: number; crowd?: number}> = ({x, y, w, tower = 520, c = '#c0362c', arch = 1, sway = 0, phase = 0, crowd = 0}) => {
  const L = x - w / 2, R = x + w / 2, t1 = L + w * 0.2, t2 = R - w * 0.2;
  const camber = 26 * arch;
  const deckY = (px: number) => {
    const u = (px - L) / w;
    return y - camber * Math.sin(Math.PI * u) + sway * 40 * Math.sin(u * Math.PI * 4 + phase);
  };
  const N = 60;
  const deck = Array.from({length: N + 1}, (_, i) => { const px = L + (w * i) / N; return [px, deckY(px)]; });
  const topY = y - tower;
  const cable = (a: number, b: number, sagTo: number) => Array.from({length: 31}, (_, i) => { const u = i / 30; const px = a + (b - a) * u; return [px, topY + 20 + (sagTo - topY - 20) * (1 - Math.pow(2 * u - 1, 2))]; });
  const main = [...cable(L - 20, t1, y - 60).map(([px, py], i) => [px, i === 0 ? y + 10 : py]), ...cable(t1, t2, y - 40), ...cable(t2, R + 20, y - 60).map(([px, py], i, arr) => [px, i === arr.length - 1 ? y + 10 : py])];
  // side spans: straight-ish lines from anchors to tower tops
  const span1 = [[L - 20, y + 10], [t1, topY + 20]], span3 = [[t2, topY + 20], [R + 20, y + 10]];
  const mid = cable(t1, t2, y - 40 * (0.6 + 0.4 * arch));
  const P = (a: number[][]) => a.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
  const Tower = ({tx}: {tx: number}) => (
    <g>
      <rect x={tx - 26} y={topY} width={52} height={tower + 160} {...st(c)} />
      {[0.15, 0.4, 0.68].map((k) => <rect key={k} x={tx - 26} y={topY + tower * k} width={52} height={22} fill={shade(c, 0.8)} stroke={INK} strokeWidth={4} />)}
      <rect x={tx - 34} y={topY - 14} width={68} height={22} rx={4} {...st(shade(c, 0.9))} />
    </g>
  );
  return (
    <g>
      {/* hangers */}
      {mid.filter((_, i) => i % 2 === 0).map(([px, py], i) => <path key={i} d={`M ${px} ${py} L ${px} ${deckY(px) - 10}`} stroke={shade(c, 0.85)} strokeWidth={3} />)}
      <polyline points={P(span1)} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" /><polyline points={P(span1)} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />
      <polyline points={P(span3)} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" /><polyline points={P(span3)} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />
      <polyline points={P(mid)} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" /><polyline points={P(mid)} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />
      <Tower tx={t1} /><Tower tx={t2} />
      {/* deck girder */}
      <polygon points={P([...deck.map(([px, py]) => [px, py - 14]), ...[...deck].reverse().map(([px, py]) => [px, py + 26])])} {...st(c)} />
      <polyline points={P(deck.map(([px, py]) => [px, py + 6]))} fill="none" stroke={shade(c, 0.75)} strokeWidth={6} />
      {crowd > 0 && deck.filter((_, i) => i % 1 === 0).map(([px, py], i) => (
        Array.from({length: Math.round(crowd * 3)}, (_, k) => <circle key={`${i}-${k}`} cx={px + k * 5 - 5} cy={py - 22 - (k % 2) * 6} r={5.5} fill={['#f4c430', '#4a78c2', '#d9443a', '#6aa84f', '#f7f4ee'][(i + k) % 5]} stroke={INK} strokeWidth={2} />)
      ))}
    </g>
  );
};

// Concrete dam with a spillway of radial (tainter) gates. open[i]: 0 closed .. 1 fully open.
export const Dam: React.FC<{x: number; y: number; w: number; h: number; gates?: number; open?: number[]; flow?: number; lake?: number; c?: string}> = ({x, y, w, h, gates = 5, open = [], flow = 0, lake = 0.85, c = '#d9d3c7'}) => {
  const L = x - w / 2, top = y - h;
  const gw = (w * 0.7) / gates, g0 = x - (gw * gates) / 2;
  return (
    <g>
      {/* lake behind */}
      <rect x={L - 200} y={y - h * lake} width={w + 400} height={h * lake - 40} fill="#5b9ec9" opacity={0.6} />
      {/* dam face */}
      <path d={`M ${L} ${top} L ${L + w} ${top} L ${L + w + 40} ${y} L ${L - 40} ${y} Z`} {...st(c)} />
      <rect x={L - 10} y={top - 26} width={w + 20} height={30} {...st(shade(c, 0.9))} />
      {Array.from({length: gates}, (_, i) => {
        const gx = g0 + i * gw, o = Math.max(0, Math.min(1, open[i] ?? 0));
        const gh = h * 0.28, lift = gh * o;
        return (
          <g key={i}>
            <rect x={gx + 6} y={top + 10} width={gw - 12} height={gh + 20} fill="#2c3a46" />
            {o > 0 && flow > 0 && <path d={`M ${gx + 12} ${top + gh + 20} C ${gx + 10} ${top + h * 0.6} ${gx} ${y - 60} ${gx - 10} ${y} L ${gx + gw + 10} ${y} C ${gx + gw} ${y - 60} ${gx + gw - 10} ${top + h * 0.6} ${gx + gw - 12} ${top + gh + 20} Z`} fill="#eaf5fb" stroke={INK} strokeWidth={3} opacity={0.95} />}
            <path d={`M ${gx + 8} ${top + 14 - lift} Q ${gx + gw / 2} ${top + 4 - lift} ${gx + gw - 8} ${top + 14 - lift} L ${gx + gw - 8} ${top + 14 + gh - lift} Q ${gx + gw / 2} ${top + 4 + gh - lift} ${gx + 8} ${top + 14 + gh - lift} Z`} {...st('#7a8592', 4)} />
            <path d={`M ${gx + gw / 2} ${top + 14 + gh / 2 - lift} L ${gx + gw / 2} ${top - 20}`} stroke={INK} strokeWidth={4} />
            <circle cx={gx + gw / 2} cy={top - 20} r={10} {...st('#9aa3ad', 3)} />
          </g>
        );
      })}
      {Array.from({length: gates + 1}, (_, i) => <rect key={i} x={g0 + i * gw - 8} y={top - 30} width={16} height={h * 0.45} {...st(shade(c, 0.85), 3)} />)}
    </g>
  );
};

// Volcano cone with crater; island=true sits it in the sea.
export const Volcano: React.FC<{x: number; y: number; w: number; h: number; c?: string; island?: boolean; glow?: number; snow?: boolean}> = ({x, y, w, h, c = '#6b5a4e', island, glow = 0, snow}) => {
  const L = x - w / 2, R = x + w / 2, cw = w * 0.14;
  const d = `M ${L} ${y} C ${L + w * 0.2} ${y - h * 0.3} ${x - cw * 1.6} ${y - h * 0.9} ${x - cw} ${y - h} L ${x - cw * 0.5} ${y - h + 16} L ${x + cw * 0.4} ${y - h + 12} L ${x + cw} ${y - h} C ${x + cw * 1.6} ${y - h * 0.9} ${R - w * 0.2} ${y - h * 0.3} ${R} ${y} Z`;
  return (
    <g>
      <path d={d} {...st(c)} />
      <path d={`M ${x + cw} ${y - h} C ${x + cw * 1.6} ${y - h * 0.9} ${R - w * 0.2} ${y - h * 0.3} ${R} ${y} L ${x + w * 0.1} ${y} C ${x + w * 0.12} ${y - h * 0.5} ${x + cw * 0.9} ${y - h * 0.8} ${x + cw} ${y - h} Z`} fill={shade(c, 0.82)} />
      {snow && <path d={`M ${x - cw * 1.4} ${y - h * 0.86} L ${x - cw} ${y - h} L ${x + cw} ${y - h} L ${x + cw * 1.5} ${y - h * 0.84} L ${x + cw * 0.6} ${y - h * 0.9} L ${x} ${y - h * 0.82} L ${x - cw * 0.6} ${y - h * 0.9} Z`} fill="#f4f1ea" />}
      {glow > 0 && <ellipse cx={x} cy={y - h + 6} rx={cw * 1.2} ry={14} fill="#f48a2c" opacity={glow} />}
      <path d={d} fill="none" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
      {island && <path d={`M ${L - 80} ${y} Q ${x} ${y + 30} ${R + 80} ${y}`} fill="none" stroke="#eaf5fb" strokeWidth={8} strokeLinecap="round" />}
    </g>
  );
};

// Breaking wave (storm wave, tsunami, megatsunami by height).
export const Wave: React.FC<{x: number; y: number; w: number; h: number; c?: string; foam?: boolean}> = ({x, y, w, h, c = '#2f6f9a', foam = true}) => {
  const L = x - w / 2, R = x + w / 2;
  const d = `M ${L} ${y} C ${L + w * 0.3} ${y} ${L + w * 0.45} ${y - h * 0.9} ${L + w * 0.68} ${y - h} C ${L + w * 0.86} ${y - h * 1.04} ${R} ${y - h * 0.8} ${R - w * 0.06} ${y - h * 0.62} C ${R - w * 0.12} ${y - h * 0.72} ${R - w * 0.2} ${y - h * 0.7} ${R - w * 0.2} ${y - h * 0.5} C ${R - w * 0.2} ${y - h * 0.2} ${R} ${y - h * 0.1} ${R + 20} ${y} Z`;
  return (
    <g>
      <path d={d} {...st(c)} />
      <path d={`M ${L + w * 0.4} ${y} C ${L + w * 0.5} ${y - h * 0.5} ${L + w * 0.58} ${y - h * 0.8} ${L + w * 0.68} ${y - h * 0.92} C ${L + w * 0.6} ${y - h * 0.6} ${L + w * 0.62} ${y - h * 0.3} ${L + w * 0.7} ${y} Z`} fill={shade(c, 1.2)} opacity={0.7} />
      {foam && <path d={`M ${L + w * 0.6} ${y - h * 0.98} C ${L + w * 0.75} ${y - h * 1.1} ${R} ${y - h * 0.9} ${R - w * 0.06} ${y - h * 0.62} C ${R - w * 0.1} ${y - h * 0.72} ${R - w * 0.18} ${y - h * 0.68} ${R - w * 0.2} ${y - h * 0.56} C ${R - w * 0.24} ${y - h * 0.8} ${L + w * 0.75} ${y - h * 0.9} ${L + w * 0.6} ${y - h * 0.98} Z`} {...st('#f4f8fb', 4)} />}
    </g>
  );
};

// Iceberg with the bigger part under water (waterline at y).
export const Iceberg: React.FC<{x: number; y: number; s?: number; under?: boolean}> = ({x, y, s = 1, under = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {under && <path d="M -150 0 L -190 120 L -120 260 L 40 300 L 180 200 L 200 40 L 150 0 Z" fill="#a9d4e6" stroke={INK} strokeWidth={4} opacity={0.55} />}
    <path d="M -110 0 L -80 -90 L -30 -120 L 10 -190 L 50 -110 L 110 -80 L 140 0 Z" {...st('#f2f8fb')} />
    <path d="M 10 -190 L 50 -110 L 110 -80 L 140 0 L 40 0 L 30 -100 Z" fill="#cfe5ef" />
    <path d="M -110 0 L -80 -90 L -30 -120 L 10 -190 L 50 -110 L 110 -80 L 140 0 Z" fill="none" stroke={INK} strokeWidth={OW} strokeLinejoin="round" />
  </g>
);

// Cross-section of the ground. kind picks the cut-away feature inside the layers.
export type SectionKind = 'soil' | 'mine' | 'cave' | 'crater-lake' | 'ship-upside-down';
export const CrossSection: React.FC<{x: number; y: number; w: number; h: number; kind: SectionKind; progress?: number; water?: number}> = ({x, y, w, h, kind, progress = 1, water = 0.5}) => {
  const L = x - w / 2, top = y - h;
  const layers = kind === 'ship-upside-down' ? [] : [['#8bb35a', 0.04], ['#a7835d', 0.18], ['#8e6e52', 0.3], ['#76604e', 0.48]] as [string, number][];
  const clip = `cs-${Math.round(x)}-${Math.round(y)}-${kind}`;
  return (
    <g>
      <defs><clipPath id={clip}><rect x={L} y={top} width={w} height={h} rx={26} /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        {kind === 'ship-upside-down' ? (
          <g>
            <rect x={L} y={top} width={w} height={h} fill="#0f2a3d" />
            {/* upturned hull: deck on the seabed side, keel up */}
            <path d={`M ${L + w * 0.08} ${top + h * 0.75} L ${L + w * 0.92} ${top + h * 0.75} L ${L + w * 0.86} ${top + h * 0.28} Q ${x} ${top + h * 0.12} ${L + w * 0.14} ${top + h * 0.28} Z`} {...st('#3e4a56')} />
            {/* keel line, rudder and propeller on top read as 'upside down' */}
            <path d={`M ${L + w * 0.2} ${top + h * 0.22} Q ${x} ${top + h * 0.1} ${L + w * 0.8} ${top + h * 0.22}`} fill="none" stroke="#8f2d24" strokeWidth={10} />
            <path d={`M ${L + w * 0.84} ${top + h * 0.3} L ${L + w * 0.9} ${top + h * 0.12} L ${L + w * 0.95} ${top + h * 0.14} L ${L + w * 0.9} ${top + h * 0.32} Z`} {...st('#5a636e', 4)} />
            <g transform={`translate(${L + w * 0.8} ${top + h * 0.2})`}>
              <ellipse cx={0} cy={-18} rx={10} ry={20} {...st('#c9a24a', 3)} /><ellipse cx={0} cy={18} rx={10} ry={20} {...st('#c9a24a', 3)} /><circle r={7} {...st('#8c7340', 3)} />
            </g>
            {/* compartments */}
            {[0.24, 0.38, 0.62, 0.76].map((k) => <path key={k} d={`M ${L + w * k} ${top + h * 0.26} L ${L + w * k} ${top + h * 0.75}`} stroke="#22303c" strokeWidth={6} />)}
            {/* upturned railings along what was the deck */}
            {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${L + w * (0.1 + i * 0.058)} ${top + h * 0.75} L ${L + w * (0.1 + i * 0.058)} ${top + h * 0.8}`} stroke="#9aa3ad" strokeWidth={4} />)}
            <path d={`M ${L + w * 0.1} ${top + h * 0.8} L ${L + w * 0.9} ${top + h * 0.8}`} stroke="#9aa3ad" strokeWidth={4} />
            <rect x={L + w * 0.38} y={top + h * 0.3} width={w * 0.24} height={h * 0.3} {...st('#22303c', 4)} />
            <rect x={L + w * 0.38} y={top + h * 0.3} width={w * 0.24} height={h * 0.3 * (1 - water)} fill="#c9a77a" opacity={0.25} />
            <rect x={L + w * 0.38} y={top + h * 0.3 + h * 0.3 * (1 - water)} width={w * 0.24} height={h * 0.3 * water} fill="#2b6f95" opacity={0.85} />
            <rect x={L} y={top + h * 0.86} width={w} height={h * 0.14} fill="#c2ab7d" stroke={INK} strokeWidth={4} />
          </g>
        ) : (
          <g>
            <rect x={L} y={top} width={w} height={h} fill={layers[layers.length - 1][0]} />
            {layers.map(([c, at], i) => <path key={i} d={`M ${L} ${top + h * at} Q ${L + w * 0.3} ${top + h * (at + 0.03)} ${x} ${top + h * at} T ${L + w} ${top + h * at} L ${L + w} ${y} L ${L} ${y} Z`} fill={c} stroke={INK} strokeWidth={3} />)}
            {kind === 'mine' && (
              <g>
                <path d={`M ${x - 60} ${top + h * 0.04} L ${x - 60} ${top + h * 0.04 + (h * 0.82) * progress}`} stroke="#2d241f" strokeWidth={22} strokeDasharray="6 10" />
                <path d={`M ${x - 60} ${top + h * 0.04} L ${x - 60} ${top + h * 0.04 + (h * 0.82) * progress}`} stroke="#f4c430" strokeWidth={6} />
                <path d={`M ${L + w * 0.12} ${top + h * 0.88} Q ${x} ${top + h * 0.78} ${L + w * 0.88} ${top + h * 0.9}`} fill="none" stroke="#2d241f" strokeWidth={30} strokeLinecap="round" />
                <ellipse cx={x + w * 0.18} cy={top + h * 0.88} rx={w * 0.12} ry={36} {...st('#3a2f28')} />
                <circle cx={x + w * 0.18} cy={top + h * 0.88} r={10} fill="#f4c430" />
              </g>
            )}
            {kind === 'cave' && (
              <g>
                <path d={`M ${L} ${top + h * 0.3} C ${L + w * 0.2} ${top + h * 0.34} ${L + w * 0.3} ${top + h * 0.5} ${x} ${top + h * 0.52} C ${L + w * 0.7} ${top + h * 0.54} ${L + w * 0.8} ${top + h * 0.7} ${L + w} ${top + h * 0.72} L ${L + w} ${top + h * 0.82} C ${L + w * 0.8} ${top + h * 0.8} ${L + w * 0.7} ${top + h * 0.64} ${x} ${top + h * 0.64} C ${L + w * 0.3} ${top + h * 0.62} ${L + w * 0.2} ${top + h * 0.44} ${L} ${top + h * 0.42} Z`} {...st('#2a2320')} />
                <path d={`M ${L} ${top + h * (0.42 - 0.1 * water)} L ${L + w} ${top + h * (0.82 - 0.1 * water)} L ${L + w} ${top + h * 0.82} L ${L} ${top + h * 0.42} Z`} fill="#3d7fb0" opacity={0.75} />
                <ellipse cx={L + w * 0.86} cy={top + h * 0.74} rx={60} ry={18} fill="#c2ab7d" stroke={INK} strokeWidth={3} />
              </g>
            )}
            {kind === 'crater-lake' && (
              <g>
                <path d={`M ${L + w * 0.1} ${top + h * 0.04} Q ${x} ${top + h * 0.9} ${L + w * 0.9} ${top + h * 0.04} Z`} fill="#4f93bf" stroke={INK} strokeWidth={4} />
                <path d={`M ${L + w * 0.27} ${top + h * 0.5} Q ${x} ${top + h * 0.95} ${L + w * 0.73} ${top + h * 0.5} Z`} fill="#c8c27a" opacity={0.75} />
                {Array.from({length: 7}, (_, i) => <circle key={i} cx={x - 80 + i * 26} cy={top + h * 0.62 + (i % 3) * 24} r={7} fill="#f3ead8" opacity={0.8} />)}
              </g>
            )}
          </g>
        )}
      </g>
      <rect x={L} y={top} width={w} height={h} rx={26} fill="none" stroke={INK} strokeWidth={OW * 1.4} />
    </g>
  );
};
