import React, { useId } from "react";
import { FONT } from "../../core";
import { layerShift } from "../camera";
import type { Cam } from "../camera";
import { Shape, Stroke, oval } from "../ink";
import { usePalette } from "../light";
import type { Glow } from "../light";

// Ga Mây. Everything is drawn 200 px past both sides so a sliding layer never shows its end.
const LEFT = -200, WIDE = 1480;
const FLOOR = 1215; // top of the platform; actors stand at 1300
const LEAF = "#7fb069", LEAF_SH = "#669654", LEAF_INK = "#4c7340";

const n1 = (v: number) => v.toFixed(1);
const crown = (x: number, y: number, r: number) =>
  Array.from({ length: 12 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2, q = r * (1 + 0.05 * Math.sin((i % 11) * 2.7));
    const p = `${n1(x + Math.cos(a) * q)} ${n1(y + Math.sin(a) * q * 1.05)}`;
    return i ? `A${n1(r * 0.3)} ${n1(r * 0.3)} 0 0 1 ${p}` : `M${p}`;
  }).join("") + "Z";

const Tree: React.FC<{ x: number; y: number; r: number; sway: number }> = ({ x, y, r, sway }) => (
  <>
    <Shape d={`M${x - 18} ${y + r * 0.8}L${x - 26} ${FLOOR}h52L${x + 18} ${y + r * 0.8}Z`} fill="#8a6248" shade="#6f4c37" ink="#5a4031" w={4} />
    <g transform={`rotate(${sway} ${x} ${y + r})`}>
      <Shape d={crown(x, y, r)} fill={LEAF} shade={LEAF_SH} ink={LEAF_INK} w={4} dx={-r * 0.17} dy={-r * 0.12} />
      {[[-0.4, -0.3], [0.1, -0.5], [-0.1, 0.1], [-0.5, 0.25], [0.3, -0.1]].map(([a, b]) => (
        <Stroke key={a} d={`M${x + a * r} ${y + b * r}q14 -14 28 0`} w={4} color={LEAF_SH} />
      ))}
    </g>
  </>
);

const Cloud: React.FC<{ x: number; y: number; k: number; fill: string }> = ({ x, y, k, fill }) => (
  <path transform={`translate(${x} ${y}) scale(${k})`} d="M0 0Q-10 -36 34 -40Q52 -84 104 -66Q150 -92 176 -44Q226 -46 222 0Z" fill={fill} />
);

const Train: React.FC = () => {
  const { glass, glassShade } = usePalette();
  return (
    <>
      <Shape d="M560 885Q560 853 600 853H1330V1145H560Z" fill="#c9524a" shade="#a84039" dx={0} dy={-34} />
      <Shape d="M548 829H1330V863H548Z" fill="#54596e" />
      <path d="M562 1011H1330V1039H562Z" fill="#f3dfb4" />
      {[600, 752, 904, 1056, 1208].map((x) => (
        <Shape key={x} d={`M${x} 893h112v90h-112Z`} fill={glass} shade={glassShade} dx={-20} dy={-14} w={4} />
      ))}
      {[650, 790, 980, 1120].map((x) => (
        <React.Fragment key={x}>
          <Shape d={oval(x, 1157, 44)} fill="#4a4d5c" shade="#383a47" dx={-9} />
          <Shape d={oval(x, 1157, 14)} fill="#9a9fb2" w={4} />
        </React.Fragment>
      ))}
    </>
  );
};

const House: React.FC = () => {
  const { glass, glassShade } = usePalette();
  return (
    <>
      <Shape d={`M${LEFT} 560H520V${FLOOR}H${LEFT}Z`} fill="#f1e3c6" shade="#dcc9a5" dx={-26} dy={0} />
      <path d={`M${LEFT} 1045H517V${FLOOR - 3}H${LEFT}Z`} fill="#b98b63" />
      {[-130, -50, 30, 110, 190, 270, 350, 430].map((x) => <Stroke key={x} d={`M${x} 1045V${FLOOR - 3}`} w={3.5} color="#94694a" />)}
      <Stroke d={`M${LEFT} 1045H518`} />
      <Shape d={`M${LEFT - 90} 572L${LEFT} 316H480L590 572Z`} fill="#5e7f86" shade="#4a676e" dx={-14} dy={-20} />
      {[-110, -10, 90, 190, 290, 390, 480].map((x) => <Stroke key={x} d={`M${x} 328L${x + (x - 200) * 0.3} 564`} w={3.5} color="#46626a" />)}
      <Shape d={`M${LEFT - 90} 568H594V598H${LEFT - 90}Z`} fill="#7a5a45" />
      <Shape d="M150 356h260v76h-260Z" fill="#3f6fa8" shade="#325a8b" dx={0} dy={-9} />
      <text x={280} y={412} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} fill="#fff8ea">GA MÂY</text>
      <Shape d="M0 785h170v190h-170Z" fill={glass} shade={glassShade} dx={-34} dy={-24} />
      <Stroke d="M85 785V975M0 880H170" />
      <Shape d="M-12 975h194v22h-194Z" fill="#a97a55" />
      <Shape d={`M340 785h140v${FLOOR - 787}h-140Z`} fill="#9a6a48" shade="#80553a" dx={-16} dy={0} />
      <Shape d="M362 811h96v120h-96Z" fill={glass} shade={glassShade} dx={-20} dy={-14} />
      <Shape d={oval(456, 1021, 8)} fill="#f0c04a" w={3.5} />
    </>
  );
};

