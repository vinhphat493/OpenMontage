import React from 'react';
import {INK, OW, shade} from '../style';
import {FONT} from '../../fonts';

// ======================================================================================
// BASE OBJECTS: on-screen info (cards, gauges, meters, timers, rulers, switch panels).
// Same paper-and-ink look as the scenes so numbers feel part of the picture book.
// All accept a 0..1 progress value so a scene can animate them by frame.
// ======================================================================================
const st = (fill: string, w = OW) => ({fill, stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});
const PAPER = '#fbf6ea';
const Txt: React.FC<{x: number; y: number; size?: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x, y, size = 44, w = 800, c = INK, a = 'middle', children}) => (
  <text x={x} y={y} textAnchor={a} fontFamily={FONT} fontWeight={w} fontSize={size} fill={c}>{children}</text>
);
const Card: React.FC<{x: number; y: number; w: number; h: number; c?: string; children?: React.ReactNode}> = ({x, y, w, h, c = PAPER, children}) => (
  <g>
    <rect x={x - w / 2 + 8} y={y - h / 2 + 10} width={w} height={h} rx={22} fill="#000" opacity={0.18} />
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={22} {...st(c)} />
    {children}
  </g>
);

// Date stamp: "27 · 8 · 1883" with an optional small place line.
export const DateCard: React.FC<{x: number; y: number; date: string; place?: string; c?: string}> = ({x, y, date, place, c}) => (
  <Card x={x} y={y} w={Math.max(360, date.length * 34 + 80)} h={place ? 170 : 120} c={c}>
    <Txt x={x} y={y + (place ? -8 : 18)} size={58}>{date}</Txt>
    {place && <Txt x={x} y={y + 52} size={34} w={600} c={shade(INK, 1.4)}>{place}</Txt>}
  </Card>
);

