import React from "react";
import { FONT } from "../../core";
import type { Place } from "../Shot";
import { Shape, Stroke, oval } from "../ink";
import { usePalette } from "../light";
import type { Glow } from "../light";
import { Birds, FLOOR, Flowers, LEAF, LEAF_INK, LEAF_SH, LEFT, RIGHT, RainOnGround, SHADOW, Sky, Tree, WIDE, n1, range, slide } from "./scenery";

const IRON = "#4a5a63", IRON_SH = "#394750", CURB = 1452;

/** A tall window with shutters. */
const Casement: React.FC<{ x: number; y: number; w: number; h: number; shutter: string; shade: string }> = ({ x, y, w, h, shutter, shade }) => {
  const { glass, glassShade } = usePalette();
  const slats = (sx: number) => range(Math.floor((h - 24) / 16)).map((i) => `M${sx + 8} ${y + 18 + i * 16}h${w * 0.36 - 16}`).join("");
  return (
    <>
      <Shape d={`M${x} ${y}h${w}v${h}h-${w}Z`} fill={glass} shade={glassShade} dx={-w * 0.2} dy={-h * 0.14} w={3.5} />
      <Stroke w={4} color={shade} d={`M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.35}h${w}`} />
      {[x - w * 0.4, x + w * 1.04].map((sx) => (
        <React.Fragment key={sx}>
          <Shape d={`M${n1(sx)} ${y - 4}h${n1(w * 0.36)}v${h + 8}h-${n1(w * 0.36)}Z`} fill={shutter} shade={shade} dx={-5} dy={-5} w={3.5} />
          <Stroke w={2.5} color={shade} d={slats(sx)} />
        </React.Fragment>
      ))}
    </>
  );
};

const Balcony: React.FC<{ x: number; y: number; w: number; t: number }> = ({ x, y, w, t }) => (
  <>
    <Flowers x={x + 24} y={y - 40} n={Math.floor((w - 40) / 26)} gap={26} colors={["#e8705f", "#f6b8b0", "#f7d774"]} sway={0.5 * Math.sin(t * 1.5 + x)} />
    <Shape d={`M${x + 8} ${y - 42}h${w - 16}v18h-${w - 16}Z`} fill="#c9744f" shade="#a85a3a" dx={0} dy={-6} w={3.5} />
    <Stroke w={5} color={IRON_SH} d={`M${x} ${y - 64}h${w}` + range(Math.floor(w / 18) + 1).map((i) => `M${x + 4 + i * 18} ${y - 64}v64`).join("")} />
    <Shape d={`M${x - 12} ${y}h${w + 24}v22h-${w + 24}Z`} fill="#efe3cc" shade="#d3c4a6" dx={0} dy={-9} w={4} />
  </>
);

/** Flat front of a narrow house, from its roof line down to the pavement. */
const Front: React.FC<{ x: number; w: number; y: number; fill: string; shade: string }> = ({ x, w, y, fill, shade }) => (
  <>
    <Shape d={`M${x} ${y}h${w}V${FLOOR}h-${w}Z`} fill={fill} shade={shade} dx={-22} dy={0} w={4} />
    <Stroke w={3} color={shade} d={range(9).map((i) => `M${x + 20 + ((i * 97) % (w - 80))} ${y + 60 + ((i * 131) % 460)}h${26 + (i % 3) * 9}`).join("")} />
    <Shape d={`M${x - 10} ${y - 24}h${w + 20}v28h-${w + 20}Z`} fill="#efe3cc" shade="#d3c4a6" dx={0} dy={-10} w={4} />
  </>
);

const Awning: React.FC<{ x: number; y: number; w: number; a: string; aShade: string }> = ({ x, y, w, a, aShade }) => {
  const n = Math.round(w / 48), s = w / n;
  return (
    <>
      <path d={`M${x} ${y + 88}h${w}v34h-${w}Z`} fill={SHADOW} opacity={0.22} />
      {range(n).map((i) => (
        <Shape key={i} d={`M${n1(x + 14 + i * ((w - 28) / n))} ${y}h${n1((w - 28) / n)}L${n1(x + (i + 1) * s)} ${y + 74}q0 26 ${n1(-s / 2)} 26t${n1(-s / 2)} -26Z`} fill={i % 2 ? "#fff1d6" : a} shade={i % 2 ? "#d9ccb2" : aShade} dx={0} dy={-14} w={3.5} />
      ))}
    </>
  );
};

