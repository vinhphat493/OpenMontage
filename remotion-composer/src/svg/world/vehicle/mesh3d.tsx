import React from 'react';
import {INK} from '../style';

// ======================================================================================
// Tiny 3D engine for code-built vehicles: polygons in metres -> rotate -> project -> SVG.
// Painter's sort + outward-normal culling, flat toon shading, and an ink silhouette outline
// so 3D vehicles sit naturally next to the 2D picture-book people and backgrounds.
// Axes: x forward (nose +), y to starboard, z up.
// ======================================================================================
export type V3 = [number, number, number];
export type Face = {pts: V3[]; color: string; twoSided?: boolean; decal?: boolean; stroke?: string; out?: V3; glow?: boolean};

export const rot = (p: V3, yaw: number, pitch: number, roll: number): V3 => {
  let [x, y, z] = p;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  [y, z] = [y * cr - z * sr, y * sr + z * cr];
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  [x, z] = [x * cp - z * sp, x * sp + z * cp];
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  [x, y] = [x * cy - y * sy, x * sy + y * cy];
  return [x, y, z];
};

export type View = {x: number; y: number; scale: number; yaw?: number; pitch?: number; roll?: number; camTilt?: number; persp?: number};
export const makeProjector = ({x, y, scale, yaw = 0, pitch = 0, roll = 0, camTilt = 8, persp = 120}: View) => {
  const d2r = Math.PI / 180;
  const tilt = camTilt * d2r;
  const view = (p: V3): V3 => {
    const q = rot(p, yaw * d2r, pitch * d2r, roll * d2r);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    return [q[0], q[1] * ct + q[2] * st, -q[1] * st + q[2] * ct];
  };
  const proj = (q: V3) => {
    const k = persp / (persp + q[1]);
    return [x + q[0] * scale * k, y - q[2] * scale * k] as [number, number];
  };
  return {view, proj, point: (p: V3) => proj(view(p))};
};

const LIGHT: V3 = (() => { const v: V3 = [0.4, -0.5, 0.77]; const n = Math.hypot(...v); return v.map((c) => c / n) as V3; })();
const shadeRGB = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
// toon: quantise the light into 3 steps for a flat, illustrated look
const toon = (d: number) => (d > 0.62 ? 1.06 : d > 0.25 ? 0.9 : 0.74);

export const Mesh: React.FC<View & {faces: Face[]; outline?: number; flatness?: number}> = ({faces, outline = 7, flatness = 0.55, ...view}) => {
  const {view: vw, proj} = makeProjector(view);
  const items = faces.map((f, i) => {
    const vs = f.pts.map(vw);
    let depth = 0;
    for (const v of vs) depth += v[1];
    depth /= vs.length;
    let n: V3 = [0, 0, 0];
    if (vs.length >= 3) {
      const [a, b, c] = [vs[0], vs[1], vs[vs.length - 1]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(...n) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    }
    let hidden = false;
    if (f.out) { const o = vw(f.out); const o0 = vw([0, 0, 0]); hidden = o[1] - o0[1] > 0.02; }
    return {f, vs, depth: depth - (f.decal ? 0.25 : 0), n, i, hidden};
  }).filter((q) => !q.hidden);
  items.sort((a, b) => b.depth - a.depth);
  const pts = (vs: V3[]) => vs.map(proj).map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return (
    <g>
      {/* pass 1: silhouette outline */}
      {outline > 0 && <g>{items.filter((q) => !q.f.decal && q.f.color !== 'none' && !q.f.glow).map(({vs, i}) => <polygon key={'o' + i} points={pts(vs)} fill={INK} stroke={INK} strokeWidth={outline * 2} strokeLinejoin="round" />)}</g>}
      {/* pass 2: shaded faces */}
      {items.map(({f, vs, n, i}) => {
        const P = pts(vs);
        if (f.color === 'none') return <polyline key={i} points={P} fill="none" stroke={f.stroke} strokeWidth={Math.max(1.5, view.scale * 0.05)} strokeLinejoin="round" />;
        if (f.glow) return <polygon key={i} points={P} fill={f.color} opacity={0.85} />;
        let nn = n;
        if (-n[1] < 0) nn = [-n[0], -n[1], -n[2]];
        const diff = Math.max(0, nn[0] * LIGHT[0] + nn[1] * LIGHT[1] + nn[2] * LIGHT[2]);
        const k = flatness * toon(diff) + (1 - flatness) * (0.62 + 0.5 * diff);
        const fill = shadeRGB(f.color, k);
        return <polygon key={i} points={P} fill={fill} stroke={fill} strokeWidth={0.8} strokeLinejoin="round" />;
      })}
    </g>
  );
};
