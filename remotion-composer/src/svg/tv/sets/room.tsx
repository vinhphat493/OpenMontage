import React from "react";
import type { Cam } from "../camera";
import { INK, Shape, Stroke } from "../ink";
import { Rain, usePalette } from "../light";
import { Bush, LEFT, RIGHT, Sky, Tree, WIDE, n1, range, slide } from "./scenery";

// What every room is made of: a view, a wall with holes in it, windows and a floor.
export const WALL_FOOT = 1172; // where the wall meets the floor; actors stand at 1300
export type Hole = { x: number; y: number; w: number; h: number };

/** Drawn before the wall, which hides all of it but the windows. That is also what keeps the rain outside. */
export const Outside: React.FC<{ cam: Cam; t: number }> = ({ cam, t }) => {
  const p = usePalette();
  return (
    <>
      <Sky cam={cam} t={t} />
      <g transform={slide(cam, 0.3)}>
        <path d={`M${LEFT} 760Q0 640 180 700Q400 610 560 690Q800 600 ${RIGHT} 700V1000H${LEFT}Z`} fill={p.hill} />
        <path d={`M${LEFT} 800Q260 740 560 780Q820 730 ${RIGHT} 790V1000H${LEFT}Z`} fill={p.hillNear} />
      </g>
      <g transform={slide(cam, 0.5)}>
        <Tree x={90} y={690} r={105} foot={1000} sway={0.8 * Math.sin(t * 1.1)} />
        <Tree x={690} y={660} r={105} foot={1000} sway={0.8 * Math.sin(t * 1.1 + 1)} />
        <Bush x={500} y={820} r={60} /><Bush x={1010} y={790} r={80} />
      </g>
      {p.rain && <Rain t={t} />}
    </>
  );
};

export const Wall: React.FC<{ fill: string; holes: Hole[] }> = ({ fill, holes }) => (
  <path data-part="wall" fillRule="evenodd" fill={fill}
    d={`M${LEFT} 0h${WIDE}V${WALL_FOOT}h-${WIDE}Z${holes.map((h) => `M${h.x} ${h.y}h${h.w}v${h.h}h-${h.w}Z`).join("")}`} />
);

export const WindowFrame: React.FC<{ at: Hole; wood: string; shade: string; panes?: number }> = ({ at: { x, y, w, h }, wood, shade, panes = 2 }) => {
  const box = `M${x} ${y}h${w}v${h}h-${w}Z`;
  const bars = range(panes - 1).map((i) => `M${n1(x + (w * (i + 1)) / panes)} ${y}v${h}`).join("") + `M${x} ${n1(y + h * 0.36)}h${w}`;
  return (
    <>
      <path d={`M${x} ${y}h${w}v${h}h-${w}Z`} fill="#dff3fa" opacity={0.13} />
      <Stroke w={6} color="#ffffff66" d={`M${x + w * 0.12} ${y + h * 0.86}l${n1(w * 0.2)} ${n1(-h * 0.36)}M${x + w * 0.2} ${y + h * 0.9}l${n1(w * 0.12)} ${n1(-h * 0.22)}`} />
      <Stroke w={15} color={INK} d={bars} /><Stroke w={8} color={wood} d={bars} />
      <path d={box} fill="none" stroke={INK} strokeWidth={30} /><path d={box} fill="none" stroke={wood} strokeWidth={22} />
      <Stroke w={4} color={shade} d={`M${x + w + 7} ${y - 6}v${h + 14}M${x - 6} ${y + h + 7}h${w + 12}`} />
      <Shape d={`M${x - 28} ${y + h + 12}h${w + 56}v20h-${w + 56}Z`} fill={wood} shade={shade} dx={0} dy={-8} w={4} />
    </>
  );
};

/** Boards running away from us, down to the bottom of the frame. */
export const WoodFloor: React.FC<{ fill: string; line: string; dark: string; light: string }> = ({ fill, line, dark, light }) => {
  const edge = (i: number, y: number) => n1(540 + (i * 74 * (y - 760)) / (WALL_FOOT - 760));
  const rows = [WALL_FOOT, 1240, 1340, 1480, 1670, 1920];
  return (
    <>
      <path d={`M${LEFT} ${WALL_FOOT}h${WIDE}V1920h-${WIDE}Z`} fill={fill} />
      {rows.slice(0, -1).map((y, r) => range(24).map((c) => {
        const i = c - 12, tone = (c * 7 + r * 11) % 8;
        return tone > 2 ? null : (
          <path key={`${r}-${c}`} fill={tone ? light : dark} d={`M${edge(i, y)} ${y}L${edge(i + 1, y)} ${y}L${edge(i + 1, rows[r + 1])} ${rows[r + 1]}L${edge(i, rows[r + 1])} ${rows[r + 1]}Z`} />
        );
      }))}
      <Stroke w={3} color={line} d={range(25).map((c) => `M${edge(c - 12, WALL_FOOT)} ${WALL_FOOT}L${edge(c - 12, 1920)} 1920`).join("")
        + rows.slice(1, -1).map((y, r) => range(24).filter((c) => (c * 7 + r * 11) % 3 === 0).map((c) => `M${edge(c - 12, y)} ${y}L${edge(c - 11, y)} ${y}`).join("")).join("")} />
      <path d={`M${LEFT} ${WALL_FOOT}h${WIDE}v26h-${WIDE}Z`} fill="#3b2a3a" opacity={0.16} />
    </>
  );
};