const Houses: React.FC<{ t: number }> = ({ t }) => {
  const { glass, glassShade } = usePalette();
  return (
    <>
      <Front x={-200} w={376} y={330} fill="#f0c987" shade="#d8ac66" />
      <Casement x={-20} y={440} w={100} h={150} shutter="#7fae9c" shade="#5f8d7c" />
      <Balcony x={-70} y={668} w={210} t={t} />
      <Casement x={-20} y={760} w={100} h={130} shutter="#7fae9c" shade="#5f8d7c" />
      <Shape d={`M-60 960h200v${FLOOR - 960}h-200Z`} fill="#9aa9b2" shade="#7f8f99" dx={-12} dy={0} w={4} />
      <Stroke w={3} color="#7f8f99" d={range(12).map((i) => `M-56 ${980 + i * 20}h192`).join("")} />
      <Shape d="M-72 936h224v28h-224Z" fill="#7f8f99" shade="#66757e" dx={0} dy={-9} w={4} />

      <Front x={620} w={400} y={420} fill="#8fc0b8" shade="#71a59c" />
      <Casement x={690} y={510} w={80} h={140} shutter="#fff1d6" shade="#d9c79f" />
      <Casement x={880} y={510} w={80} h={140} shutter="#fff1d6" shade="#d9c79f" />
      <Balcony x={650} y={724} w={340} t={t} />
      <Shape d="M660 800h320v66h-320Z" fill="#4f6d8f" shade="#3d5774" dx={0} dy={-9} w={4} />
      <text x={820} y={846} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill="#fff1d6">TIỆM SÁCH GIÓ</text>
      <Shape d={`M650 972h196v${FLOOR - 1000}h-196Z`} fill="#8a5f45" shade="#6d4934" dx={-8} dy={-8} w={4} />
      <Shape d="M664 986h168v150h-168Z" fill={glass} shade={glassShade} dx={-30} dy={-22} w={3.5} />
      {[["#d8504a", 22, 74], ["#f0c04a", 18, 62], ["#6f9fb5", 24, 80], ["#9676b8", 18, 66], ["#7fb069", 22, 72], ["#e8743b", 18, 60]].map(([c, w, h], i, all) => {
        const x = 676 + all.slice(0, i).reduce((s, b) => s + (b[1] as number) + 3, 0);
        return <Shape key={i} d={`M${x} ${1136 - (h as number)}h${w}v${h}h-${w}Z`} fill={c as string} w={3} />;
      })}
      <Shape d={`M866 972h124v${FLOOR - 974}h-124Z`} fill="#a86c48" shade="#875337" dx={-9} dy={-8} w={4} />
      <Shape d="M884 990h88v116h-88Z" fill={glass} shade={glassShade} dx={-18} dy={-14} w={3.5} />
      <Shape d={oval(962, 1132, 7)} fill="#f0c04a" w={3} />
      <Awning x={636} y={872} w={368} a="#4f6d8f" aShade="#3d5774" />

      <Front x={1020} w={260} y={300} fill="#eaa79b" shade="#cf8a7d" />
      <Casement x={1100} y={420} w={90} h={150} shutter="#8a5f45" shade="#6d4934" />
      <Balcony x={1050} y={650} w={200} t={t} />
      <Shape d={`M1070 860h170v${FLOOR - 862}h-170Z`} fill="#8a5f45" shade="#6d4934" dx={-9} dy={-8} w={4} />

      <Front x={176} w={444} y={262} fill="#fbeccb" shade="#e0cda3" />
      <Shape d="M330 238Q398 170 466 238Z" fill="#efe3cc" shade="#d3c4a6" dx={-10} w={4} /><Shape d={oval(398, 214, 13)} fill="#e8743b" w={3.5} />
      <Casement x={260} y={350} w={90} h={150} shutter="#d9795a" shade="#b85d41" />
      <Casement x={450} y={350} w={90} h={150} shutter="#d9795a" shade="#b85d41" />
      <Balcony x={210} y={588} w={376} t={t} />
      <Casement x={260} y={630} w={90} h={100} shutter="#d9795a" shade="#b85d41" />
      <Casement x={450} y={630} w={90} h={100} shutter="#d9795a" shade="#b85d41" />
      <Shape d="M196 764h404v74h-404Z" fill="#d8504a" shade="#b43c38" dx={0} dy={-10} w={4} />
      <Stroke w={3} color="#ffd9a0" d="M206 774h384v54h-384Z" />
      <text x={398} y={818} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={48} fill="#fff1c9">BÁNH MÌ MÂY</text>
      <Shape d={`M210 940h260v${FLOOR - 942}h-260Z`} fill="#7a4a35" w={4} />
      <Shape d="M218 948h244v130h-244Z" fill={glass} shade={glassShade} dx={-34} dy={-20} w={3.5} />
      <Stroke w={5} d="M218 1016h244" />
      {[[244, 1006], [306, 1006], [368, 1006], [428, 1006], [270, 1070], [340, 1070], [410, 1070]].map(([x, y], i) => (
        <React.Fragment key={i}><Shape d={`M${x - 28} ${y}q-4 -26 28 -28q32 2 28 28Z`} fill="#e7a753" shade="#c98635" dx={-6} dy={-5} w={3.5} /><Stroke w={3} color="#fbe0b0" d={`M${x - 14} ${y - 8}l8 -12M${x} ${y - 8}l8 -12`} /></React.Fragment>
      ))}
      <Shape d={`M196 1078h288v24h-288Z`} fill="#fff1d6" shade="#d9c79f" dx={0} dy={-8} w={4} />
      <Shape d={`M206 1102h268v${FLOOR - 1104}h-268Z`} fill="#d9795a" shade="#b85d41" dx={-10} dy={-8} w={4} />
      <Stroke w={4} color="#fbe0b0" d="M228 1126h224v62h-224Z" />
      <Shape d={`M500 940h96v${FLOOR - 942}h-96Z`} fill="#8a5f45" shade="#6d4934" dx={-8} dy={-8} w={4} />
      <Shape d="M514 956h68v120h-68Z" fill={glass} shade={glassShade} dx={-16} dy={-12} w={3.5} /><Shape d={oval(584, 1112, 6)} fill="#f0c04a" w={3} />
      <Awning x={180} y={844} w={436} a="#d8504a" aShade="#b43c38" />
      <Shape d={`M${LEFT} ${FLOOR - 16}h${WIDE}v18h-${WIDE}Z`} fill="#a8a097" shade="#8f877e" dx={0} dy={-7} w={3.5} />
    </>
  );
};

