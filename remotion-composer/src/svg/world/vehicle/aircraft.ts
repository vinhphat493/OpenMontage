import {Face, V3} from './mesh3d';

// ======================================================================================
// BASE OBJECT: Aircraft (3D). A parametric jet airliner in metres. Presets below uplift
// it to the real types the scripts need (A320, 747, 767...) using published dimensions.
// Generic liveries only: no airline names or logos.
// ======================================================================================
export type AircraftSpec = {
  length: number; radius: number; span: number; sweep: number; dihedral?: number;
  rootChord: number; tipChord: number; wingX: number; // wingX: leading-edge root, fraction of length from the nose (0..1)
  wingZ?: number; // wing root height relative to fuselage centre (in radii; -0.6 = low wing)
  engines: number[]; // spanwise positions (m from centreline) of underwing engines, one side
  engineR: number; engineLen: number;
  finH: number; finChord: number; stabSpan: number; stabChord: number;
  hump?: {len: number; h: number}; // upper deck (747): length from nose (m), extra height (m)
  noseK?: number; tailK?: number; // nose / tail-cone length in radii
  livery?: {body?: string; belly?: string; stripe?: string; tail?: string; engine?: string; wing?: string};
  windows?: boolean;
  tailEngines?: {x: number; r: number; len: number}; // rear-fuselage engines (x = fraction of length from nose)
  tTail?: boolean;  // stabiliser on top of the fin
  props?: boolean;  // turboprop: nacelle over the wing + propeller disc
};

