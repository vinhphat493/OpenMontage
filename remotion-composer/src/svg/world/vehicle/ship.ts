import {Face, V3} from './mesh3d';
import {box, cylinder, darken, rod, sheet, lathe} from './prim3d';

// ======================================================================================
// BASE OBJECT: Ship (3D). One parametric hull + stacked superstructure + funnels + masts.
// Presets uplift it to every vessel the scripts need: liner (Titanic, Carpathia), tug,
// supply ship, carrier, polar barquentine, lifeboats and small fishing boats.
// Generic paint only: no company colours, names or flags.
// ======================================================================================
export type Deck = {x0: number; x1: number; w: number; h: number; z?: number; color?: string; windows?: boolean | string};
export type Funnel = {x: number; r: number; h: number; color?: string; top?: string; rake?: number};
export type Mast = {x: number; h: number; rake?: number; yards?: number[]; sails?: 'square' | 'fore-aft' | 'none'};
export type ShipSpec = {
  length: number; beam: number; depth: number; draft: number;
  bow?: number;          // bow taper length as a fraction of length
  stern?: 'round' | 'transom' | 'canoe';
  sheer?: number;        // deck rise at bow (m)
  open?: boolean;        // open boat: hollow interior instead of a deck
  hull?: string; bottom?: string; band?: string; deck?: string; boot?: number; // boot: waterline stripe height (m)
  decks?: Deck[]; funnels?: Funnel[]; masts?: Mast[];
  lifeboats?: {x0: number; x1: number; n: number; z: number};
  flatTop?: {x0: number; x1: number; w: number; z: number}; // carrier flight deck
  portholes?: number;    // rows of hull portholes
  outboard?: boolean;    // small outboard motor at the stern
};