/** The pole every street has, with far too many wires. */
const Pole: React.FC = () => {
  const { lamps, glass } = usePalette();
  return (
    <>
      <Stroke w={3} color="#4b4753" d={[430, 448, 470, 520, 534].map((y, i) => `M${LEFT} ${y - 60 + i * 9}Q300 ${y + 70} 636 ${y}Q960 ${y + 60} ${RIGHT} ${y - 40 + i * 7}`).join("") + "M636 548q-46 20 -30 50t44 4t-14 -54M636 470q40 24 24 50t-38 0"} />
      <path d={oval(642, 1254, 60, 10)} fill={SHADOW} opacity={0.25} />
      <Shape d="M624 380L620 1250H654L650 380Z" fill="#b5aca0" shade="#968d81" dx={-9} dy={0} w={4} />
      <Shape d="M568 424h138v13h-138ZM576 512h122v13h-122Z" fill="#8a6e5b" w={3.5} />
      <Shape d="M596 596h30v64h-30Z" fill="#c3c8d6" shade="#a0a6b8" dx={-6} dy={-5} w={3.5} />
      <Stroke w={8} color={IRON_SH} d="M640 640Q700 600 748 626" />
      <Shape d="M734 616h64l12 26h-88Z" fill={IRON} shade={IRON_SH} dx={-8} w={4} />
      <Shape d="M736 642h60q-4 22 -30 22t-30 -22Z" fill={lamps ? "#fff0b8" : glass} shade={lamps ? "#ffd873" : "#b4d3da"} dx={-7} w={3.5} />
      <Shape d="M614 1010h46v64h-46Z" fill="#fff8ea" shade="#ded5c2" dx={-5} dy={-5} w={3.5} /><Stroke w={3} color="#6f9fb5" d="M622 1026h30M622 1040h30M622 1054h18" />
    </>
  );
};