// Big number with a unit and caption. progress counts the number up.
export const NumberCard: React.FC<{x: number; y: number; value: number; unit?: string; caption?: string; progress?: number; decimals?: number; c?: string; accent?: string}> = ({x, y, value, unit, caption, progress = 1, decimals = 0, c, accent = '#d9443a'}) => {
  const v = (value * Math.min(1, Math.max(0, progress))).toLocaleString('vi-VN', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
  return (
    <Card x={x} y={y} w={Math.max(620, v.length * 66 + (unit ? unit.length * 30 + 40 : 0) + 80, (caption ?? '').length * 19 + 80)} h={caption ? 260 : 200} c={c}>
      <Txt x={x} y={y + (caption ? 10 : 34)} size={110} c={accent}>{v}{unit ? <tspan fontSize={52} fill={INK}> {unit}</tspan> : null}</Txt>
      {caption && <Txt x={x} y={y + 84} size={36} w={600}>{caption}</Txt>}
    </Card>
  );
};

// Respectful card for loss of life: muted colours, no red, a small candle.
export const MemorialCard: React.FC<{x: number; y: number; lines: string[]}> = ({x, y, lines}) => (
  <Card x={x} y={y} w={760} h={120 + lines.length * 56} c="#efe9df">
    <g transform={`translate(${x} ${y - 30 - lines.length * 24})`}>
      <rect x={-12} y={-10} width={24} height={46} rx={5} {...st('#f7f2e6', 4)} />
      <path d="M 0 -14 C -10 -30 0 -44 0 -50 C 0 -44 10 -30 0 -14 Z" fill="#f4c430" stroke={INK} strokeWidth={3} />
    </g>
    {lines.map((l, i) => <Txt key={i} x={x} y={y + 30 + i * 56 - (lines.length - 1) * 20} size={40} w={700} c="#4b3d36">{l}</Txt>)}
  </Card>
);

// Side-by-side comparison (before/after, expected/actual, myth/science).
export const CompareCard: React.FC<{x: number; y: number; left: [string, string]; right: [string, string]; arrow?: boolean}> = ({x, y, left, right, arrow = true}) => (
  <g>
    <Card x={x - 230} y={y} w={400} h={240}><Txt x={x - 230} y={y - 30} size={34} w={600}>{left[0]}</Txt><Txt x={x - 230} y={y + 50} size={64}>{left[1]}</Txt></Card>
    <Card x={x + 230} y={y} w={400} h={240} c="#fff3d6"><Txt x={x + 230} y={y - 30} size={34} w={600}>{right[0]}</Txt><Txt x={x + 230} y={y + 50} size={64} c="#d9443a">{right[1]}</Txt></Card>
    {arrow && <path d={`M ${x - 24} ${y} L ${x + 22} ${y} M ${x + 6} ${y - 16} L ${x + 24} ${y} L ${x + 6} ${y + 16}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
  </g>
);

// Round dial gauge: altimeter, fuel, pressure, speed, O2 / CO2. value 0..1 along the arc.
export const Gauge: React.FC<{x: number; y: number; r?: number; value: number; label?: string; ticks?: string[]; danger?: [number, number]; c?: string}> = ({x, y, r = 150, value, label, ticks = [], danger, c = '#2f3640'}) => {
  const a0 = -220, a1 = 40;
  const ang = (v: number) => ((a0 + (a1 - a0) * v) * Math.PI) / 180;
  const P = (v: number, rr: number) => [x + Math.cos(ang(v)) * rr, y + Math.sin(ang(v)) * rr];
  const arc = (v0: number, v1: number, rr: number) => { const [sx, sy] = P(v0, rr), [ex, ey] = P(v1, rr); return `M ${sx} ${sy} A ${rr} ${rr} 0 ${(v1 - v0) * 260 > 180 ? 1 : 0} 1 ${ex} ${ey}`; };
  const [nx, ny] = P(value, r * 0.72);
  return (
    <g>
      <circle cx={x + 6} cy={y + 8} r={r} fill="#000" opacity={0.18} />
      <circle cx={x} cy={y} r={r} {...st('#cfc6b8', OW * 1.2)} />
      <circle cx={x} cy={y} r={r * 0.86} {...st(c, 3)} />
      {danger && <path d={arc(danger[0], danger[1], r * 0.74)} fill="none" stroke="#d9443a" strokeWidth={r * 0.1} />}
      {Array.from({length: 11}, (_, i) => { const [ax, ay] = P(i / 10, r * 0.8), [bx, by] = P(i / 10, r * (i % 5 ? 0.72 : 0.66)); return <path key={i} d={`M ${ax} ${ay} L ${bx} ${by}`} stroke="#f3ead8" strokeWidth={i % 5 ? 4 : 7} strokeLinecap="round" />; })}
      {ticks.map((t, i) => { const [tx, ty] = P(i / Math.max(1, ticks.length - 1), r * 0.5); return <Txt key={i} x={tx} y={ty + 10} size={r * 0.16} w={700} c="#f3ead8">{t}</Txt>; })}
      <path d={`M ${x} ${y} L ${nx} ${ny}`} stroke="#f4c430" strokeWidth={r * 0.06} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r * 0.09} {...st('#f4c430', 3)} />
      {label && <Txt x={x} y={y + r * 0.55} size={r * 0.17} w={700} c="#f3ead8">{label}</Txt>}
    </g>
  );
};

// Vertical meter: thermometer, decibel bar, lake level, fuel tank. value 0..1.
export const BarMeter: React.FC<{x: number; y: number; h?: number; w?: number; value: number; c?: string; label?: string; marks?: {at: number; text: string}[]; bulb?: boolean; labelColor?: string}> = ({x, y, h = 520, w = 80, value, c = '#d9443a', label, marks = [], bulb, labelColor = INK}) => {
  const top = y - h;
  const fillH = (h - 20) * Math.max(0, Math.min(1, value));
  return (
    <g>
      <rect x={x - w / 2} y={top} width={w} height={h} rx={w / 2} {...st('#f7f2e6')} />
      <rect x={x - w / 2 + 12} y={y - 10 - fillH} width={w - 24} height={fillH} rx={(w - 24) / 2} fill={c} />
      {bulb && <circle cx={x} cy={y + w * 0.3} r={w * 0.62} {...st(c)} />}
      {marks.map((m, i) => { const my = y - 10 - (h - 20) * m.at; return <g key={i}><path d={`M ${x + w / 2} ${my} L ${x + w / 2 + 26} ${my}`} stroke={INK} strokeWidth={5} /><Txt x={x + w / 2 + 36} y={my + 12} size={34} w={700} a="start" c={labelColor}>{m.text}</Txt></g>; })}
      {label && <Txt x={x} y={top - 26} size={38} c={labelColor}>{label}</Txt>}
    </g>
  );
};

// Stopwatch with a sweeping hand and a digital readout.
export const Stopwatch: React.FC<{x: number; y: number; r?: number; t: number; max?: number; text?: string}> = ({x, y, r = 130, t, max = 60, text}) => {
  const a = ((t / max) * 360 - 90) * (Math.PI / 180);
  return (
    <g>
      <rect x={x - 22} y={y - r - 44} width={44} height={34} rx={8} {...st('#c9ccd0')} />
      <circle cx={x + 6} cy={y + 8} r={r} fill="#000" opacity={0.18} />
      <circle cx={x} cy={y} r={r} {...st('#f7f2e6', OW * 1.2)} />
      <path d={`M ${x} ${y} L ${x} ${y - r * 0.86} A ${r * 0.86} ${r * 0.86} 0 ${t / max > 0.5 ? 1 : 0} 1 ${x + Math.cos(a) * r * 0.86} ${y + Math.sin(a) * r * 0.86} Z`} fill="#f4c430" opacity={0.45} />
      {Array.from({length: 12}, (_, i) => { const b = (i / 12) * Math.PI * 2; return <path key={i} d={`M ${x + Math.cos(b) * r * 0.78} ${y + Math.sin(b) * r * 0.78} L ${x + Math.cos(b) * r * 0.9} ${y + Math.sin(b) * r * 0.9}`} stroke={INK} strokeWidth={5} />; })}
      <path d={`M ${x} ${y} L ${x + Math.cos(a) * r * 0.8} ${y + Math.sin(a) * r * 0.8}`} stroke="#d9443a" strokeWidth={8} strokeLinecap="round" />
      <circle cx={x} cy={y} r={10} {...st('#d9443a', 3)} />
      <Txt x={x} y={y + r + 64} size={56}>{text ?? `${Math.round(t)} giây`}</Txt>
    </g>
  );
};

// Measuring tape along the ground: shows a distance being drawn out.
export const Ruler: React.FC<{x: number; y: number; len: number; progress?: number; label?: string; ticks?: number}> = ({x, y, len, progress = 1, label, ticks = 10}) => {
  const L = len * Math.min(1, Math.max(0, progress));
  return (
    <g>
      <rect x={x} y={y - 22} width={L} height={44} rx={8} {...st('#f4c430', 4)} />
      {Array.from({length: ticks + 1}, (_, i) => (i / ticks) * len).filter((tx) => tx <= L).map((tx, i) => <path key={i} d={`M ${x + tx} ${y - 22} L ${x + tx} ${y - (i % 5 ? 6 : -4)}`} stroke={INK} strokeWidth={4} />)}
      {label && progress > 0.6 && <Txt x={x + L / 2} y={y - 44} size={48}>{label}</Txt>}
    </g>
  );
};

// Day counter / odometer style number ("Ngày 214").
export const Counter: React.FC<{x: number; y: number; value: number; prefix?: string; suffix?: string; labelColor?: string}> = ({x, y, value, prefix = '', suffix = '', labelColor = INK}) => {
  const digits = String(Math.round(value));
  return (
    <g>
      {prefix && <Txt x={x - digits.length * 42 - 30} y={y + 24} size={52} a="end" c={labelColor}>{prefix}</Txt>}
      {digits.split('').map((d, i) => {
        const cx = x - (digits.length - 1) * 42 + i * 84;
        return <g key={i}><rect x={cx - 36} y={y - 56} width={72} height={112} rx={12} {...st('#2f3640')} /><path d={`M ${cx - 36} ${y} L ${cx + 36} ${y}`} stroke="#000" strokeWidth={3} opacity={0.5} /><Txt x={cx} y={y + 30} size={84} c="#f3ead8">{d}</Txt></g>;
      })}
      {suffix && <Txt x={x + digits.length * 42 + 20} y={y + 24} size={52} a="start" c={labelColor}>{suffix}</Txt>}
    </g>
  );
};

// Row of arming switches / indicator lamps (n lamps, first `on` lit green, rest red).
export const SwitchPanel: React.FC<{x: number; y: number; n: number; on: number; label?: string}> = ({x, y, n, on, label}) => {
  const gap = 96, w = n * gap + 60;
  return (
    <g>
      <rect x={x - w / 2 + 8} y={y - 110 + 10} width={w} height={220} rx={20} fill="#000" opacity={0.2} />
      <rect x={x - w / 2} y={y - 110} width={w} height={220} rx={20} {...st('#5a6270')} />
      {Array.from({length: n}, (_, i) => {
        const cx = x - ((n - 1) * gap) / 2 + i * gap, lit = i < on;
        return (
          <g key={i}>
            <circle cx={cx} cy={y - 40} r={28} {...st(lit ? '#7ed36a' : '#d9443a', 4)} />
            {lit && <circle cx={cx} cy={y - 40} r={44} fill="#7ed36a" opacity={0.25} />}
            <circle cx={cx - 8} cy={y - 48} r={7} fill="#fff" opacity={0.6} />
            <rect x={cx - 16} y={y + 10} width={32} height={60} rx={8} {...st('#c9ccd0', 4)} />
            <rect x={cx - 10} y={lit ? y + 14 : y + 44} width={20} height={22} rx={4} fill={INK} />
          </g>
        );
      })}
      {label && <Txt x={x} y={y + 160} size={38}>{label}</Txt>}
    </g>
  );
};

// Hourglass for "it took N days" beats. progress 0..1 moves sand down.
export const Hourglass: React.FC<{x: number; y: number; s?: number; progress: number}> = ({x, y, s = 1, progress}) => {
  const p = Math.min(1, Math.max(0, progress));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-110} y={-200} width={220} height={26} rx={8} {...st('#9a6b43')} />
      <rect x={-110} y={174} width={220} height={26} rx={8} {...st('#9a6b43')} />
      <path d="M -90 -174 L 90 -174 C 90 -80 14 -30 14 0 C 14 30 90 80 90 174 L -90 174 C -90 80 -14 30 -14 0 C -14 -30 -90 -80 -90 -174 Z" {...st('#e8f2f6')} />
      <path d={`M ${-70 * (1 - p) - 10} ${-40 - 110 * (1 - p)} L ${70 * (1 - p) + 10} ${-40 - 110 * (1 - p)} L 0 -10 Z`} fill="#e9b962" opacity={p < 1 ? 1 : 0} />
      <path d={`M -84 168 L 84 168 L ${60 * (1 - p * 0.3)} ${168 - 120 * p} L ${-60 * (1 - p * 0.3)} ${168 - 120 * p} Z`} fill="#e9b962" />
      {p < 1 && <path d="M 0 -6 L 0 160" stroke="#e9b962" strokeWidth={5} />}
    </g>
  );
};

/** Paper label with an optional pointer. */
export const Tag: React.FC<{ x: number; y: number; text: string; size?: number; c?: string; ink?: string; to?: [number, number]; o?: number }> = ({ x, y, text, size = 46, c = "#fbf6ea", ink = INK, to, o = 1 }) => {
  const w = text.length * size * 0.58 + 60, h = size * 1.75;
  return (
    <g opacity={o}>
      {to && <path d={`M ${x} ${y} L ${to[0]} ${to[1]}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />}
      {to && <path d={`M ${x} ${y} L ${to[0]} ${to[1]}`} stroke={c} strokeWidth={6} strokeLinecap="round" />}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h * 0.28} fill={c} stroke={INK} strokeWidth={6} />
      <text x={x} y={y + size * 0.35} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={ink}>{text}</text>
    </g>
  );
};