export const buildShip = (s: ShipSpec): Face[] => {
  const F: Face[] = [];
  const L = s.length, B = s.beam / 2, D = s.depth;
  const top = D - s.draft;          // deck height above waterline at midships
  const keel = -s.draft;
  const bowL = (s.bow ?? 0.28) * L;
  const hullC = s.hull ?? '#2b2b30', botC = s.bottom ?? '#9b3328', deckC = s.deck ?? '#c9a77a';
  const X0 = -L / 2, X1 = L / 2;
  const sternL = s.stern === 'transom' ? 0.04 * L : s.stern === 'canoe' ? bowL * 0.7 : 0.1 * L;
  const beamAt = (x: number) => {
    if (x > X1 - bowL) { const t = (x - (X1 - bowL)) / bowL; return B * Math.sqrt(Math.max(0, 1 - Math.pow(t, 1.8))); }
    if (x < X0 + sternL) { const t = (X0 + sternL - x) / sternL; return B * (s.stern === 'transom' ? 1 - 0.12 * t : Math.sqrt(Math.max(0, 1 - Math.pow(t, 2)))); }
    return B;
  };
  const deckZ = (x: number) => { const t = (x - X0) / L; return top + (s.sheer ?? 0.04 * D) * (Math.pow(Math.max(0, t - 0.55) / 0.45, 2) + 0.35 * Math.pow(Math.max(0, 0.25 - t) / 0.25, 2)); };
  const keelZ = (x: number) => { if (x > X1 - bowL * 0.6) { const t = (x - (X1 - bowL * 0.6)) / (bowL * 0.6); return keel + (top - keel) * 0.55 * t * t; } return keel; };
  // section: deck edge -> side -> bilge -> keel (half section, y >= 0)
  const SEC = [[1, 1], [1, 0.45], [0.93, 0.16], [0.7, 0.03], [0.32, 0], [0, 0]];
  const pt = (x: number, k: number, side: number): V3 => {
    const b = beamAt(x), zt = deckZ(x), zb = keelZ(x);
    const [fy, fz] = SEC[k];
    const fine = x > X1 - bowL ? (x - (X1 - bowL)) / bowL : 0;
    const yy = b * (fine > 0 ? Math.pow(fy, 1 - 0.6 * fine) : fy);
    return [x, side * yy, zb + (zt - zb) * fz];
  };
  const NX = Math.max(18, Math.round(L / 4));
  const XS = Array.from({length: NX + 1}, (_, i) => X0 + (L * i) / NX);
  const wl = 0; // waterline
  const bootTop = (s.boot ?? 0) ;
  for (const side of [1, -1]) {
    for (let i = 0; i < NX; i++) {
      for (let k = 0; k < SEC.length - 1; k++) {
        const q = [pt(XS[i], k, side), pt(XS[i + 1], k, side), pt(XS[i + 1], k + 1, side), pt(XS[i], k + 1, side)];
        const zm = (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4;
        const c = zm < wl + bootTop ? botC : hullC;
        const ny = side * (1 - SEC[k][1] * 0.4), nz = -(1 - SEC[k][0]) * 0.9;
        F.push({pts: side > 0 ? q : [q[3], q[2], q[1], q[0]], color: c, out: [XS[i] > X1 - bowL ? 0.5 : XS[i] < X0 + sternL ? -0.4 : 0, ny, nz]});
      }
    }
  }
  // deck (or open interior)
  const edge: V3[] = [];
  for (const x of XS) edge.push(pt(x, 0, 1));
  for (const x of [...XS].reverse()) edge.push(pt(x, 0, -1));
  if (s.open) {
    const inner = edge.map((p): V3 => [p[0], p[1] * 0.86, p[2] - D * 0.55]);
    F.push({pts: inner, color: darken(deckC, 0.75), out: [0, 0, 1]});
    // inner walls so the open boat reads as hollow
    for (let i = 0; i < edge.length; i++) {
      const j = (i + 1) % edge.length;
      F.push({pts: [edge[i], edge[j], inner[j], inner[i]], color: darken(hullC === '#2b2b30' ? deckC : hullC, 0.9), twoSided: true});
    }
    // gunwale rim
    for (let i = 0; i < edge.length; i++) {
      const j = (i + 1) % edge.length;
      F.push({pts: [edge[i], edge[j]], color: 'none', stroke: darken(hullC, 0.6)});
    }
  } else {
    F.push({pts: edge, color: deckC, out: [0, 0, 1]});
  }
  // transom
  if (s.stern === 'transom') {
    const tr = [0, 1, 2, 3, 4, 5].map((k) => pt(X0, k, 1)).concat([5, 4, 3, 2, 1, 0].map((k) => pt(X0, k, -1)));
    F.push({pts: tr, color: hullC, out: [-1, 0, 0]});
  }
  // hull band (white sheer line) and portholes as decals
  if (s.band) for (const side of [1, -1]) for (let i = 1; i < NX - 1; i++) {
    const a = pt(XS[i], 0, side), b = pt(XS[i + 1], 0, side);
    const h = D * 0.07;
    F.push({pts: [a, b, [b[0], b[1] * 1.002, b[2] - h], [a[0], a[1] * 1.002, a[2] - h]], color: s.band, decal: true, out: [0, side, 0]});
  }
  if (s.portholes) for (const side of [1, -1]) for (let r = 0; r < s.portholes; r++) {
    const step = Math.max(1.6, L / 90);
    for (let x = X0 + sternL + 2; x < X1 - bowL * 0.7; x += step) {
      const b = beamAt(x) * 1.003 * side, z = deckZ(x) - D * (0.17 + r * 0.12);
      const w = step * 0.32, h = D * 0.045;
      F.push({pts: [[x, b, z], [x + w, b, z], [x + w, b, z - h], [x, b, z - h]], color: '#f3d27a', decal: true, out: [0, side, 0]});
    }
  }
  // superstructure
  for (const d of s.decks ?? []) {
    const z0 = d.z ?? deckZ((d.x0 + d.x1) / 2);
    const c = d.color ?? '#f4f1e8';
    F.push(...box([(d.x0 + d.x1) / 2, 0, z0 + d.h / 2], [d.x1 - d.x0, d.w, d.h], c, {top: '#d8cfbf'}));
    if (d.windows) {
      const wc = typeof d.windows === 'string' ? d.windows : '#33465a';
      const n = Math.max(2, Math.round((d.x1 - d.x0) / 1.6));
      for (const side of [1, -1]) for (let i = 0; i < n; i++) {
        const x = d.x0 + ((d.x1 - d.x0) * (i + 0.25)) / n, w = ((d.x1 - d.x0) / n) * 0.5;
        const y = side * (d.w / 2 + 0.02), za = z0 + d.h * 0.72, zb = z0 + d.h * 0.38;
        F.push({pts: [[x, y, za], [x + w, y, za], [x + w, y, zb], [x, y, zb]], color: wc, decal: true, out: [0, side, 0]});
      }
      F.push({pts: [[d.x1 + 0.02, -d.w * 0.38, z0 + d.h * 0.72], [d.x1 + 0.02, d.w * 0.38, z0 + d.h * 0.72], [d.x1 + 0.02, d.w * 0.38, z0 + d.h * 0.4], [d.x1 + 0.02, -d.w * 0.38, z0 + d.h * 0.4]], color: wc, decal: true, out: [1, 0, 0]});
    }
  }
  if (s.flatTop) {
    const f = s.flatTop;
    F.push(...box([(f.x0 + f.x1) / 2, 0, f.z], [f.x1 - f.x0, f.w, 1.2], '#6f747c', {top: '#5a5f66'}));
    F.push({pts: [[f.x0 + 4, 0.25, f.z + 0.62], [f.x1 - 6, 0.25, f.z + 0.62], [f.x1 - 6, -0.25, f.z + 0.62], [f.x0 + 4, -0.25, f.z + 0.62]], color: '#f1f1ea', decal: true, out: [0, 0, 1]});
  }
  // funnels (raked lathe with a coloured top band)
  for (const f of s.funnels ?? []) {
    const z0 = deckTopAt(s, f.x) ?? deckZ(f.x);
    const rake = ((f.rake ?? 6) * Math.PI) / 180;
    const prof: [number, number][] = [[0, f.r], [f.h * 0.78, f.r], [f.h * 0.8, f.r], [f.h, f.r]];
    const body = lathe(prof, {axis: 'z', base: [f.x, 0, z0], n: 18, color: (i) => (i >= 2 ? f.top ?? '#232326' : f.color ?? '#d9902c'), capEnd: '#1c1c1f'});
    // rake: shear points backward with height
    for (const fc of body) fc.pts = fc.pts.map((p) => [p[0] - (p[2] - z0) * Math.tan(rake), p[1], p[2]] as V3);
    F.push(...body);
  }
  // masts, yards and sails
  for (const m of s.masts ?? []) {
    const z0 = deckZ(m.x);
    const rk = ((m.rake ?? 4) * Math.PI) / 180;
    const topP: V3 = [m.x - m.h * Math.tan(rk), 0, z0 + m.h];
    F.push(...rod([m.x, 0, z0], topP, Math.max(0.12, m.h * 0.012), '#6b4a2f'));
    for (const yh of m.yards ?? []) {
      const yz = z0 + m.h * yh, yx = m.x - m.h * yh * Math.tan(rk), half = B * (1.5 - yh * 0.8);
      F.push(...rod([yx, -half, yz], [yx, half, yz], Math.max(0.08, m.h * 0.008), '#6b4a2f'));
    }
    if (m.sails === 'square' && m.yards) {
      const ys = [...m.yards].sort((a, b) => a - b);
      for (let i = 0; i < ys.length - 1; i++) {
        const za = z0 + m.h * ys[i] + 0.2, zb = z0 + m.h * ys[i + 1] - 0.2;
        const xa = m.x - m.h * ys[i] * Math.tan(rk), xb = m.x - m.h * ys[i + 1] * Math.tan(rk);
        const ha = B * (1.5 - ys[i] * 0.8) * 0.95, hb = B * (1.5 - ys[i + 1] * 0.8) * 0.95;
        const belly = 0.6;
        F.push(sheet([[xa + belly, -ha, za], [xa + belly, ha, za], [xb + belly * 0.5, hb, zb], [xb + belly * 0.5, -hb, zb]], '#efe4cf'));
      }
    }
    if (m.sails === 'fore-aft') {
      F.push(sheet([[m.x - 0.3, 0, z0 + 1.2], [topP[0] - 0.2, 0, topP[2] - 0.6], [m.x - L * 0.16, 0, z0 + 1.4]], '#efe4cf'));
    }
  }
  // lifeboats along both rails
  if (s.lifeboats) {
    const lb = s.lifeboats;
    for (const side of [1, -1]) for (let i = 0; i < lb.n; i++) {
      const x = lb.x0 + ((lb.x1 - lb.x0) * (i + 0.5)) / lb.n;
      const y = side * (B * 0.82);
      F.push(...lathe([[-3, 0.2], [-2.6, 0.75], [2.4, 0.75], [3, 0.2]], {axis: 'x', base: [x, y, lb.z + 0.5], n: 10, color: '#f4f1e8'}));
    }
  }
  if (s.outboard) {
    F.push(...box([X0 - 0.25, 0, top + 0.25], [0.5, 0.45, 0.6], '#3d4450'));
    F.push(...rod([X0 - 0.25, 0, top - 0.1], [X0 - 0.3, 0, keel + 0.05], 0.06, '#3d4450'));
  }
  return F;
};

// top of the highest deck box that covers x (so funnels/masts sit on the superstructure)
const deckTopAt = (s: ShipSpec, x: number) => {
  let z: number | undefined;
  for (const d of s.decks ?? []) if (x >= d.x0 && x <= d.x1) { const t = (d.z ?? s.depth - s.draft) + d.h; if (z === undefined || t > z) z = t; }
  return z;
};

// Uplifted presets (rounded published dimensions; paint generic).
const SUPER = '#f4f1e8';
export const SHIPS: Record<string, ShipSpec> = {
  // Olympic-class liner, 1912: 269 m, beam 28 m, 4 funnels (Titanic)
  titanic: {length: 269, beam: 28, depth: 19.7, draft: 10.5, bow: 0.2, stern: 'round', hull: '#232326', bottom: '#8f2d24', band: '#d8c48a', boot: 0.4, portholes: 2, deck: '#c9a77a',
    decks: [{x0: -88, x1: 96, w: 24, h: 3.2, color: SUPER, windows: true}, {x0: -62, x1: 92, w: 21, h: 3, z: 12.4, color: SUPER, windows: true}, {x0: 64, x1: 84, w: 12, h: 2.6, z: 15.4, color: SUPER, windows: true}],
    funnels: [{x: 58, r: 3.2, h: 19, rake: 8}, {x: 25, r: 3.2, h: 19, rake: 8}, {x: -8, r: 3.2, h: 19, rake: 8}, {x: -41, r: 3.2, h: 19, rake: 8}],
    masts: [{x: 112, h: 46, rake: 6}, {x: -100, h: 44, rake: 6}], lifeboats: {x0: -60, x1: 80, n: 8, z: 15.4}},
  // Cunard-era intermediate liner, 1903: 165 m, beam 20 m, 1 funnel (Carpathia)
  carpathia: {length: 165, beam: 19.6, depth: 13, draft: 7.6, bow: 0.2, stern: 'round', hull: '#232326', bottom: '#8f2d24', band: '#d8c48a', boot: 0.3, portholes: 2,
    decks: [{x0: -30, x1: 40, w: 16, h: 3, color: SUPER, windows: true}, {x0: 18, x1: 36, w: 10, h: 2.6, z: 8.4, color: SUPER, windows: true}],
    funnels: [{x: 6, r: 2.8, h: 17, color: '#c5522f', rake: 7}], masts: [{x: 60, h: 34, rake: 6}, {x: -55, h: 32, rake: 6}], lifeboats: {x0: -26, x1: 34, n: 4, z: 8.4}},
  // generic steamer (sailing steamer / Yelcho-style small steamer)
  steamer: {length: 60, beam: 9, depth: 6, draft: 3.4, bow: 0.22, stern: 'round', hull: '#2f3a44', bottom: '#8f2d24', boot: 0.2, portholes: 1,
    decks: [{x0: -6, x1: 8, w: 7, h: 2.4, color: SUPER, windows: true}], funnels: [{x: 0, r: 1.1, h: 7, color: '#2b2b2e'}], masts: [{x: 18, h: 16}, {x: -18, h: 14}]},
  // offshore tug ~ 40 m with high bow and tall wheelhouse (Jascon 4 type, generic)
  tug: {length: 40, beam: 11, depth: 5.2, draft: 3.6, bow: 0.3, stern: 'transom', sheer: 1.4, hull: '#c8432f', bottom: '#3a3f46', boot: 0.3, deck: '#7b8088',
    decks: [{x0: 2, x1: 16, w: 9, h: 2.8, color: SUPER, windows: true}, {x0: 6, x1: 14, w: 7, h: 2.6, z: 4.4, color: SUPER, windows: '#2a3a4c'}],
    funnels: [{x: 0, r: 0.8, h: 5, color: '#f2c13a', top: '#232326', rake: 0}], masts: [{x: 11, h: 7, rake: 0}]},
  // offshore support vessel / dive support ship
  'support-vessel': {length: 80, beam: 18, depth: 7.5, draft: 5, bow: 0.25, stern: 'transom', sheer: 1.6, hull: '#e7b232', bottom: '#3a3f46', boot: 0.4, deck: '#6f747c',
    decks: [{x0: 16, x1: 38, w: 16, h: 3, color: SUPER, windows: true}, {x0: 22, x1: 36, w: 13, h: 3, z: 5.5, color: SUPER, windows: true}, {x0: 28, x1: 35, w: 9, h: 2.4, z: 8.5, color: SUPER, windows: '#2a3a4c'}],
    masts: [{x: 31, h: 10, rake: 0}]},
  // aircraft carrier (recovery ship), generic grey
  'recovery-carrier': {length: 250, beam: 30, depth: 16, draft: 9.5, bow: 0.2, stern: 'transom', hull: '#7d838b', bottom: '#5e3a33', boot: 0.3, deck: '#6f747c',
    flatTop: {x0: -125, x1: 127, w: 44, z: 7.2}, decks: [{x0: -10, x1: 22, w: 7, h: 9, z: 7.8, color: '#7d838b', windows: '#2a3a4c'}]},
  // polar barquentine, 1912: 44 m, 3 masts (Endurance)
  endurance: {length: 44, beam: 7.6, depth: 4.6, draft: 2.6, bow: 0.3, stern: 'round', sheer: 1.1, hull: '#2b2b30', bottom: '#6e4a2f', band: '#d8c48a', deck: '#b88f5d',
    decks: [{x0: -12, x1: -4, w: 5, h: 2, color: '#c9a77a'}], funnels: [{x: -8, r: 0.5, h: 3.4, color: '#2b2b2e'}],
    masts: [{x: 13, h: 28, rake: 3, yards: [0.35, 0.55, 0.72, 0.86], sails: 'square'}, {x: 1, h: 27, rake: 3, sails: 'fore-aft'}, {x: -11, h: 24, rake: 3, sails: 'fore-aft'}]},
  // wooden lifeboat, 9 m, open
  lifeboat: {length: 9, beam: 2.8, depth: 1.2, draft: 0.5, bow: 0.4, stern: 'canoe', open: true, hull: '#f1ece0', bottom: '#f1ece0', deck: '#b88f5d', sheer: 0.3},
  // collapsible boat: low canvas sides
  collapsible: {length: 8, beam: 2.6, depth: 0.7, draft: 0.3, bow: 0.4, stern: 'canoe', open: true, hull: '#e6dcc4', bottom: '#e6dcc4', deck: '#a38662', sheer: 0.15},
  // open fiberglass fishing skiff ~7.3 m with outboard (Alvarenga)
  'fishing-skiff': {length: 7.3, beam: 2.2, depth: 1, draft: 0.35, bow: 0.42, stern: 'transom', open: true, hull: '#f3f0e6', bottom: '#3d7fb0', boot: 0.25, deck: '#d9d4c5', sheer: 0.35, outboard: true},
  // small open sailing boat (James Caird style, 7 m)
  'small-sail': {length: 7, beam: 1.9, depth: 1.1, draft: 0.5, bow: 0.4, stern: 'canoe', open: true, hull: '#7a5236', bottom: '#7a5236', deck: '#b88f5d', masts: [{x: 0.8, h: 6, sails: 'fore-aft'}]},
};