const Scooter: React.FC = () => (
  <g transform="translate(888 1262)">
    <path d={oval(0, 6, 146, 13)} fill={SHADOW} opacity={0.28} />
    <Stroke w={9} color={IRON_SH} d="M-8 -34L-30 4" />
    {[-92, 94].map((x) => (
      <React.Fragment key={x}>
        <Shape d={oval(x, -34, 38)} fill="#4a4652" shade="#36333d" dx={-7} w={4} /><Shape d={oval(x, -34, 19)} fill="#c3c8d6" shade="#9aa0b4" dx={-5} w={3.5} />
      </React.Fragment>
    ))}
    <Shape d="M-134 -62Q-138 -126 -86 -130H10Q24 -130 18 -108L-4 -52Q-30 -40 -50 -46Q-60 -78 -94 -78Q-116 -78 -134 -62Z" fill="#f4efe4" shade="#d5ccb9" dx={-9} dy={-9} w={4} />
    <Shape d="M-134 -128Q-132 -154 -104 -154H-6Q18 -152 14 -128Z" fill="#7a4a35" shade="#5d3626" dx={-6} dy={-7} w={4} />
    <Shape d="M-6 -58H52L48 -34H-12Z" fill="#c9524a" shade="#a84039" dx={0} dy={-7} w={4} />
    <Shape d="M58 -186Q80 -194 88 -170L106 -92Q124 -88 132 -62Q112 -80 92 -78Q72 -76 60 -56L46 -54Q44 -90 62 -110Z" fill="#c9524a" shade="#a84039" dx={-8} dy={-7} w={4} />
    <Stroke w={9} d="M70 -186L58 -214L34 -216" /><Stroke w={5} color="#8b90a4" d="M70 -186L58 -214" />
    <Shape d={oval(88, -178, 14, 16)} fill="#fff0b8" shade="#f0cf6a" dx={-4} w={3.5} />
    <Stroke w={5} color={IRON_SH} d="M54 -216l-14 -30" /><Shape d={oval(38, -254, 14, 10)} fill="#c3c8d6" w={3.5} />
    <Shape d="M-146 -110h20v14h-20Z" fill="#d8504a" w={3.5} />
  </g>
);