const ARM = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const };
/** The arming switch: needle at -1 = AN TOÀN, 1 = BẬT, 0 = halfway. mud 0..1 covers it with soil. */
export const ArmSwitch: React.FC<{ x: number; y: number; s?: number; pos: number; mud?: number; glow?: number }> = ({ x, y, s = 1, pos, mud = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <circle r={390} fill="#f4c430" opacity={0.16 * glow} />}
    <rect x={-320} y={-300} width={640} height={620} rx={46} fill="#8d98a3" {...ARM} />
    <rect x={-292} y={-272} width={584} height={564} rx={34} fill="none" stroke={shade("#8d98a3", 1.25)} strokeWidth={8} />
    {[[-270, -250], [270, -250], [-270, 270], [270, 270]].map(([a, b]) => <g key={`${a}${b}`}><circle cx={a} cy={b} r={19} fill="#c9ccd0" stroke={INK} strokeWidth={6} /><path d={`M ${a - 10} ${b - 8} l 20 16`} stroke={INK} strokeWidth={6} /></g>)}
    <circle cy={36} r={206} fill="#2b3138" {...ARM} />
    <path d="M -178 -18 A 186 186 0 0 1 -92 -126" fill="none" stroke="#4fae62" strokeWidth={30} /><path d="M 92 -126 A 186 186 0 0 1 178 -18" fill="none" stroke="#d9443a" strokeWidth={30} />
    <rect x={-290} y={-248} width={236} height={78} rx={16} fill="#4fae62" stroke={INK} strokeWidth={6} /><rect x={92} y={-248} width={160} height={78} rx={16} fill="#d9443a" stroke={INK} strokeWidth={6} />
    <text x={-172} y={-194} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill="#fff">AN TOÀN</text><text x={172} y={-194} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill="#fff">BẬT</text>
    <g transform={`translate(0 36) rotate(${pos * 50})`}><path d="M -30 40 L -18 -150 L 0 -178 L 18 -150 L 30 40 Z" fill="#f7f4ee" {...ARM} /><circle r={56} fill="#c9ccd0" {...ARM} /><path d="M 0 -26 V 26" stroke={INK} strokeWidth={9} /></g>
    {mud > 0 && <g opacity={Math.min(1, mud * 1.6)} transform={`translate(${(1 - mud) * 260} ${(1 - mud) * 60})`} fill="#6b4f38" stroke={INK} strokeWidth={7} strokeLinejoin="round">
      <path d="M -330 -60 Q -300 -210 -170 -190 Q -60 -260 40 -170 Q 190 -220 250 -90 Q 350 -20 280 90 Q 300 230 130 240 Q 0 320 -120 240 Q -290 260 -290 110 Q -370 40 -330 -60 Z" />
      <path d="M -210 -60 q 60 -50 120 -10 M 60 60 q 60 -40 130 0 M -150 140 q 50 -30 110 0" fill="none" stroke="#8a6a4c" strokeWidth={14} strokeLinecap="round" />
    </g>}
  </g>
);
