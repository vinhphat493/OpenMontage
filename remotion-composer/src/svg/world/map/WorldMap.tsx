import React, {useMemo} from 'react';
import {geoOrthographic, geoMercator, geoEquirectangular, geoNaturalEarth1, geoPath, geoGraticule10, geoCircle, geoInterpolate, GeoProjection, geoDistance} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import land50 from 'world-atlas/land-50m.json';
import countries50 from 'world-atlas/countries-50m.json';
import {INK, OW, shade} from '../style';

// ======================================================================================
// BASE OBJECT: Map. Real coastlines and borders from Natural Earth 1:50m (public domain,
// via the npm package world-atlas). One component for every map in the 30 scripts:
// a globe (orthographic) or a flat map, plus markers, range circles and routes.
// ======================================================================================
/* eslint-disable @typescript-eslint/no-explicit-any */
const LAND: any = feature(land50 as any, (land50 as any).objects.land);
const COUNTRIES: any = feature(countries50 as any, (countries50 as any).objects.countries);
const BORDERS: any = mesh(countries50 as any, (countries50 as any).objects.countries, (a: any, b: any) => a !== b);

export type LonLat = [number, number];
export type Marker = {at: LonLat; label?: string; kind?: 'dot' | 'star' | 'x' | 'pin'; color?: string; dx?: number; dy?: number; size?: number; anchor?: 'start' | 'middle' | 'end'};
export type RangeCircle = {center: LonLat; km: number; color?: string; fill?: number; dash?: boolean; label?: string; progress?: number};
export type Route = {from: LonLat; to: LonLat; via?: LonLat[]; color?: string; progress?: number; dashed?: boolean; width?: number};

export type MapProps = {
  kind?: 'globe' | 'mercator' | 'flat' | 'natural';
  center: LonLat;            // map centre (lon, lat)
  scale: number;             // projection scale (globe radius in px for 'globe')
  x?: number; y?: number;    // where the centre sits on screen
  tilt?: number;             // globe: extra rotation
  ocean?: string; land?: string; border?: string; graticule?: boolean;
  highlight?: {name: string; color: string}[]; // countries by Natural Earth name
  markers?: Marker[]; circles?: RangeCircle[]; routes?: Route[];
  clip?: [number, number, number, number]; // flat maps: x, y, w, h
  labelSize?: number;
};

const KM_PER_DEG = 111.195;

export const makeProjection = (p: MapProps): GeoProjection => {
  const {kind = 'globe', center, scale, x = 540, y = 900, tilt = 0} = p;
  if (kind === 'globe') return geoOrthographic().rotate([-center[0], -center[1], tilt]).scale(scale).translate([x, y]).clipAngle(90);
  const base = kind === 'mercator' ? geoMercator() : kind === 'natural' ? geoNaturalEarth1() : geoEquirectangular();
  return base.center(center).scale(scale).translate([x, y]);
};