const Platform: React.FC = () => (
  <>
    <path d={`M${LEFT} ${FLOOR}h${WIDE}V1920h-${WIDE}Z`} fill="#d9cdbb" />
    <path d={`M${LEFT} ${FLOOR}h${WIDE}v32h-${WIDE}Z`} fill="#efe5d4" />
    <Stroke w={4} color="#8d8071" d={`M${LEFT} ${FLOOR}h${WIDE}M${LEFT} ${FLOOR + 33}h${WIDE}`} />
    <path d={`M${LEFT} ${FLOOR + 48}h${WIDE}v26h-${WIDE}Z`} fill="#f0c04a" />
    {Array.from({ length: 95 }, (_, i) => (
      <ellipse key={i} cx={LEFT + ((i * 197) % WIDE)} cy={FLOOR + 100 + ((i * 83) % 590)} rx={3 + (i % 4)} ry={2.4} fill="#bcae99" />
    ))}
    <Stroke w={3} color="#c3b5a0"
      d={`M${LEFT} 1470h${WIDE}M250 1290L160 1470M700 1290L745 1470M430 1470L360 1920M900 1470L1020 1920M${LEFT} 1690h${WIDE}`} />
  </>
);

export const Station: React.FC<{ cam: Cam; t: number }> = ({ cam, t }) => {
  const p = usePalette();
  const sky = `tv-sky${useId().replace(/:/g, "")}`;
  const at = (depth: number, drift = 0) => `translate(${n1(layerShift(depth, cam) + drift)} 0)`;
  return (
    <>
      <defs>
        <linearGradient id={sky} x2="0" y2="0.62"><stop stopColor={p.sky[0]} /><stop offset="1" stopColor={p.sky[1]} /></linearGradient>
      </defs>
      <rect x={LEFT} width={WIDE} height={1920} fill={`url(#${sky})`} />
      {p.sun && <circle cx={800 + layerShift(0, cam)} cy={560} r={120} fill={p.sun} />}
      <g transform={at(0.15, t * 5)}>
        <Cloud x={90} y={250} k={1.5} fill={p.cloud} /><Cloud x={620} y={150} k={1.2} fill={p.cloud} />
        <Cloud x={720} y={400} k={1.7} fill={p.cloudFar} /><Cloud x={-160} y={470} k={1.6} fill={p.cloudFar} />
      </g>
      <g transform={at(0.3)}>
        <path d={`M${LEFT} 860Q0 700 180 640Q320 610 400 735Q640 585 860 715Q1100 610 1280 720V1300H${LEFT}Z`} fill={p.hill} />
        <path d={`M${LEFT} 900Q260 775 560 855Q820 775 1280 855V1300H${LEFT}Z`} fill={p.hillNear} />
      </g>
      <g transform={at(0.5)}>
        <Tree x={650} y={720} r={150} sway={0.8 * Math.sin(t * 1.1)} />
        <Tree x={970} y={690} r={170} sway={0.8 * Math.sin(t * 1.1 + 1)} />
      </g>
      <g transform={at(0.8)}>
        <Train />
        <path d={`M${LEFT} 1197h${WIDE}v30h-${WIDE}Z`} fill="#9b8f86" />
        <Stroke w={9} color="#6d6f7d" d={`M${LEFT} 1193h${WIDE}`} />
      </g>
      <House />
      <Platform />
    </>
  );
};

/** The lit windows and door, for night glow. */
export const STATION_GLOWS: Glow[] = [{ x: 85, y: 880, r: 230 }, { x: 410, y: 871, r: 170 }];
