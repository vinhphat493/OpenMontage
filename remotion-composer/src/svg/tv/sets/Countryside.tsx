import React from "react";
import type { Place } from "../Shot";
import { Shape, Stroke, oval } from "../ink";
import { usePalette } from "../light";
import type { Glow } from "../light";
import { Birds, Bush, FLOOR, LEAF, LEAF_INK, LEAF_SH, LEFT, RIGHT, RainOnGround, SHADOW, Sky, WIDE, n1, range, slide } from "./scenery";

const STRAW = "#e8c069", STRAW_SH = "#c99c45", BANK = 1530;

/** Strips of paddy, each with its own green and rows of rice. */
const Fields: React.FC<{ t: number }> = ({ t }) => {
  const strips: [number, number, string, string][] = [[846, 60, "#c9d47a", "#aab85c"], [896, 74, "#9cc66e", "#7fab54"], [958, 92, "#d9cf72", "#bbae52"], [1036, 190, "#8fbf62", "#72a34a"]];
  return (
    <>
      {strips.map(([y, h, fill, line], r) => (
        <React.Fragment key={y}>
          <path d={`M${LEFT} ${y + 10}Q180 ${y - 14} 540 ${y + 4}T${RIGHT} ${y}V${y + h + 30}H${LEFT}Z`} fill={fill} />
          <Stroke w={3 + r * 0.6} color={line} d={range(Math.round(46 - r * 7)).flatMap((i) => range(r > 1 ? 3 : 2).map((k) => {
            const gap = WIDE / (46 - r * 7), x = LEFT + i * gap + (k % 2) * gap * 0.5, by = y + 26 + k * (20 + r * 9), s = 9 + r * 4, w = 1.5 * Math.sin(t * 1.6 + i * 0.5 + r);
            return `M${n1(x)} ${n1(by)}q-2 ${-s * 0.6} ${n1(-s * 0.5 + w)} ${-s}M${n1(x)} ${n1(by)}q2 ${-s * 0.6} ${n1(s * 0.5 + w)} ${-s}`;
          })).join("")} />
          <Stroke w={4 + r} color="#b08d5a" d={`M${LEFT} ${y + 10}Q180 ${y - 14} 540 ${y + 4}T${RIGHT} ${y}`} />
        </React.Fragment>
      ))}
    </>
  );
};

const Palm: React.FC<{ x: number; y: number; foot: number; lean: number; k: number; t: number }> = ({ x, y, foot, lean, k, t }) => {
  const trunk = (w: number) => `M${x - lean - w} ${foot}Q${x - lean * 0.2 - w} ${(y + foot) / 2} ${x - w * 0.6} ${y}h${w * 1.2}Q${x - lean * 0.2 + w} ${(y + foot) / 2} ${x - lean + w * 1.2} ${foot}Z`;
  return (
    <>
      <Shape d={trunk(15 * k)} fill="#a98660" shade="#8a6a48" ink="#5a4031" dx={-6} dy={0} w={3.5} />
      <Stroke w={3} color="#8a6a48" d={range(9).map((i) => { const u = (i + 1) / 10; return `M${n1(x - lean * u * u - 11 * k)} ${n1(y + (foot - y) * u)}q${11 * k} 7 ${22 * k} 0`; }).join("")} />
      {[-172, -146, -112, -68, -34, -8, 20, 160].map((a, i) => (
        <g key={a} transform={`translate(${x} ${y}) rotate(${n1(a + 1.6 * Math.sin(t * 1.2 + i))}) scale(${k} ${Math.abs(a) > 90 ? -k : k})`}>
          <Shape d="M0 -6Q70 -46 150 -14Q176 0 190 30Q168 22 156 24L150 40L132 20L122 38L104 14L90 32L76 8L60 24L46 4L30 14Q14 8 0 6Z" fill={i % 2 ? LEAF : "#6da05c"} shade={LEAF_SH} ink={LEAF_INK} w={3.5} dx={0} dy={-7} />
          <Stroke w={3} color={LEAF_INK} d="M4 0Q80 -28 172 14" />
        </g>
      ))}
      <Shape d={oval(x - 13 * k, y + 14 * k, 14 * k) + oval(x + 14 * k, y + 16 * k, 14 * k) + oval(x, y + 26 * k, 14 * k)} fill="#9c7440" shade="#7d5a2e" dx={-4} dy={-4} w={3.5} />
    </>
  );
};