export const WorldMap: React.FC<MapProps> = (p) => {
  const {kind = 'globe', ocean = '#78bfdc', land = '#a8cf8e', border = '#6f8f5c', graticule = true, highlight = [], markers = [], circles = [], routes = [], clip, labelSize = 38} = p;
  const proj = useMemo(() => makeProjection(p), [kind, p.center[0], p.center[1], p.scale, p.x, p.y, p.tilt]);
  const path = useMemo(() => geoPath(proj), [proj]);
  const landD = useMemo(() => path(LAND) ?? '', [path]);
  const bordersD = useMemo(() => path(BORDERS) ?? '', [path]);
  const gratD = useMemo(() => (graticule ? path(geoGraticule10()) ?? '' : ''), [path, graticule]);
  const sphere = useMemo(() => path({type: 'Sphere'} as any) ?? '', [path]);
  const hi = useMemo(() => highlight.map((h) => {
    const f = COUNTRIES.features.find((c: any) => c.properties.name === h.name);
    return {d: f ? path(f) ?? '' : '', color: h.color};
  }), [path, JSON.stringify(highlight)]);
  const globe = kind === 'globe';
  const R = p.scale, cx = p.x ?? 540, cy = p.y ?? 900;
  const visible = (ll: LonLat) => !globe || geoDistance(ll, p.center) < Math.PI / 2 - 0.02;
  const clipId = `mapclip${Math.round(cx)}${Math.round(cy)}`;

  const routeD = (r: Route) => {
    const pts = [r.from, ...(r.via ?? []), r.to];
    const coords: LonLat[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const ip = geoInterpolate(pts[i], pts[i + 1]);
      for (let k = 0; k <= 40; k++) coords.push(ip(k / 40) as LonLat);
    }
    const n = Math.max(2, Math.round(coords.length * (r.progress ?? 1)));
    return path({type: 'LineString', coordinates: coords.slice(0, n)} as any) ?? '';
  };

  return (
    <g>
      {clip && <defs><clipPath id={clipId}><rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} rx={24} /></clipPath></defs>}
      <g clipPath={clip ? `url(#${clipId})` : undefined}>
        {globe ? (
          <>
            <circle cx={cx + 18} cy={cy + 26} r={R} fill="#000" opacity={0.18} />
            <defs>
              <radialGradient id={`oc${clipId}`} cx="0.38" cy="0.32" r="0.75">
                <stop offset="0" stopColor={shade(ocean, 1.25)} />
                <stop offset="1" stopColor={shade(ocean, 0.85)} />
              </radialGradient>
            </defs>
            <path d={sphere} fill={`url(#oc${clipId})`} />
          </>
        ) : (
          <rect x={clip?.[0] ?? 0} y={clip?.[1] ?? 0} width={clip?.[2] ?? 1080} height={clip?.[3] ?? 1920} fill={ocean} />
        )}
        {gratD && <path d={gratD} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={1.5} />}
        <path d={landD} fill={land} stroke={INK} strokeWidth={OW * 0.55} strokeLinejoin="round" />
        {hi.map((h, i) => <path key={i} d={h.d} fill={h.color} stroke={INK} strokeWidth={OW * 0.6} strokeLinejoin="round" />)}
        <path d={bordersD} fill="none" stroke={border} strokeWidth={1.6} strokeOpacity={0.7} />
        {circles.map((c, i) => {
          const g = geoCircle().center(c.center).radius(c.km / KM_PER_DEG).precision(1)();
          const d = path(g as any) ?? '';
          const col = c.color ?? '#e8553f';
          return (
            <g key={i}>
              <path d={d} fill={col} fillOpacity={c.fill ?? 0.16} stroke={col} strokeWidth={6} strokeDasharray={c.dash ? '18 12' : undefined} pathLength={1000} style={c.progress !== undefined ? {strokeDasharray: `${c.progress * 1000} 1000`} : undefined} />
            </g>
          );
        })}
        {routes.map((r, i) => (
          <g key={i}>
            <path d={routeD(r)} fill="none" stroke={INK} strokeWidth={(r.width ?? 8) + 6} strokeLinecap="round" strokeLinejoin="round" />
            <path d={routeD(r)} fill="none" stroke={r.color ?? '#f4c430'} strokeWidth={r.width ?? 8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={r.dashed ? '4 16' : undefined} />
          </g>
        ))}
        {globe && <path d={sphere} fill="none" stroke={INK} strokeWidth={OW * 1.2} />}
        {/* soft light on the globe */}
        {globe && <circle cx={cx - R * 0.35} cy={cy - R * 0.4} r={R * 0.35} fill="#fff" opacity={0.08} />}
      </g>
      {markers.filter((m) => visible(m.at)).map((m, i) => {
        const pt = proj(m.at);
        if (!pt) return null;
        const [mx, my] = pt;
        const col = m.color ?? '#e8553f';
        const sz = m.size ?? 16;
        return (
          <g key={i}>
            {m.kind === 'x' ? (
              <g stroke={col} strokeWidth={10} strokeLinecap="round"><path d={`M ${mx - sz} ${my - sz} L ${mx + sz} ${my + sz} M ${mx + sz} ${my - sz} L ${mx - sz} ${my + sz}`} stroke={INK} strokeWidth={16} /><path d={`M ${mx - sz} ${my - sz} L ${mx + sz} ${my + sz} M ${mx + sz} ${my - sz} L ${mx - sz} ${my + sz}`} /></g>
            ) : m.kind === 'star' ? (
              <path d={Array.from({length: 10}, (_, k) => { const a = (k / 10) * Math.PI * 2 - Math.PI / 2; const rr = k % 2 ? sz * 0.5 : sz * 1.3; return `${k ? 'L' : 'M'} ${mx + Math.cos(a) * rr} ${my + Math.sin(a) * rr}`; }).join(' ') + ' Z'} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            ) : m.kind === 'pin' ? (
              <g><path d={`M ${mx} ${my} C ${mx - sz * 1.6} ${my - sz * 2} ${mx - sz * 1.4} ${my - sz * 3.6} ${mx} ${my - sz * 3.6} C ${mx + sz * 1.4} ${my - sz * 3.6} ${mx + sz * 1.6} ${my - sz * 2} ${mx} ${my} Z`} fill={col} stroke={INK} strokeWidth={4} /><circle cx={mx} cy={my - sz * 2.4} r={sz * 0.5} fill="#fff" /></g>
            ) : (
              <g><circle cx={mx} cy={my} r={sz * 1.8} fill={col} opacity={0.25} /><circle cx={mx} cy={my} r={sz * 0.75} fill={col} stroke={INK} strokeWidth={4} /></g>
            )}
            {m.label && (
              <g>
                <text x={mx + (m.dx ?? 30)} y={my + (m.dy ?? 12)} textAnchor={m.anchor ?? 'start'} fontFamily="Be Vietnam Pro" fontWeight={800} fontSize={labelSize} stroke="#fff" strokeWidth={10} strokeLinejoin="round" paintOrder="stroke" fill={INK}>{m.label}</text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

// helper: screen point of a lon/lat for the same props (attach icons, people, waves...)
export const mapPoint = (p: MapProps, ll: LonLat) => makeProjection(p)(ll) as [number, number] | null;
export const kmBetween = (a: LonLat, b: LonLat) => geoDistance(a, b) * 6371;
