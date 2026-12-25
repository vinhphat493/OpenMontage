import React from "react";
import { FONT } from "../../fonts";
import type { Place } from "../../tv/Shot";
import { INK } from "../style";

const st = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const };
export const ROOM_WATER = 1010;

/** Inside the upturned ship: the tiled floor is overhead, door and sign are upside down. */
export const Room: Place = () => (
  <g>
    <rect width={1080} height={1920} fill="#6f929a" />
    {[0, 270, 540, 810].map((x) => <rect key={x} x={x} y={250} width={270} height={1700} fill={x % 540 ? "#6a8c95" : "#7499a1"} stroke="#4d6c75" strokeWidth={5} />)}
    {[0, 270, 540, 810, 1076].map((x) => [330, 520, 710, 900, 1090].map((y) => <circle key={`${x}${y}`} cx={x + 14} cy={y} r={6} fill="#4d6c75" />))}
    {/* the floor, now a ceiling */}
    <rect x={-10} y={-10} width={1100} height={262} fill="#c9b58c" {...st} />
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={(i % 8) * 140 - 20 + (Math.floor(i / 8) % 2) * 70} y={Math.floor(i / 8) * 80 + 6} width={70} height={78} fill="#a88f63" />)}
    <rect x={-10} y={232} width={1100} height={26} fill="#4d6c75" {...st} />
    {/* table still bolted to the floor */}
    <path d="M 742 250 L 742 392 M 948 250 L 948 392" stroke={INK} strokeWidth={26} />
    <path d="M 742 250 L 742 392 M 948 250 L 948 392" stroke="#9aa3ad" strokeWidth={14} />
    <rect x={696} y={390} width={300} height={34} rx={8} fill="#b88f5d" {...st} />
    {/* door, sill on top */}
    <path d="M 100 258 L 360 258 L 360 830 Q 360 880 310 880 L 150 880 Q 100 880 100 830 Z" fill="#557079" {...st} />
    <path d="M 128 286 L 332 286 L 332 816 Q 332 850 300 850 L 160 850 Q 128 850 128 816 Z" fill="#8fb0b7" {...st} />
    <circle cx={230} cy={690} r={52} fill="#10293a" {...st} />
    <circle cx={296} cy={520} r={17} fill="#e7b232" {...st} />
    <g transform="rotate(180 540 470)">
      <rect x={432} y={428} width={216} height={84} rx={10} fill="#3f8f5a" {...st} />
      <text x={540} y={487} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill="#f7f4ee">LỐI RA</text>
    </g>
  </g>
);
Room.indoor = true;

/** Sea water filling the lower part of the room; goes over whoever stands in it. */
export const RoomWater: React.FC<{ t: number; y?: number }> = ({ t, y = ROOM_WATER }) => {
  const wave = (dy: number, p: number) => Array.from({ length: 13 }, (_, i) => `${i ? "L" : "M"} ${i * 90 - 10} ${(y + dy + Math.sin(t * 1.7 + i * 0.9 + p) * 9).toFixed(1)}`).join(" ");
  return (
    <g>
      <path d={`${wave(0, 0)} L 1100 1930 L -10 1930 Z`} fill="#17638a" opacity={0.78} />
      <path d={wave(0, 0)} fill="none" stroke="#d9f1f8" strokeWidth={8} strokeLinecap="round" />
      <path d={wave(46, 1.4)} fill="none" stroke="#7fc0d8" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

/** Things that broke loose and float. */
export const Can: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-30} y={-52} width={60} height={104} rx={10} fill="#d9443a" {...st} />
    <rect x={-30} y={-20} width={60} height={36} fill="#f7f4ee" stroke={INK} strokeWidth={4} />
    <ellipse cy={-52} rx={28} ry={9} fill="#c9ccd0" stroke={INK} strokeWidth={5} />
  </g>
);
export const Plank: React.FC<{ x: number; y: number; rot?: number; w?: number }> = ({ x, y, rot = 0, w = 230 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}><rect x={-w / 2} y={-15} width={w} height={30} rx={6} fill="#b88f5d" {...st} /><path d={`M ${-w / 2 + 20} 0 L ${w / 2 - 30} 0`} stroke="#8a6a42" strokeWidth={5} /></g>
);
export const Pot: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}><path d="M 62 -24 L 142 -34" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M 62 -24 L 142 -34" stroke="#2b2b30" strokeWidth={12} strokeLinecap="round" /><path d="M -70 -42 L 70 -42 L 62 40 Q 0 54 -62 40 Z" fill="#9aa3ad" {...st} /></g>
);