const Cottage: React.FC<{ t: number }> = ({ t }) => {
  const { glass, glassShade } = usePalette();
  return (
    <>
      {range(4).map((i) => {
        const u = (t * 0.2 + i / 4) % 1;
        return <circle key={i} cx={n1(330 + 40 * u + 7 * Math.sin(u * 7))} cy={n1(640 - 150 * u)} r={n1(12 + 24 * u)} fill="#ffffff" opacity={n1(0.55 * (1 - u))} />;
      })}
      <Shape d="M306 640h46v90h-46Z" fill="#b5664f" shade="#94503d" dx={-10} dy={0} w={4} />
      <Shape d="M-30 850H420V1066H-30Z" fill="#f6e3bb" shade="#dcc592" dx={-20} dy={0} w={4} />
      <path d="M-28 866H418V904H-28Z" fill={SHADOW} opacity={0.18} />
      <Shape d="M-30 1020H420V1068H-30Z" fill="#c98f6a" shade="#a97049" dx={0} dy={-10} w={4} />
      {[24, 306].map((x) => (
        <React.Fragment key={x}>
          <Shape d={`M${x} 910h84v80h-84Z`} fill={glass} shade={glassShade} dx={-16} dy={-12} w={4} />
          <Stroke w={5} color="#8a5f45" d={`M${x + 28} 910v80M${x + 56} 910v80`} />
        </React.Fragment>
      ))}
      <Shape d="M150 900h112v168h-112Z" fill="#8a5f45" shade="#6d4934" dx={-8} dy={-8} w={4} />
      <Stroke w={4} color="#6d4934" d="M206 904v160M160 980h36M216 980h36" />
      <Shape d="M136 1066h140v18h-140Z" fill="#c9bfae" shade="#a99e8b" dx={0} dy={-7} w={4} />
      <Shape d="M-84 862L-6 690H398L474 862Z" fill="#cf6f4c" shade="#ab5538" dx={-10} dy={-16} w={4} />
      {[728, 766, 804, 842].map((y, r) => <Stroke key={y} w={3} color="#ab5538" d={range(Math.floor((430 + r * 34) / 34)).map((i) => `M${-10 - r * 17 + i * 34} ${y}q17 16 34 0`).join("")} />)}
      <Shape d="M-18 674H410V696H-18Z" fill="#e08a64" shade="#ab5538" dx={0} dy={-8} w={4} />
      {/* Water jar and a washing line */}
      <Shape d="M350 1086Q326 1040 356 1010H416Q446 1040 422 1086Z" fill="#a8683f" shade="#86502e" dx={-10} dy={-4} w={4} /><Shape d="M348 998h76v16h-76Z" fill="#c08457" w={4} />
    </>
  );
};

