import {Face, V3} from './mesh3d';

// ======================================================================================
// 3D primitives shared by ships, rockets, spacecraft and machines. All in metres,
// axes as mesh3d: x forward, y starboard, z up. Every face carries an outward normal hint
// (`out`) so back faces are culled and the painter's sort stays clean.
// ======================================================================================
const TAU = Math.PI * 2;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const darken = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};

// Axis-aligned box. c = centre, d = full size [dx, dy, dz]. colors: top, sides, front/back.
export const box = (c: V3, d: V3, color: string, opt: {top?: string; front?: string; bottom?: boolean} = {}): Face[] => {
  const [x, y, z] = c, [a, b, h] = [d[0] / 2, d[1] / 2, d[2] / 2];
  const P = (sx: number, sy: number, sz: number): V3 => [x + sx * a, y + sy * b, z + sz * h];
  const F: Face[] = [
    {pts: [P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)], color: opt.top ?? color, out: [0, 0, 1]},
    {pts: [P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1)], color, out: [0, 1, 0]},
    {pts: [P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1)], color, out: [0, -1, 0]},
    {pts: [P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1)], color: opt.front ?? color, out: [1, 0, 0]},
    {pts: [P(-1, -1, -1), P(-1, 1, -1), P(-1, 1, 1), P(-1, -1, 1)], color: opt.front ?? color, out: [-1, 0, 0]},
  ];
  if (opt.bottom) F.push({pts: [P(-1, -1, -1), P(1, -1, -1), P(1, 1, -1), P(-1, 1, -1)], color: darken(color, 0.8), out: [0, 0, -1]});
  return F;
};

type Axis = 'x' | 'y' | 'z';
// map (along-axis t, radial u, radial v) to world space around a base point
const orient = (axis: Axis, base: V3, t: number, u: number, v: number): V3 =>
  axis === 'z' ? [base[0] + u, base[1] + v, base[2] + t] : axis === 'x' ? [base[0] + t, base[1] + u, base[2] + v] : [base[0] + u, base[1] + t, base[2] + v];

// Surface of revolution. profile: [t along axis, radius] pairs from one end to the other.
// colors: one per segment (cycled) or a function of segment index.
export const lathe = (profile: [number, number][], opt: {axis?: Axis; base?: V3; n?: number; color: string | ((i: number, j: number) => string); capStart?: string; capEnd?: string}): Face[] => {
  const {axis = 'z', base = [0, 0, 0], n = 24} = opt;
  const F: Face[] = [];
  const col = (i: number, j = 0) => (typeof opt.color === 'function' ? opt.color(i, j) : opt.color);
  for (let i = 0; i < profile.length - 1; i++) {
    const [t0, r0] = profile[i], [t1, r1] = profile[i + 1];
    if (r0 === 0 && r1 === 0) continue;
    for (let j = 0; j < n; j++) {
      const a = (j / n) * TAU, b = ((j + 1) / n) * TAU, m = (a + b) / 2;
      const p = (t: number, r: number, ang: number) => orient(axis, base, t, r * Math.cos(ang), r * Math.sin(ang));
      const slope = (r0 - r1) / Math.max(1e-6, Math.abs(t1 - t0)) * Math.sign(t1 - t0);
      const o = orient(axis, [0, 0, 0], slope * 0.5, Math.cos(m), Math.sin(m));
      F.push({pts: [p(t0, r0, a), p(t1, r1, a), p(t1, r1, b), p(t0, r0, b)], color: col(i, j), out: o});
    }
  }
  const cap = (t: number, r: number, c: string, dir: number) => {
    if (r <= 0) return;
    F.push({pts: Array.from({length: n}, (_, j) => orient(axis, base, t, r * Math.cos((j / n) * TAU), r * Math.sin((j / n) * TAU))), color: c, out: orient(axis, [0, 0, 0], dir, 0, 0)});
  };
  if (opt.capStart) cap(profile[0][0], profile[0][1], opt.capStart, -Math.sign(profile[1][0] - profile[0][0]));
  if (opt.capEnd) { const L = profile.length - 1; cap(profile[L][0], profile[L][1], opt.capEnd, Math.sign(profile[L][0] - profile[L - 1][0])); }
  return F;
};

export const cylinder = (base: V3, len: number, r: number, color: string, opt: {axis?: Axis; n?: number; cap?: string; r2?: number} = {}) =>
  lathe([[0, r], [len, opt.r2 ?? r]], {axis: opt.axis ?? 'z', base, n: opt.n ?? 16, color, capStart: opt.cap ?? darken(color, 0.85), capEnd: opt.cap ?? darken(color, 1.05)});

