import {Face, V3} from './mesh3d';
import {box, cylinder, darken, lathe, place, rod, sheet} from './prim3d';

// ======================================================================================
// BASE OBJECTS: Rocket (3D stack of lathed stages) and Spacecraft (modules + panels).
// Presets uplift them to the craft in the scripts: Saturn V, Delta II, Apollo CSM / LM /
// command module under parachutes, Mars lander, Voyager, a Mars orbiter.
// Rockets stand on the z axis (nose up). Spacecraft fly along x.
// No agency logos, flags or lettering.
// ======================================================================================
export type Stage = {len: number; r: number; r2?: number; color: string; band?: string; bands?: number};
export type RocketSpec = {stages: Stage[]; engines?: {n: number; r: number; len: number}; boosters?: {n: number; r: number; len: number; color: string; ring: number}; tower?: number; fins?: {n: number; h: number; w: number; color: string}};

export const buildRocket = (s: RocketSpec): Face[] => {
  const F: Face[] = [];
  let z = 0;
  for (const st of s.stages) {
    const r2 = st.r2 ?? st.r;
    const n = st.bands ?? 0;
    const prof: [number, number][] = [];
    const steps = Math.max(2, n * 2 + 2);
    for (let i = 0; i <= steps; i++) prof.push([z + (st.len * i) / steps, st.r + (r2 - st.r) * (i / steps)]);
    F.push(...lathe(prof, {axis: 'z', n: 24, color: (i, j) => (st.band && n > 0 && i % 2 === 1 ? st.band : st.band && n === 0 && (j % 6 < 3) && i === 0 ? st.band : st.color), capEnd: r2 > 0.05 ? darken(st.color, 0.9) : undefined}));
    z += st.len;
  }
  if (s.tower) {
    const zt = z;
    for (const a of [0, 120, 240]) {
      const r = 0.45, ar = (a * Math.PI) / 180;
      F.push(...rod([r * Math.cos(ar), r * Math.sin(ar), zt - 0.2], [0.12 * Math.cos(ar), 0.12 * Math.sin(ar), zt + s.tower * 0.55], 0.06, '#c64a34'));
    }
    F.push(...cylinder([0, 0, zt + s.tower * 0.55], s.tower * 0.4, 0.28, '#d8d8d4'));
    F.push(...rod([0, 0, zt + s.tower * 0.95], [0, 0, zt + s.tower * 1.05], 0.05, '#555'));
  }
  if (s.engines) {
    const e = s.engines, r0 = s.stages[0].r;
    const pos: [number, number][] = e.n === 1 ? [[0, 0]] : e.n === 5 ? [[0, 0], [r0 * 0.5, 0], [-r0 * 0.5, 0], [0, r0 * 0.5], [0, -r0 * 0.5]] : Array.from({length: e.n}, (_, i) => [Math.cos((i / e.n) * Math.PI * 2) * r0 * 0.5, Math.sin((i / e.n) * Math.PI * 2) * r0 * 0.5]);
    for (const [x, y] of pos) F.push(...lathe([[0, e.r * 0.45], [-e.len * 0.3, e.r * 0.6], [-e.len, e.r]], {axis: 'z', base: [x, y, 0], n: 14, color: '#3d3f45', capEnd: '#1a1a1d'}));
  }
  if (s.boosters) {
    const b = s.boosters;
    for (let i = 0; i < b.n; i++) {
      const a = (i / b.n) * Math.PI * 2;
      const cx = Math.cos(a) * b.ring, cy = Math.sin(a) * b.ring;
      F.push(...lathe([[0, b.r], [b.len, b.r], [b.len + b.r * 2.2, 0.02]], {axis: 'z', base: [cx, cy, 0], n: 12, color: b.color, capStart: '#2b2b2e'}));
    }
  }
  if (s.fins) {
    const f = s.fins, r0 = s.stages[0].r;
    for (let i = 0; i < f.n; i++) {
      const a = (i / f.n) * Math.PI * 2 + Math.PI / 4;
      const c = Math.cos(a), sn = Math.sin(a);
      const P = (rr: number, zz: number): V3 => [c * rr, sn * rr, zz];
      F.push(sheet([P(r0, 0), P(r0 + f.w, -1), P(r0 + f.w, f.h * 0.4), P(r0, f.h)], f.color));
    }
  }
  return F;
};