export const buildAircraft = (s: AircraftSpec): Face[] => {
  const F: Face[] = [];
  const R = s.radius;
  const NOSE = s.length / 2, TAIL = -s.length / 2;
  const noseL = (s.noseK ?? 3.3) * R, tailL = (s.tailK ?? 5.4) * R;
  const lv = {body: '#f4f7fa', belly: '#c7cfd8', stripe: '#1d4e89', tail: '#1d4e89', engine: '#dfe5eb', wing: '#c3ccd5', ...s.livery};
  const xNoseStart = NOSE - noseL, xTailStart = TAIL + tailL;
  const humpAt = (x: number) => {
    if (!s.hump) return 0;
    const end = NOSE - s.hump.len;
    if (x > NOSE - noseL * 0.25) return 0;
    const rise = Math.min(1, (NOSE - noseL * 0.25 - x) / (noseL * 0.9));
    const fall = x < end ? Math.max(0, 1 - (end - x) / (s.length * 0.08)) : 1;
    const e = (t: number) => t * t * (3 - 2 * t);
    return s.hump.h * e(rise) * e(fall);
  };
  const sec = (x: number) => {
    if (x >= xNoseStart) {
      const t = Math.min(1, (x - xNoseStart) / noseL);
      const k = Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.2)));
      return {zc: -0.22 * R * t * t, ry: R * k, rz: R * (0.15 + 0.85 * k) * (t > 0.999 ? 0 : 1)};
    }
    if (x >= xTailStart) return {zc: 0, ry: R, rz: R};
    const t = Math.min(1, (xTailStart - x) / tailL);
    const rz = R * (1 - 0.86 * Math.pow(t, 1.25));
    const ry = R * (1 - 0.9 * Math.pow(t, 1.15));
    return {zc: R - rz - 0.18 * R * t, ry, rz};
  };
  const skin = (x: number, thDeg: number, lift = 0): V3 => {
    const c = sec(x), th = (thDeg * Math.PI) / 180;
    const up = Math.cos(th) > 0 ? humpAt(x) * Math.pow(Math.cos(th), 0.6) : 0;
    return [x, (c.ry + lift) * Math.sin(th), c.zc + (c.rz + lift) * Math.cos(th) + up];
  };
  const outN = (x: number, thDeg: number): V3 => { const th = (thDeg * Math.PI) / 180; return [x > xNoseStart ? 0.6 * (x - xNoseStart) / noseL : 0, Math.sin(th), Math.cos(th)]; };

  // stations along the body
  const XS: number[] = [];
  const nT = 14, nM = Math.max(10, Math.round((xNoseStart - xTailStart) / 2)), nN = 14;
  for (let i = 0; i < nT; i++) XS.push(TAIL + (tailL * i) / nT);
  for (let i = 0; i < nM; i++) XS.push(xTailStart + ((xNoseStart - xTailStart) * i) / nM);
  for (let i = 0; i <= nN; i++) XS.push(xNoseStart + noseL * (1 - Math.pow(1 - i / nN, 1.6)));
  const NSEG = 32;
  for (let i = 0; i < XS.length - 1; i++) {
    for (let j = 0; j < NSEG; j++) {
      const a = (j / NSEG) * 360, b = ((j + 1) / NSEG) * 360, mid = (a + b) / 2;
      const belly = Math.cos((mid * Math.PI) / 180) < -0.55;
      F.push({pts: [skin(XS[i], a), skin(XS[i + 1], a), skin(XS[i + 1], b), skin(XS[i], b)], color: belly ? lv.belly : lv.body, out: outN((XS[i] + XS[i + 1]) / 2, mid)});
    }
  }
  // decals
  for (const side of [1, -1]) {
    for (let i = nT - 4; i < XS.length - 4; i++) {
      F.push({pts: [skin(XS[i], side * 103, 0.01), skin(XS[i + 1], side * 103, 0.01), skin(XS[i + 1], side * 109, 0.01), skin(XS[i], side * 109, 0.01)], color: lv.stripe, decal: true, out: outN(XS[i], side * 106)});
    }
    if (s.windows !== false) {
      const pitch = 0.53, w = 0.24;
      for (let x = xNoseStart - 1.2; x > xTailStart - tailL * 0.35; x -= pitch) {
        F.push({pts: [skin(x, side * 76, 0.02), skin(x - w, side * 76, 0.02), skin(x - w, side * 84, 0.02), skin(x, side * 84, 0.02)], color: '#1f2b37', decal: true, out: outN(x, side * 80)});
      }
      if (s.hump) {
        for (let x = NOSE - noseL * 0.9; x > NOSE - s.hump.len + 1; x -= pitch) {
          const p = (a: number, xx: number): V3 => { const q = skin(xx, side * a, 0.02); return q; };
          F.push({pts: [p(30, x), p(30, x - w), p(38, x - w), p(38, x)], color: '#1f2b37', decal: true, out: outN(x, side * 34)});
        }
      }
    }
    // cockpit side windows
    const cx = NOSE - noseL * 0.42;
    const cz = s.hump ? 18 : 52;
    F.push({pts: [skin(cx - 0.8, side * cz, 0.02), skin(cx + 0.4, side * (cz - 10), 0.02), skin(cx + 0.6, side * (cz + 16), 0.02), skin(cx - 0.7, side * (cz + 24), 0.02)], color: '#17212b', decal: true, out: outN(cx, side * (cz + 8))});
  }
  // wings
  const wz = (s.wingZ ?? -0.62) * R;
  const sw = Math.tan((s.sweep * Math.PI) / 180);
  const dh = Math.tan(((s.dihedral ?? 5) * Math.PI) / 180);
  const rootLEx = NOSE - s.wingX * s.length;
  const semi = s.span / 2;
  const wingPt = (yy: number, chordFrac: number, dz = 0): V3 => {
    const t = (yy - R * 0.8) / (semi - R * 0.8);
    const le = rootLEx - (yy - R * 0.8) * sw;
    const chord = s.rootChord + (s.tipChord - s.rootChord) * Math.max(0, t);
    return [le - chord * chordFrac, yy, wz + (yy - R * 0.8) * dh + dz];
  };
  for (const side of [1, -1]) {
    const y0 = R * 0.8, y1 = semi;
    const th0 = s.rootChord * 0.06, th1 = s.tipChord * 0.05;
    const top = [wingPt(y0, 0, th0), wingPt(y1, 0, th1), wingPt(y1, 1, th1 * 0.5), wingPt(y0, 1, th0 * 0.5)].map((p) => [p[0], side * p[1], p[2]] as V3);
    const bot = [wingPt(y0, 0, -th0), wingPt(y1, 0, -th1), wingPt(y1, 1, -th1 * 0.5), wingPt(y0, 1, -th0 * 0.5)].map((p) => [p[0], side * p[1], p[2]] as V3);
    // subdivide into a grid so the painter's sort stays correct around engines and fuselage
    const NS = 8, NC = 3;
    const bil = (q: V3[], u: number, v: number): V3 => {
      const a = q[0].map((c, k) => c + (q[1][k] - c) * u), b = q[3].map((c, k) => c + (q[2][k] - c) * u);
      return a.map((c, k) => c + (b[k] - c) * v) as V3;
    };
    for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++) {
      const u0 = i / NS, u1 = (i + 1) / NS, v0 = j / NC, v1 = (j + 1) / NC;
      F.push({pts: [bil(top, u0, v0), bil(top, u1, v0), bil(top, u1, v1), bil(top, u0, v1)], color: lv.wing, out: [0, 0, 1]});
      F.push({pts: [bil(bot, u0, v0), bil(bot, u1, v0), bil(bot, u1, v1), bil(bot, u0, v1)], color: shade3(lv.wing, 0.86), out: [0, 0, -1]});
    }
    F.push({pts: [top[0], top[1], bot[1], bot[0]], color: shade3(lv.wing, 1.08), twoSided: true});
    F.push({pts: [top[1], top[2], bot[2], bot[1]], color: lv.wing, twoSided: true});
    // engines
    for (const ey of s.engines) {
      const le = wingPt(ey, 0);
      const ex = le[0] + s.engineLen * (s.props ? 0.35 : 0.55), ez = le[2] + (s.props ? s.engineR * 0.1 : -s.engineR * 1.25), y = side * ey;
      const ring = (x: number, r: number, n = 18) => Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2; return [x, y + r * Math.sin(a), ez + r * Math.cos(a)] as V3; });
      const L = s.engineLen, er = s.engineR;
      const rings = [ring(ex, er), ring(ex - L * 0.15, er * 1.07), ring(ex - L * 0.6, er * 1.0), ring(ex - L * 0.9, er * 0.72), ring(ex - L * 1.05, er * 0.32)];
      const cols = [lv.engine, shade3(lv.engine, 1.05), shade3(lv.engine, 0.92), '#8f9ba7'];
      for (let r = 0; r < rings.length - 1; r++) {
        for (let i = 0; i < 18; i++) {
          const j = (i + 1) % 18, a = ((i + 0.5) / 18) * Math.PI * 2;
          F.push({pts: [rings[r][i], rings[r + 1][i], rings[r + 1][j], rings[r][j]], color: cols[r], out: [r === 0 ? 0.4 : 0, Math.sin(a), Math.cos(a)]});
        }
      }
      F.push({pts: ring(ex + 0.02, er * 0.86), color: '#2b3540', twoSided: true});
      F.push({pts: ring(ex + 0.04, er * 0.3), color: '#5c6875', twoSided: true});
      if (s.props) { F.push({pts: ring(ex + 0.25, er * 2.4, 24), color: '#d7dde2', twoSided: true, glow: true}); F.push({pts: ring(ex + 0.3, er * 0.45), color: '#3b4148', twoSided: true}); }
      F.push({pts: [[ex - L * 0.2, y, ez + er * 0.95], [ex - L * 0.85, y, ez + er * 0.7], [le[0] - s.rootChord * 0.5, y, le[2] - 0.1], [le[0] + 0.2, y, le[2] - 0.1]], color: shade3(lv.engine, 0.9), twoSided: true});
    }
  }
  // horizontal stabilisers
  for (const side of [1, -1]) {
    const rx = s.tTail ? TAIL + tailL * 0.95 - s.finChord * 0.6 - s.finH * sw * 0.77 + 0.6 : TAIL + tailL * 0.55, z = s.tTail ? R * 0.9 + s.finH - 0.1 : R * 0.35;
    const ss = s.stabSpan / 2;
    const rLE: V3 = [rx, side * R * 0.35, z], rTE: V3 = [rx - s.stabChord, side * R * 0.35, z];
    const tLE: V3 = [rx - ss * sw * 0.95, side * ss, z + ss * 0.1], tTE: V3 = [rx - ss * sw * 0.95 - s.stabChord * 0.4, side * ss, z + ss * 0.1];
    F.push({pts: [rLE, tLE, tTE, rTE], color: lv.wing, twoSided: true});
  }
  // vertical fin
  for (const sd of [0.14, -0.14]) {
    const x0 = TAIL + tailL * 0.95, top = R * 0.9 + s.finH;
    const lean = s.finH * sw * 1.1;
    const pts: V3[] = [[x0, sd, R * 0.95], [x0 - s.finChord * 0.6, sd, R * 1.3], [x0 - s.finChord * 0.6 - lean * 0.7, sd, top], [x0 - s.finChord * 0.6 - lean * 0.7 - s.finChord * 0.38, sd, top], [TAIL + 0.3, sd, R * 0.6], [x0 - tailL * 0.3, sd, R * 0.92]];
    F.push({pts, color: lv.body, out: [0, Math.sign(sd), 0]});
    const a = 0.55, b = 0.75;
    const lerp = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1], p[2] + (q[2] - p[2]) * t];
    F.push({pts: [lerp(pts[1], pts[2], a), lerp(pts[1], pts[2], b), lerp(pts[4], pts[3], b + 0.1), lerp(pts[4], pts[3], a + 0.05)].map((p) => [p[0], sd * 1.1, p[2]] as V3), color: lv.tail, decal: true, out: [0, Math.sign(sd), 0]});
  }
  if (s.tailEngines) {
    const t = s.tailEngines, x0 = NOSE - t.x * s.length, er = t.r;
    for (const side of [1, -1]) {
      const y = side * (R + er * 1.15), z = R * 0.35;
      const ring = (x: number, r: number, n = 16) => Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2; return [x, y + r * Math.sin(a), z + r * Math.cos(a)] as V3; });
      const rings = [ring(x0, er), ring(x0 - t.len * 0.2, er * 1.06), ring(x0 - t.len * 0.8, er), ring(x0 - t.len, er * 0.7)];
      for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < 16; i++) {
        const j = (i + 1) % 16, a = ((i + 0.5) / 16) * Math.PI * 2;
        F.push({pts: [rings[r][i], rings[r + 1][i], rings[r + 1][j], rings[r][j]], color: r === 2 ? '#8f9ba7' : lv.engine, out: [r === 0 ? 0.4 : 0, Math.sin(a), Math.cos(a)]});
      }
      F.push({pts: ring(x0 + 0.02, er * 0.85), color: '#2b3540', twoSided: true});
      F.push({pts: [[x0 - t.len * 0.25, side * R * 0.7, z], [x0 - t.len * 0.75, side * R * 0.7, z], [x0 - t.len * 0.7, y, z], [x0 - t.len * 0.3, y, z]], color: lv.wing, twoSided: true});
    }
  }
  return F;
};