const Bamboo: React.FC<{ t: number }> = ({ t }) => (
  <>
    {[[930, 470, -14], [968, 400, -6], [1010, 440, 4], [1050, 380, 12], [1092, 460, 20]].map(([x, top, a], i) => (
      <g key={x} transform={`rotate(${n1(a * 0.6 + 0.9 * Math.sin(t * 1.1 + i))} ${x} 1120)`}>
        <Shape d={`M${x - 9} ${top}h18V1130h-18Z`} fill={i % 2 ? "#9dbb5e" : "#86aa4f"} shade="#6d8f3d" ink={LEAF_INK} dx={-5} dy={0} w={3.5} />
        <Stroke w={3.5} color={LEAF_INK} d={range(8).map((k) => `M${x - 10} ${top + 60 + k * 74}h20`).join("")} />
        {range(7).map((k) => {
          const s = k % 2 ? 1 : -1, y = top + 10 + k * 46;
          return <Shape key={k} d={`M${x} ${y}q${s * 34} -26 ${s * 84} 4q${-s * 44} 14 ${-s * 84} -4ZM${x} ${y}q${s * 20} 4 ${s * 54} 40q${-s * 40} -8 ${-s * 54} -40Z`} fill={k % 3 ? LEAF : "#8dbb72"} shade={LEAF_SH} ink={LEAF_INK} dx={0} dy={-5} w={3} />;
        })}
      </g>
    ))}
  </>
);

const Haystack: React.FC = () => (
  <>
    <path d={oval(560, 1150, 130, 14)} fill={SHADOW} opacity={0.22} />
    <Stroke w={11} d="M560 880V960" /><Stroke w={6} color="#a97a55" d="M560 880V960" />
    <Shape d="M452 1148Q436 1010 508 950Q560 906 612 950Q684 1010 668 1148Q560 1172 452 1148Z" fill={STRAW} shade={STRAW_SH} dx={-20} dy={-7} w={4} />
    <Stroke w={3.5} color={STRAW_SH} d="M520 968q-30 60 -34 150M548 950q-14 80 -14 190M578 952q14 80 12 186M606 972q28 60 30 146M480 1050l-16 44M654 1060l8 50M500 1010l-8 40" />
  </>
);

const Buffalo: React.FC<{ t: number }> = ({ t }) => {
  const nod = 2.5 * Math.sin(t * 0.9), HIDE = "#6f6a78", HIDE_SH = "#57525f";
  return (
    <g transform="translate(796 1176)">
      <path d={oval(0, 4, 150, 13)} fill={SHADOW} opacity={0.25} />
      <path d={`M116 -120Q148 -96 ${n1(138 + 10 * Math.sin(t * 2.2))} -44`} fill="none" stroke="#2b2320" strokeWidth={12} strokeLinecap="round" /><path d={`M116 -120Q148 -96 ${n1(138 + 10 * Math.sin(t * 2.2))} -44`} fill="none" stroke={HIDE} strokeWidth={6} strokeLinecap="round" />
      <Shape d="M-50 -60h30v60h-30ZM66 -60h30v60h-30Z" fill={HIDE_SH} w={4} />
      <Shape d="M-92 -110Q-96 -166 -30 -166Q60 -178 108 -146Q134 -116 116 -62Q20 -34 -76 -54Q-94 -76 -92 -110Z" fill={HIDE} shade={HIDE_SH} dx={-9} dy={-13} w={4} />
      <Shape d="M-80 -64h32v64h-32ZM92 -70h26v70h-26Z" fill={HIDE} shade={HIDE_SH} dx={-7} dy={0} w={4} />
      <g transform={`rotate(${n1(nod)} -86 -120)`}>
        <Shape d="M-98 -156Q-60 -214 -14 -196Q-46 -184 -72 -140Z" fill="#d9cdb8" shade="#b8ab94" dx={-5} dy={-5} w={4} />
        <Shape d="M-60 -150Q-76 -176 -108 -170Q-140 -160 -150 -120L-164 -84Q-160 -62 -132 -64L-92 -84Q-62 -104 -60 -150Z" fill={HIDE} shade={HIDE_SH} dx={-8} dy={-8} w={4} />
        <Shape d="M-164 -86Q-168 -62 -134 -62L-122 -72Q-134 -92 -164 -86Z" fill="#9a93a3" w={3.5} />
        <Shape d="M-112 -160Q-160 -196 -196 -166Q-160 -172 -128 -142Z" fill="#efe5d2" shade="#c9bca4" dx={-4} dy={-5} w={4} />
        <Shape d="M-72 -138q26 -10 36 10q-20 14 -40 4Z" fill={HIDE_SH} w={3.5} />
        <circle cx={-118} cy={-124} r={6} fill="#2b2320" /><Stroke w={3.5} d="M-154 -76v4M-146 -76v4" />
      </g>
      {/* An egret keeps it company */}
      <Stroke w={4} color="#d98a3a" d="M34 -168v-14M44 -168v-14" />
      <Shape d="M14 -196Q30 -216 62 -196L84 -186Q56 -176 34 -180Q16 -180 14 -196ZM18 -200Q4 -224 16 -240Q28 -246 28 -234Q20 -222 34 -204Z" fill="#fffaf0" shade="#d9d0c0" dx={-4} dy={-4} w={3.5} />
      <Stroke w={4} color="#e8a23b" d="M14 -238l-18 4" />
    </g>
  );
};