export const ROCKETS: Record<string, RocketSpec> = {
  // Saturn V: 110.6 m, 10.1 m diameter. First stage white with black roll bands.
  'saturn-v': {stages: [
    {len: 42, r: 5.05, color: '#f1f0ea', band: '#26262a', bands: 1},
    {len: 6, r: 5.05, color: '#f1f0ea'},
    {len: 19, r: 5.05, color: '#f1f0ea', band: '#26262a', bands: 0},
    {len: 5, r: 5.05, r2: 3.3, color: '#f1f0ea'},
    {len: 17.8, r: 3.3, color: '#f1f0ea', band: '#26262a', bands: 0},
    {len: 1, r: 3.3, color: '#cfd2d4'},
    {len: 8.5, r: 3.3, r2: 1.95, color: '#e6e4dc'},
    {len: 3.2, r: 1.95, r2: 0.3, color: '#d8d8d4'},
  ], engines: {n: 5, r: 1.9, len: 5.8}, fins: {n: 4, h: 7, w: 2.2, color: '#26262a'}, tower: 9},
  // Delta II 7925: 38.9 m, 2.44 m core, nine strap-on solid boosters
  'delta-ii': {stages: [
    {len: 26, r: 1.22, color: '#f1f0ea'},
    {len: 6, r: 1.22, color: '#d8d8d4'},
    {len: 5, r: 1.45, color: '#f6f4ee'},
    {len: 3, r: 1.45, r2: 0.15, color: '#f6f4ee'},
  ], engines: {n: 1, r: 0.9, len: 2.4}, boosters: {n: 9, r: 0.5, len: 13, color: '#e9e6dc', ring: 1.72}},
};

// ---------------------------------------------------------------- spacecraft
const FOIL = '#d9a441', FOIL2 = '#b98a35', SILVER = '#c9ccd0', DARK = '#3d3f45', PANEL = '#2f4f8a';

const apolloCM = (x = 0): Face[] => lathe([[x, 1.95], [x + 0.3, 1.9], [x + 3.2, 0.45], [x + 3.4, 0.2]], {axis: 'x', n: 22, color: '#dcdcd6', capStart: '#7a5a3a'});
const apolloSM = (x0: number): Face[] => [
  ...lathe([[x0 - 7.5, 1.95], [x0, 1.95]], {axis: 'x', n: 22, color: (i, j) => (j % 11 === 3 ? '#a9acb0' : '#d6d7d3'), capStart: '#9a9ca0'}),
  ...lathe([[x0 - 7.5, 0.7], [x0 - 8.6, 1.0], [x0 - 9.6, 1.3]], {axis: 'x', n: 16, color: DARK, capEnd: '#1a1a1d'}),
  ...box([x0 - 2, 0, 2.05], [1.4, 0.6, 0.25], '#a9acb0'),
];
const lmDescent = (): Face[] => {
  const F: Face[] = [...lathe([[0, 2.2], [1.7, 2.2]], {axis: 'z', n: 8, color: (_, j) => (j % 2 ? FOIL : FOIL2), capEnd: FOIL2})];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    const foot: V3 = [c * 4.2, s * 4.2, -1.4];
    F.push(...rod([c * 2.1, s * 2.1, 1.2], foot, 0.11, SILVER), ...rod([c * 2.1, s * 2.1, 0.1], foot, 0.07, SILVER));
    F.push(...lathe([[0, 0.5], [0.15, 0.48], [0.25, 0.2]], {axis: 'z', base: foot, n: 10, color: SILVER, capStart: '#8c8f93'}));
  }
  F.push(...lathe([[0, 0.5], [-0.9, 0.85]], {axis: 'z', base: [0, 0, 0], n: 12, color: DARK}));
  return F;
};
const lmAscent = (z0: number): Face[] => [
  ...box([0.2, 0, z0 + 1.3], [3.2, 4.0, 2.6], '#b9bcc0', {top: '#a6a9ad'}),
  ...box([1.9, 0, z0 + 1.6], [0.8, 2.4, 1.8], '#9fa3a8'),
  {pts: [[2.31, -0.9, z0 + 2.2], [2.31, -0.2, z0 + 2.3], [2.31, -0.2, z0 + 1.5], [2.31, -0.9, z0 + 1.4]], color: '#1c2633', decal: true, out: [1, 0, 0]},
  {pts: [[2.31, 0.9, z0 + 2.2], [2.31, 0.2, z0 + 2.3], [2.31, 0.2, z0 + 1.5], [2.31, 0.9, z0 + 1.4]], color: '#1c2633', decal: true, out: [1, 0, 0]},
  ...box([-0.4, 2.3, z0 + 1.2], [1.6, 0.8, 1.6], FOIL2),
  ...box([-0.4, -2.3, z0 + 1.2], [1.6, 0.8, 1.6], FOIL2),
  ...lathe([[0, 0.05], [0.9, 0.55], [1.0, 0.6]], {axis: 'z', base: [-0.8, 0.8, z0 + 2.6], n: 12, color: '#e8e8e2'}),
];

