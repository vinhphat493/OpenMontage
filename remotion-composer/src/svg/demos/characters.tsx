import React from "react";
import {
  Blush,
  Brows,
  CharacterDesign,
  Eye,
  HeadProps,
  INK,
  KID_BODY,
  MouthShape,
  OW,
  Colors,
  Body,
} from "../rig";

// ======================================================================================
// Sample ORIGINAL character for the template: "Bé Hạt" (a curious kid).
// Copy this file to design new characters. Each new character needs its own name, silhouette
// (hair shape, clothes, accessory) and palette. Never copy or imitate an existing cartoon,
// anime, game or brand character.
// Design sheet: bob haircut with a side part, green leaf hair clip, teal T-shirt with a sprout
// print, orange shorts, red sneakers with white soles.
// ======================================================================================

const HAT_COLORS: Colors = {
  skin: "#FFD9BF",
  skinDark: "#EDBC9A",
  top: "#12B886",
  topDark: "#0B8F69",
  bottom: "#FD7E14",
  bottomDark: "#D9600B",
  shoe: "#F03E3E",
  shoeDark: "#C92A2A",
  hair: "#3B2418",
  hairDark: "#24150E",
  accent: "#82C91E",
};

const HatHead: React.FC<HeadProps> = ({ c, fs, blink, t }) => {
  const fx = 12 - 18 * fs.turn; // face shifts when the head turns toward the viewer
  const e1 = fx - 29,
    e2 = fx + 29;
  const sway = Math.sin(t * 3) * 2; // tiny hair motion so the head never looks frozen
  return (
    <g>
      {/* back hair mass */}
      <path
        d={`M -88 30 C -96 -70 -30 -100 10 -98 C 60 -96 96 -60 88 30 Q 70 ${46 + sway} 52 34 L -60 34 Q -76 ${48 - sway} -88 30 Z`}
        fill={c.hairDark}
        stroke={INK}
        strokeWidth={OW}
        strokeLinejoin="round"
      />
      {/* ear */}
      <ellipse cx={-72 - 4 * fs.turn} cy={14} rx={14} ry={18} fill={c.skin} stroke={INK} strokeWidth={OW} />
      {/* face */}
      <circle cx={0} cy={0} r={82} fill={c.skin} stroke={INK} strokeWidth={OW} />
      {/* fringe with side part */}
      <path
        d="M -86 6 C -90 -70 -30 -98 12 -96 C 62 -94 94 -58 86 8 Q 78 -20 60 -30 Q 30 -14 -4 -34 L -10 -22 Q -40 -36 -62 -26 Q -78 -14 -86 6 Z"
        fill={c.hair}
        stroke={INK}
        strokeWidth={OW}
        strokeLinejoin="round"
      />
      <path
        d="M -4 -34 Q 4 -70 -6 -92"
        stroke={c.hairDark}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      {/* leaf hair clip */}
      <g transform="translate(-44 -60) rotate(-28)">
        <path
          d="M 0 0 Q 18 -16 36 0 Q 18 16 0 0 Z"
          fill={c.accent}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d="M 2 0 L 32 0" stroke={INK} strokeWidth={2.5} />
      </g>
      <Blush x={fx - 54} y={30} />
      <Blush x={fx + 52} y={30} />
      <Eye cx={e1} cy={6} fs={fs} blink={blink} t={t} left />
      <Eye cx={e2} cy={6} fs={fs} blink={blink} t={t} />
      <Brows e1={e1} e2={e2} y={-22} k={fs.brows ?? 0} color={c.hair} />
      <path
        d={`M ${fx + 2} 20 Q ${fx + 8} 24 ${fx + 2} 28`}
        stroke={c.skinDark}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <MouthShape x={fx} y={42} m={fs.mouth} />
    </g>
  );
};

const HatTorso: React.FC<{ c: Colors; b: Body }> = ({ c }) => (
  <g>
    {/* shorts waistband (legs draw the shorts stubs) */}
    <path
      d="M -40 -10 L 40 -10 L 42 18 Q 0 26 -42 18 Z"
      fill={c.bottom}
      stroke={INK}
      strokeWidth={OW}
      strokeLinejoin="round"
    />
    {/* T-shirt */}
    <path
      d="M -38 4 Q -46 -40 -34 -90 Q 0 -104 34 -90 Q 46 -40 38 4 Q 0 14 -38 4 Z"
      fill={c.top}
      stroke={INK}
      strokeWidth={OW}
      strokeLinejoin="round"
    />
    <path d="M -15 -96 Q 0 -82 15 -96" fill={c.skin} stroke={INK} strokeWidth={4} />
    {/* sprout print */}
    <path d="M 14 -26 L 14 -46" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    <path
      d="M 14 -46 Q 0 -60 -4 -46 Q 6 -40 14 -46 Z M 14 -46 Q 28 -62 34 -48 Q 24 -40 14 -46 Z"
      fill="#fff"
      stroke={INK}
      strokeWidth={2.5}
    />
  </g>
);

export const BE_HAT: CharacterDesign = {
  name: "Bé Hạt",
  body: KID_BODY,
  colors: HAT_COLORS,
  sleeve: 18,
  legs: "shorts",
  Head: HatHead,
  Torso: HatTorso,
};