/** The dirt road people walk on, then the lotus pond nearest to us. */
const Road: React.FC<{ t: number }> = ({ t }) => (
  <>
    <path d={`M${LEFT} ${FLOOR - 4}Q200 ${FLOOR - 16} 540 ${FLOOR}T${RIGHT} ${FLOOR - 6}V${BANK + 40}H${LEFT}Z`} fill="#dcb27c" />
    <Stroke w={4} color="#a97f4d" d={`M${LEFT} ${FLOOR - 4}Q200 ${FLOOR - 16} 540 ${FLOOR}T${RIGHT} ${FLOOR - 6}`} />
    <path d={`M${LEFT} 1372Q300 1350 640 1372T${RIGHT} 1360V1392Q900 1404 540 1394T${LEFT} 1402ZM${LEFT} 1262Q300 1250 640 1262T${RIGHT} 1254V1272Q900 1280 540 1274T${LEFT} 1280Z`} fill="#c79a62" opacity={0.7} />
    {range(44).map((i) => <ellipse key={i} cx={LEFT + ((i * 197) % WIDE)} cy={1240 + ((i * 83) % 260)} rx={4 + (i % 4) * 2} ry={3 + (i % 3)} fill={i % 2 ? "#c1935b" : "#ecc997"} />)}
    {range(22).map((i) => {
      const x = LEFT + 20 + i * 70, y = FLOOR + 6 - (i % 3) * 3;
      return <Shape key={i} d={`M${x} ${y}q-6 -26 -18 -34q22 4 26 26q0 -28 12 -44q8 22 4 44q8 -20 24 -26q-8 14 -10 34Z`} fill={i % 2 ? LEAF : "#8dbb72"} shade={LEAF_SH} ink={LEAF_INK} dx={-5} dy={-4} w={3} />;
    })}
    <RainOnGround t={t} y={1246} h={250} puddles={[[230, 1400, 120], [700, 1436, 150]]} />
    <Shape d={`M${LEFT - 9} ${BANK - 34}Q200 ${BANK - 62} 540 ${BANK - 34}T${RIGHT + 9} ${BANK - 40}V1940H${LEFT - 9}Z`} fill={LEAF} ink={LEAF_INK} w={4} />
    <path d={`M${LEFT} ${BANK - 8}Q200 ${BANK - 36} 540 ${BANK - 8}T${RIGHT} ${BANK - 14}V1920H${LEFT}Z`} fill={LEAF_SH} />
    <Shape d={`M${LEFT - 9} ${BANK + 12}Q200 ${BANK - 16} 540 ${BANK + 12}T${RIGHT + 9} ${BANK + 6}V1940H${LEFT - 9}Z`} fill="#7fb7bf" ink="#4f8790" w={4} />
    <Stroke w={4} color="#a9d6da" d={range(12).map((i) => `M${LEFT + ((i * 311) % WIDE)} ${1600 + ((i * 71) % 290)}q24 -8 48 0t48 0`).join("")} />
    {[[90, 1650, 92], [330, 1770, 118], [610, 1640, 86], [860, 1760, 124], [1040, 1630, 84], [540, 1880, 130]].map(([x, y, r], i) => (
      <g key={x} transform={`translate(0 ${n1(3 * Math.sin(t * 1.3 + i))})`}>
        <path d={oval(x + 6, y + r * 0.12, r, r * 0.36)} fill="#4f8790" opacity={0.5} />
        <Shape d={`M${x} ${y}L${n1(x + r * 0.5)} ${n1(y - r * 0.32)}A${r} ${n1(r * 0.38)} 0 1 1 ${n1(x + r * 0.14)} ${n1(y - r * 0.37)}Z`} fill={i % 2 ? "#6da05c" : LEAF} shade={LEAF_SH} ink={LEAF_INK} dx={0} dy={-r * 0.07} w={4} />
        <Stroke w={3} color={LEAF_INK} d={[150, 190, 230, 100, 50, 10].map((a) => `M${x} ${y}l${n1(r * 0.72 * Math.cos((a * Math.PI) / 180))} ${n1(r * 0.27 * Math.sin((a * Math.PI) / 180))}`).join("")} />
      </g>
    ))}
    {[[214, 1640, 1], [738, 1700, 1.2], [968, 1660, 0.8]].map(([x, y, k], i) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${n1(2 * Math.sin(t * 1.2 + i))}) scale(${k})`}>
        <Stroke w={11} color={LEAF_INK} d="M0 0Q6 40 0 84" /><Stroke w={5} color={LEAF} d="M0 0Q6 40 0 84" />
        <Shape d="M-6 4Q-70 -6 -66 -52Q-30 -44 -8 -8ZM6 4Q70 -6 66 -52Q30 -44 8 -8Z" fill="#f3a9b8" shade="#dd8799" dx={-6} dy={-5} w={3.5} />
        <Shape d="M0 8Q-52 -24 -34 -80Q-6 -56 0 -8ZM0 8Q52 -24 34 -80Q6 -56 0 -8Z" fill="#f9c3cd" shade="#e59aab" dx={-6} dy={-5} w={3.5} />
        <Shape d="M0 10Q-28 -40 0 -92Q28 -40 0 10Z" fill="#fde0e4" shade="#f0b4c0" dx={-6} dy={0} w={3.5} />
      </g>
    ))}
    <RainOnGround t={t + 7} y={1580} h={320} puddles={[]} />
  </>
);

export const Countryside: Place = ({ cam, t }) => {
  const p = usePalette();
  return (
    <>
      <Sky cam={cam} t={t} />
      {!p.rain && <Birds t={t} />}
      <g transform={slide(cam, 0.2)}>
        <path d={`M${LEFT} 860L-40 640L60 700L230 520L380 680L470 610L640 790L760 600L900 700L1030 540L1180 690L${RIGHT} 620V900H${LEFT}Z`} fill={p.hill} opacity={0.75} />
      </g>
      <g transform={slide(cam, 0.35)}>
        <path d={`M${LEFT} 850Q40 720 260 790Q440 700 640 800Q860 700 1000 780Q1140 730 ${RIGHT} 800V960H${LEFT}Z`} fill={p.hillNear} />
      </g>
      <g transform={slide(cam, 0.6)}>
        <Fields t={t} />
        <Palm x={470} y={560} foot={1040} lean={50} k={0.86} t={t} />
        <Bush x={690} y={870} r={42} /><Bush x={750} y={880} r={32} />
      </g>
      <g transform={slide(cam, 0.8)}>
        <Palm x={90} y={470} foot={960} lean={-46} k={1.05} t={t + 2} />
        <Bamboo t={t} />
        <Cottage t={t} />
        <Haystack />
        <Buffalo t={t} />
      </g>
      <Road t={t} />
    </>
  );
};

/** The cottage windows. */
export const COUNTRY_GLOWS: Glow[] = [{ x: 66, y: 950, r: 150 }, { x: 348, y: 950, r: 150 }];