const shade3 = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};

// Uplifted presets (published external dimensions, rounded).
export const AIRCRAFT: Record<string, AircraftSpec> = {
  // Airbus A320: 37.6 m long, 3.95 m fuselage, 34.1 m span, 25° sweep
  a320: {length: 37.6, radius: 1.98, span: 34.1, sweep: 25, rootChord: 6.1, tipChord: 1.5, wingX: 0.41, engines: [5.75], engineR: 1.0, engineLen: 4.4, finH: 5.9, finChord: 5.3, stabSpan: 12.5, stabChord: 3.4},
  // Boeing 747-200: 70.6 m long, 6.5 m fuselage, 59.6 m span, 37.5° sweep, 4 engines, upper deck
  b747: {length: 70.6, radius: 3.25, span: 59.6, sweep: 37.5, rootChord: 14.8, tipChord: 4.0, wingX: 0.36, engines: [11.9, 21.0], engineR: 1.25, engineLen: 6.2, finH: 10.5, finChord: 10.5, stabSpan: 22.2, stabChord: 6.5, hump: {len: 27, h: 2.1}, noseK: 3.0,
    livery: {stripe: '#7a1f2b', tail: '#7a1f2b'}},
  // Boeing 767-200: 48.5 m long, 5.03 m fuselage, 47.6 m span, 31.5° sweep
  b767: {length: 48.5, radius: 2.52, span: 47.6, sweep: 31.5, rootChord: 9.6, tipChord: 2.2, wingX: 0.40, engines: [7.8], engineR: 1.3, engineLen: 5.4, finH: 8.0, finChord: 7.5, stabSpan: 18.6, stabChord: 4.6,
    livery: {stripe: '#b23a2e', tail: '#b23a2e'}},
  // Boeing 737-300: 33.4 m long, 3.76 m fuselage, 28.9 m span, 25° sweep, flat-bottom nacelles close to the wing
  b737: {length: 33.4, radius: 1.88, span: 28.9, sweep: 25, rootChord: 5.6, tipChord: 1.4, wingX: 0.40, engines: [4.9], engineR: 0.85, engineLen: 3.9, finH: 6.0, finChord: 5.2, stabSpan: 12.7, stabChord: 3.0,
    livery: {stripe: '#2f6f8a', tail: '#2f6f8a'}},
  // BAC One-Eleven 500: 32.6 m long, 3.4 m fuselage, 28.5 m span, rear engines, T-tail
  bac111: {length: 32.6, radius: 1.7, span: 28.5, sweep: 20, rootChord: 5.0, tipChord: 1.4, wingX: 0.45, engines: [], engineR: 0.8, engineLen: 4, finH: 5.2, finChord: 4.8, stabSpan: 9.0, stabChord: 2.4, tTail: true, tailK: 4.6,
    tailEngines: {x: 0.68, r: 0.78, len: 4.6}, livery: {stripe: '#1d4e89', tail: '#1d4e89'}},
  // Boeing B-52: 48.5 m long, 56.4 m span, shoulder wing with anhedral, 4 twin-engine pods
  b52: {length: 48.5, radius: 1.6, span: 56.4, sweep: 35, dihedral: -2, rootChord: 10, tipChord: 3.2, wingX: 0.42, wingZ: 0.7, engines: [7.6, 13.5], engineR: 0.75, engineLen: 5.2, finH: 10.5, finChord: 6.5, stabSpan: 16, stabChord: 3.8, noseK: 2.4,
    livery: {body: '#b7bcc2', belly: '#9aa0a7', stripe: '#9aa0a7', tail: '#9aa0a7', wing: '#a8aeb5', engine: '#a8aeb5'}, windows: false},
  // four-engine turboprop airliner (Lockheed Electra class): 31.8 m long, 30.2 m span
  turboprop: {length: 31.8, radius: 1.8, span: 30.2, sweep: 2, rootChord: 4.6, tipChord: 2.0, wingX: 0.38, engines: [4.6, 9.6], engineR: 0.55, engineLen: 4.8, finH: 5.4, finChord: 5.0, stabSpan: 13, stabChord: 2.8, props: true,
    livery: {stripe: '#c8432f', tail: '#c8432f'}},
};