// Extrude a 2D polygon (in the u-v plane) along an axis: used for fins, sails, panels, legs.
export const prism = (poly: [number, number][], thick: number, color: string, opt: {plane?: 'xz' | 'xy' | 'yz'; at?: number; edge?: string} = {}): Face[] => {
  const {plane = 'xz', at = 0} = opt;
  const P = (u: number, v: number, w: number): V3 => (plane === 'xz' ? [u, at + w, v] : plane === 'xy' ? [u, v, at + w] : [at + w, u, v]);
  const nrm = (w: number): V3 => (plane === 'xz' ? [0, w, 0] : plane === 'xy' ? [0, 0, w] : [w, 0, 0]);
  const h = thick / 2;
  const F: Face[] = [
    {pts: poly.map(([u, v]) => P(u, v, h)), color, out: nrm(1)},
    {pts: poly.map(([u, v]) => P(u, v, -h)), color, out: nrm(-1)},
  ];
  if (thick > 0.01) for (let i = 0; i < poly.length; i++) {
    const [u0, v0] = poly[i], [u1, v1] = poly[(i + 1) % poly.length];
    const nu = v1 - v0, nv = -(u1 - u0);
    const o: V3 = plane === 'xz' ? [nu, 0, nv] : plane === 'xy' ? [nu, nv, 0] : [0, nu, nv];
    F.push({pts: [P(u0, v0, -h), P(u1, v1, -h), P(u1, v1, h), P(u0, v0, h)], color: opt.edge ?? darken(color, 0.9), out: o});
  }
  return F;
};

// Thin rod between two points (masts, struts, legs, booms). Square section keeps it cheap.
export const rod = (a: V3, b: V3, r: number, color: string): Face[] => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(...d) || 1;
  const t: V3 = [d[0] / L, d[1] / L, d[2] / L];
  let u: V3 = Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const cr = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let s = cr(t, u); const sl = Math.hypot(...s); s = [s[0] / sl, s[1] / sl, s[2] / sl];
  u = cr(s, t);
  const off = (p: V3, k1: number, k2: number): V3 => [p[0] + (s[0] * k1 + u[0] * k2) * r, p[1] + (s[1] * k1 + u[1] * k2) * r, p[2] + (s[2] * k1 + u[2] * k2) * r];
  const C: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  const F: Face[] = [];
  for (let i = 0; i < 4; i++) {
    const [p1, p2] = [C[i], C[(i + 1) % 4]];
    const m: [number, number] = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    F.push({pts: [off(a, ...p1), off(b, ...p1), off(b, ...p2), off(a, ...p2)], color, out: [s[0] * m[0] + u[0] * m[1], s[1] * m[0] + u[1] * m[1], s[2] * m[0] + u[2] * m[1]]});
  }
  return F;
};

// Move / rotate a group of faces (yaw about z, then translate). Keeps outward hints valid.
export const place = (faces: Face[], at: V3, yawDeg = 0, scale = 1): Face[] => {
  const a = (yawDeg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const R = (p: V3): V3 => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
  return faces.map((f) => ({...f, pts: f.pts.map((p) => add(R([p[0] * scale, p[1] * scale, p[2] * scale]), at)), out: f.out ? R(f.out) : undefined}));
};

// Flat panel (no thickness, visible both sides): sails, solar wings, flags-free signs.
export const sheet = (pts: V3[], color: string): Face => ({pts, color, twoSided: true});

// Cut every face at a horizontal plane and keep the part above it (ships sitting in water,
// a sinking stern, a capsule half under the sea). Sutherland-Hodgman on each polygon.
export const clipAbove = (faces: Face[], z0 = 0): Face[] => {
  const out: Face[] = [];
  for (const f of faces) {
    if (f.color === 'none') { if (f.pts.every((p) => p[2] >= z0)) out.push(f); continue; }
    const res: V3[] = [];
    const P = f.pts;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      const ia = a[2] >= z0, ib = b[2] >= z0;
      if (ia) res.push(a);
      if (ia !== ib) { const t = (z0 - a[2]) / (b[2] - a[2]); res.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z0]); }
    }
    if (res.length >= 3) out.push({...f, pts: res});
  }
  return out;
};

// Tilt a whole object (e.g. a listing or sinking ship): pitch about y then roll about x, around a pivot.
export const tilt = (faces: Face[], pitchDeg: number, rollDeg = 0, pivot: V3 = [0, 0, 0]): Face[] => {
  const p = (pitchDeg * Math.PI) / 180, r = (rollDeg * Math.PI) / 180;
  const T = (v: V3, isDir = false): V3 => {
    let [x, y, z] = isDir ? v : [v[0] - pivot[0], v[1] - pivot[1], v[2] - pivot[2]];
    [x, z] = [x * Math.cos(p) - z * Math.sin(p), x * Math.sin(p) + z * Math.cos(p)];
    [y, z] = [y * Math.cos(r) - z * Math.sin(r), y * Math.sin(r) + z * Math.cos(r)];
    return isDir ? [x, y, z] : [x + pivot[0], y + pivot[1], z + pivot[2]];
  };
  return faces.map((f) => ({...f, pts: f.pts.map((v) => T(v)), out: f.out ? T(f.out, true) : undefined}));
};