export const SPACECRAFT: Record<string, () => Face[]> = {
  // Apollo command + service module flying along +x, lunar module docked nose-to-nose
  'apollo-csm': () => [...apolloCM(0), ...apolloSM(0)],
  'apollo-csm-lm': () => [...apolloCM(0), ...apolloSM(0), ...[...lmDescent(), ...lmAscent(1.7)].map((f) => ({...f, pts: f.pts.map(([x, y, z]) => [8.0 - z, y, x] as V3), out: f.out ? [-f.out[2], f.out[1], f.out[0]] as V3 : undefined}))],
  'apollo-lm': () => [...lmDescent(), ...lmAscent(1.7)],
  // command module alone (blunt end down), for splashdown scenes; parachutes are 2D overlays
  'apollo-cm': () => lathe([[0, 1.95], [0.3, 1.9], [3.2, 0.45], [3.4, 0.2]], {axis: 'z', n: 22, color: '#dcdcd6', capStart: '#7a5a3a'}),
  // Mars Polar Lander: ~3.6 m across with legs, three-legged, two solar wings
  'mars-lander': () => {
    const F: Face[] = [...lathe([[0.4, 1.0], [1.1, 1.0]], {axis: 'z', n: 6, color: (_, j) => (j % 2 ? '#e3e2dc' : '#cfcec7'), capEnd: '#d9d8d1'})];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const foot: V3 = [c * 1.8, s * 1.8, -0.4];
      F.push(...rod([c * 0.9, s * 0.9, 0.6], foot, 0.05, SILVER), ...lathe([[0, 0.22], [0.08, 0.1]], {axis: 'z', base: foot, n: 8, color: SILVER}));
      F.push(...lathe([[0.4, 0.12], [0.1, 0.2]], {axis: 'z', base: [c * 0.6, s * 0.6, 0], n: 8, color: DARK}));
      const b = a + Math.PI / 3, cb = Math.cos(b), sb = Math.sin(b);
      if (i < 2) F.push(sheet([[cb * 1.0, sb * 1.0, 1.05], [cb * 2.6 - sb * 0.45, sb * 2.6 + cb * 0.45, 1.05], [cb * 2.6 + sb * 0.45, sb * 2.6 - cb * 0.45, 1.05], [cb * 1.0, sb * 1.0, 1.06]].map((p) => p as V3), PANEL));
    }
    F.push(...rod([0.3, 0, 1.1], [0.9, 0.2, 2.2], 0.05, '#e3e2dc'), ...box([0.9, 0.2, 2.25], [0.3, 0.2, 0.15], '#e3e2dc'));
    return F;
  },
  // entry capsule (aeroshell) for the same lander, blunt shield forward (+z is direction of travel up)
  'mars-aeroshell': () => lathe([[0, 0.3], [0.25, 1.2], [0.35, 1.25], [1.1, 0.6], [1.3, 0.4]], {axis: 'z', n: 22, color: (i) => (i < 2 ? '#7a4a2a' : '#e7e5de'), capEnd: '#cfcec7'}),
  // Voyager: 3.7 m dish, decagonal bus, long magnetometer boom, RTG boom
  voyager: () => {
    const F: Face[] = [];
    F.push(...lathe([[0, 0.25], [0.35, 1.0], [0.55, 1.6], [0.62, 1.85]], {axis: 'z', base: [0, 0, 0.6], n: 24, color: '#f0eee6', capEnd: undefined}));
    F.push(...lathe([[0.6, 0.0], [0.62, 0.02]], {axis: 'z', n: 6, color: '#f0eee6'}));
    F.push(...rod([0, 0, 1.2], [0, 0, 2.2], 0.03, '#b0b3b8'));
    F.push(...lathe([[-0.45, 0.9], [0.45, 0.9]], {axis: 'z', n: 10, color: (_, j) => (j % 2 ? FOIL : '#5b5e66'), capStart: '#4a4d55', capEnd: '#4a4d55'}));
    F.push(...rod([0.5, 0.4, 0], [8, 3.5, 0.2], 0.04, '#d6d6d0'));
    F.push(...rod([-0.5, -0.4, 0], [-3.4, -1.5, -0.2], 0.06, '#8c8f93'));
    for (let k = 0; k < 3; k++) F.push(...cylinder([-1.8 - k * 0.55, -0.8 - k * 0.24, -0.4], 0.5, 0.2, '#5b5e66', {axis: 'x'}));
    F.push(...rod([0.6, -0.6, 0], [2.2, -2.2, 0], 0.07, '#8c8f93'), ...box([2.4, -2.4, 0], [0.6, 0.5, 0.5], '#5b5e66'));
    return F;
  },
  // generic Mars orbiter: box bus, single solar wing, high-gain dish
  orbiter: () => [
    ...box([0, 0, 0], [2.1, 1.6, 1.6], FOIL, {top: FOIL2}),
    sheet([[-0.6, 0.85, 0.2], [0.6, 0.85, 0.2], [0.6, 5.8, 0.2], [-0.6, 5.8, 0.2]], PANEL),
    ...rod([0, 0.8, 0.2], [0, 1.4, 0.2], 0.05, SILVER),
    ...lathe([[0, 0.1], [0.2, 0.6], [0.3, 0.8]], {axis: 'z', base: [0.3, -0.4, 0.8], n: 16, color: '#efeee8'}),
    ...lathe([[0, 0.3], [-0.6, 0.5]], {axis: 'z', base: [0, 0, -0.8], n: 12, color: DARK}),
  ],
};