const Pavement: React.FC<{ t: number }> = ({ t }) => (
  <>
    <path d={`M${LEFT} ${FLOOR}h${WIDE}V${CURB}h-${WIDE}Z`} fill="#dccbb4" />
    {range(4).map((r) => range(20).map((c) => {
      const y = [FLOOR, 1262, 1318, 1384, CURB], x = (i: number, v: number) => n1(540 + (i * 96 * (v - 860)) / (FLOOR - 860));
      return (c * 5 + r * 7) % 6 > 1 ? null : <path key={`${r}-${c}`} fill={(c + r) % 2 ? "#cdb99f" : "#e8dac5"} d={`M${x(c - 10, y[r])} ${y[r]}L${x(c - 9, y[r])} ${y[r]}L${x(c - 9, y[r + 1])} ${y[r + 1]}L${x(c - 10, y[r + 1])} ${y[r + 1]}Z`} />;
    }))}
    <Stroke w={3} color="#bba68b" d={[1262, 1318, 1384].map((y) => `M${LEFT} ${y}h${WIDE}`).join("") + range(21).map((c) => `M${n1(540 + (c - 10) * 96)} ${FLOOR}L${n1(540 + ((c - 10) * 96 * (CURB - 860)) / (FLOOR - 860))} ${CURB}`).join("")} />
    <path d={`M${LEFT} ${FLOOR}h${WIDE}v30h-${WIDE}Z`} fill={SHADOW} opacity={0.14} />
    <Shape d={`M${LEFT - 9} ${CURB}h${WIDE + 18}v40h-${WIDE + 18}Z`} fill="#f1e7d6" shade="#cbbda4" dx={0} dy={-22} w={4} />
    <Stroke w={3} color="#a99b87" d={range(10).map((i) => `M${LEFT + 40 + i * 156} ${CURB}v40`).join("")} />
    {/* Road */}
    <path d={`M${LEFT} ${CURB + 40}h${WIDE}V1920h-${WIDE}Z`} fill="#8d8d99" />
    <path d={`M${LEFT} ${CURB + 40}h${WIDE}v22h-${WIDE}Z`} fill={SHADOW} opacity={0.25} />
    {range(70).map((i) => <ellipse key={i} cx={LEFT + ((i * 197) % WIDE)} cy={1530 + ((i * 83) % 380)} rx={5 + (i % 4) * 2} ry={3} fill={i % 2 ? "#7f7f8c" : "#9b9ba7"} />)}
    {range(7).map((i) => <path key={i} d={`M${n1(540 + (i - 3) * 196 - 58)} 1560h116L${n1(540 + (i - 3) * 262 + 84)} 1790h-168Z`} fill="#f4efe4" opacity={0.92} />)}
    <Shape d={oval(150, 1850, 74, 22)} fill="#6d6d7a" shade="#5a5a66" dx={0} dy={-6} w={4} /><Stroke w={3.5} color="#8d8d99" d="M96 1848h108M110 1838h80M110 1859h80" />
    <Stroke w={9} color="#f0c04a" d={`M${LEFT} 1886h${WIDE}`} />
    <RainOnGround t={t} y={1250} h={600} puddles={[[190, 1372, 110], [720, 1540, 170], [360, 1836, 200]]} />
  </>
);

export const Street: Place = ({ cam, t }) => {
  const p = usePalette();
  return (
    <>
      <Sky cam={cam} t={t} />
      {!p.rain && <Birds t={t} />}
      <g transform={slide(cam, 0.3)}>
        {[[-190, 420, 150], [-20, 300, 130], [130, 470, 120], [560, 340, 120], [690, 250, 130], [860, 400, 140], [980, 180, 120], [1110, 350, 160]].map(([x, y, w], i) => (
          <g key={x}>
            <path d={`M${x} ${y}h${w}V1200h-${w}Z`} fill={i % 2 ? p.hill : p.hillNear} />
            {range(18).filter((k) => (k * 7 + i) % 5 < 3).map((k) => <path key={k} d={`M${x + 20 + (k % 3) * 36} ${y + 30 + Math.floor(k / 3) * 48}h18v24h-18Z`} fill={p.glass} opacity={0.7} />)}
          </g>
        ))}
      </g>
      <g transform={slide(cam, 0.85)}><Houses t={t} /></g>
      <Pavement t={t} />
      <Pole />
      <Scooter />
      <path d={oval(40, 1262, 96, 14)} fill={SHADOW} opacity={0.22} />
      <Tree x={24} y={690} r={150} foot={1258} sway={0.8 * Math.sin(t * 1.1)} />
      <Shape d="M-42 1244h132l10 26h-152Z" fill="#c9744f" shade="#a85a3a" dx={0} dy={-9} w={4} />
      {[-24, 14, 56].map((x) => <Shape key={x} d={`M${x} 1246q-4 -26 -14 -34q18 4 22 24q0 -26 10 -40q8 18 4 40q8 -18 20 -24q-6 14 -8 34Z`} fill={LEAF} shade={LEAF_SH} ink={LEAF_INK} w={3} dx={-5} dy={-4} />)}
    </>
  );
};

/** The street lamp and the bookshop. No glow at the bakery: people stand in front of it and would shine. */
export const STREET_GLOWS: Glow[] = [{ x: 766, y: 652, r: 300 }, { x: 750, y: 1060, r: 190 }];
