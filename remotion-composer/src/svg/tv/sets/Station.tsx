import React from "react";
import { FONT } from "../../core";
import type { Cam } from "../camera";
import { Shape, Stroke, oval } from "../ink";
import { usePalette } from "../light";
import type { Glow } from "../light";
import { Birds, Bush, FLOOR, Flowers, LEAF, LEAF_INK, LEAF_SH, LEFT, RainOnGround, RIGHT, SHADOW, Sky, Tree, WIDE, n1, range, slide } from "./scenery";

// Ga Mây.
// Set lines are thinner than the 5 px of the characters, so the characters stay in front.
const EDGE = 1548; // near edge, with a second track below it
const WOOD = "#a97a55", WOOD_SH = "#8c6142", IRON = "#4a5a63", IRON_SH = "#394750";

const Village: React.FC = () => {
  const { hillNear, hill, village, glass } = usePalette();
  return (
    <>
      {[[560, 770, 1], [628, 786, 0.8], [1085, 770, 1.1], [1160, 790, 0.8]].map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M0 0h58v44h-58Z" fill={village[0]} /><path d="M-8 2L12 -26H48L66 2Z" fill={village[1]} />
          <path d="M10 14h12v14h-12ZM34 14h12v14h-12Z" fill={glass} />
        </g>
      ))}
      <path d={`M${LEFT} 900Q260 775 560 830Q820 775 ${RIGHT} 845V1300H${LEFT}Z`} fill={hillNear} />
      {range(16).map((i) => <circle key={i} cx={440 + i * 56} cy={846 + 8 * Math.sin(i * 2.1)} r={22 + (i % 3) * 6} fill={i % 2 ? hill : hillNear} />)}
    </>
  );
};

/** Telegraph poles and their sagging wires. */
const Wires: React.FC = () => (
  <>
    <Stroke w={2.5} color="#5e5a66" d={`M${LEFT} 520Q250 590 716 470Q960 560 ${RIGHT} 500M${LEFT} 556Q250 626 716 506Q960 596 ${RIGHT} 536`} />
    <Shape d="M708 440h16v760h-16Z" fill="#8a6e5b" shade="#6d5546" dx={-5} dy={0} w={3} />
    <Shape d="M664 462h104v12h-104ZM676 498h80v12h-80Z" fill="#8a6e5b" w={3} />
  </>
);

const Train: React.FC = () => {
  const { glass, glassShade } = usePalette();
  return (
    <>
      <path d="M560 1100H1330V1200H560Z" fill="#3b3a45" />
      <Shape d="M640 806h90v26h-90ZM900 806h90v26h-90ZM1160 806h90v26h-90Z" fill="#6b7186" shade="#54596e" w={3.5} dy={-6} />
      <Shape d="M560 885Q560 853 600 853H1330V1145H560Z" fill="#c9524a" shade="#a84039" dx={0} dy={-34} w={4} />
      <Shape d="M548 829H1330V863H548Z" fill="#54596e" shade="#434759" dx={0} dy={-10} w={4} />
      <path d="M562 865H1330V882H562Z" fill="#8f342f" opacity={0.55} />
      <path d="M562 1011H1330V1039H562Z" fill="#f3dfb4" />
      <Stroke w={3} color="#a84039" d="M562 1050H1330M562 1000H1330" />
      {[600, 752, 1056, 1208].map((x, i) => (
        <React.Fragment key={x}>
          <Shape d={`M${x - 8} 885h128v106h-128Z`} fill="#e9d3a8" shade="#cdb283" dx={-6} dy={-6} w={3.5} />
          <Shape d={`M${x} 893h112v90h-112Z`} fill={glass} shade={glassShade} dx={-20} dy={-14} w={3.5} />
          <path d={`M${x + 2} 895h26q2 40 -14 60l-12 6ZM${x + 110} 895h-26q-2 40 14 60l12 6Z`} fill="#fff4dc" opacity={0.9} />
          {i === 1 && <path d={`M${x + 34} 982q0 -28 24 -30q-14 -8 -10 -24q8 -16 24 -8q12 12 0 30q22 4 22 32Z`} fill="#55617a" opacity={0.65} />}
          <Stroke w={4} color="#ffffff" d={`M${x + 44} 972l24 -66M${x + 62} 972l12 -34`} />
        </React.Fragment>
      ))}
      <Shape d="M910 885h100v252h-100Z" fill="#b8473f" shade="#97382f" dx={-14} dy={0} w={4} />
      <Shape d="M928 903h64v90h-64Z" fill={glass} shade={glassShade} dx={-14} dy={-10} w={3.5} />
      <Stroke w={6} color="#f0c04a" d="M998 1040v44" />
      <text x={824} y={1092} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} fill="#f3dfb4">MÂY 07</text>
      <Shape d="M548 1128H1330V1150H548Z" fill="#54596e" shade="#434759" dx={0} dy={-8} w={4} />
      {[650, 790, 1060, 1200].map((x) => (
        <React.Fragment key={x}>
          <Shape d={oval(x, 1157, 42)} fill="#5a5e70" shade="#43465a" dx={-9} w={4} />
          <Stroke w={3} color="#383a47" d={`M${x - 26} 1157h52M${x} 1131v52M${x - 18} 1139l36 36M${x + 18} 1139l-36 36`} />
          <Shape d={oval(x, 1157, 13)} fill="#b6bacb" shade="#9a9fb2" dx={-4} w={3.5} />
        </React.Fragment>
      ))}
      <Shape d="M640 1150h160v13h-160ZM1050 1150h160v13h-160Z" fill="#8b90a4" w={3.5} />
    </>
  );
};

const House: React.FC<{ t: number }> = ({ t }) => {
  const { glass, glassShade } = usePalette();
  const tick = (Math.PI * 2 * (9 + t / 60)) / 60;
  return (
    <>
      {range(4).map((i) => {
        const u = (t * 0.22 + i / 4) % 1;
        return <circle key={i} cx={n1(66 + 46 * u + 8 * Math.sin(u * 7))} cy={n1(212 - 170 * u)} r={n1(14 + 26 * u)} fill="#ffffff" opacity={n1(0.6 * (1 - u))} />;
      })}
      <Shape d="M34 236h66v110h-66Z" fill="#b5664f" shade="#94503d" dx={-14} dy={0} w={4} />
      <Stroke w={2.5} color="#7f4434" d="M34 266h66M34 292h66M56 238v28M78 266v26M56 292v24" />
      <Shape d="M26 220h82v20h-82Z" fill="#8a5a48" w={4} />

      <Shape d={`M${LEFT} 560H520V${FLOOR}H${LEFT}Z`} fill="#f1e3c6" shade="#dcc9a5" dx={-26} dy={0} w={4} />
      <Stroke w={3} color="#d9c6a0" d="M200 700h42M216 716h50M446 668h36M10 690h50M34 706h44M458 742h30M186 940h34M200 956h24" />
      <path d={`M${LEFT} 1045H517V${FLOOR - 3}H${LEFT}Z`} fill="#b98b63" />
      {[-130, -50, 30, 110, 190, 270, 350, 430].map((x) => (
        <Stroke key={x} d={`M${x} 1056V${FLOOR - 3}M${x + 24} 1100q10 18 0 40M${x + 48} 1150q-8 14 0 34`} w={2.5} color="#94694a" />
      ))}
      <Shape d={`M${LEFT} 1036H522v18H${LEFT}Z`} fill="#c99b70" shade={WOOD} dx={0} dy={-6} w={4} />
      <Shape d={`M${LEFT} ${FLOOR - 26}H524v26H${LEFT}Z`} fill="#a8a097" shade="#8f877e" dx={0} dy={-10} w={4} />
      <path d={`M${LEFT} 598H518V668H${LEFT}Z`} fill={SHADOW} opacity={0.18} />

      <Shape d={`M${LEFT - 90} 572L${LEFT} 316H480L590 572Z`} fill="#5e7f86" shade="#4a676e" dx={-14} dy={-20} w={4} />
      {[352, 396, 440, 484, 528].map((y, row) => (
        <Stroke key={y} w={3} color="#4a676e"
          d={range(20).map((i) => `M${LEFT + i * 44 + (row % 2) * 22} ${y}q22 20 44 0`).slice(0, Math.floor((480 + (y - 316) * 0.4 - LEFT) / 44)).join("")} />
      ))}
      <Shape d={`M${LEFT} 306H490v18H${LEFT}Z`} fill="#6f929a" w={4} />
      <Shape d={`M${LEFT - 90} 568H594V598H${LEFT - 90}Z`} fill="#8a6a53" shade="#6d5140" dx={0} dy={-10} w={4} />
      <Shape d={`M${LEFT} 598${range(22).map(() => "q18 34 36 0").join("")}Z`} fill="#f3e6cb" shade="#d6c3a0" dx={0} dy={-8} w={3.5} />
      <Shape d="M150 350h260v84h-260Z" fill="#3f6fa8" shade="#325a8b" dx={0} dy={-9} w={4} />
      <Stroke w={3} color="#f3dfb4" d="M160 360h240v62h-240Z" />
      <text x={280} y={410} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={48} fill="#fff8ea">GA MÂY</text>

      <Shape d="M-14 771h198v218h-198Z" fill="#8c6142" shade="#70492f" dx={-8} dy={-8} w={4} />
      <Shape d="M0 785h170v190h-170Z" fill={glass} shade={glassShade} dx={-34} dy={-24} w={3.5} />
      <path d="M2 787h52q0 84 -34 128l-18 6ZM168 787h-52q0 84 34 128l18 6Z" fill="#f6d9c0" opacity={0.95} />
      <Stroke w={3} color="#d9ac8c" d="M18 790q4 70 -8 112M36 790q0 60 -16 100M152 790q-4 70 8 112M134 790q0 60 16 100" />
      <Stroke w={4.5} color="#70492f" d="M85 787V973M2 880H168" />
      <Flowers x={6} y={996} n={8} gap={22} colors={["#e8705f", "#f6b8b0", "#fff1e0"]} sway={0.5 * Math.sin(t * 1.6)} />
      <Shape d="M-14 994h198l-10 42h-178Z" fill={WOOD} shade={WOOD_SH} dx={0} dy={-10} w={4} />

      <Shape d={`M326 771h168v${FLOOR - 773}h-168Z`} fill="#8c6142" shade="#70492f" dx={-8} dy={-8} w={4} />
      <Shape d={`M340 785h140v${FLOOR - 787}h-140Z`} fill="#9a6a48" shade="#80553a" dx={-16} dy={0} w={4} />
      <Shape d="M362 811h96v120h-96Z" fill={glass} shade={glassShade} dx={-20} dy={-14} w={3.5} />
      <Shape d="M362 1040h96v140h-96Z" fill="#a87653" shade="#80553a" dx={-9} dy={-9} w={3.5} />
      <Shape d={oval(456, 1008, 8)} fill="#f0c04a" w={3.5} />

      <Stroke w={5} color={IRON} d="M546 598V628" />
      <Shape d={oval(546, 668, 42)} fill={IRON} shade={IRON_SH} dx={-7} w={4} />
      <Shape d={oval(546, 668, 32)} fill="#fff8ea" shade="#e6dac0" dx={-6} w={3} />
      <Stroke w={3} d="M546 642v6M546 688v6M520 668h6M566 668h6" />
      <Stroke w={4.5} d={`M546 668L${n1(546 + 15 * Math.sin(tick / 12 + 4.2))} ${n1(668 - 15 * Math.cos(tick / 12 + 4.2))}M546 668L${n1(546 + 23 * Math.sin(tick))} ${n1(668 - 23 * Math.cos(tick))}`} />
    </>
  );
};

// Platform slabs, seen toward a vanishing point behind the train.
const ROWS = [1289, 1344, 1428, EDGE];
const slab = (i: number, y: number) => `${n1(540 + (130 * i * (y - 900)) / 389)} ${y}`;

const Platform: React.FC<{ t: number }> = ({ t }) => (
  <>
    <path d={`M${LEFT} ${FLOOR}h${WIDE}V${EDGE}h-${WIDE}Z`} fill="#d9cdbb" />
    <path d={`M${LEFT} ${FLOOR}h${WIDE}v32h-${WIDE}Z`} fill="#efe5d4" />
    <Stroke w={3.5} color="#8d8071" d={`M${LEFT} ${FLOOR}h${WIDE}M${LEFT} ${FLOOR + 33}h${WIDE}`} />
    <path d={`M${LEFT} ${FLOOR + 44}h${WIDE}v26h-${WIDE}Z`} fill="#f0c04a" />
    <path d={range(53).map((i) => oval(LEFT + 14 + i * 28, FLOOR + 57, 6, 4)).join("")} fill="#d6a132" />
    {range(3).map((r) => range(14).map((c) => {
      const i = c - 7, tone = (c * 7 + r * 5) % 6;
      return tone > 1 ? null : (
        <path key={`${r}-${c}`} d={`M${slab(i, ROWS[r])}L${slab(i + 1, ROWS[r])}L${slab(i + 1, ROWS[r + 1])}L${slab(i, ROWS[r + 1])}Z`} fill={tone ? "#cfc2ae" : "#e2d7c6"} />
      );
    }))}
    <Stroke w={3} color="#bcae99" d={ROWS.map((y) => `M${LEFT} ${y}h${WIDE}`).join("") + range(15).map((i) => `M${slab(i - 7, ROWS[0])}L${slab(i - 7, EDGE)}`).join("")} />
    {range(60).map((i) => (
      <ellipse key={i} cx={LEFT + ((i * 197) % WIDE)} cy={1300 + ((i * 83) % 236)} rx={3 + (i % 4)} ry={2.2} fill="#b9ab96" />
    ))}
    <Stroke w={3} color="#a99b87" d="M120 1376l22 14l-6 16l26 18M868 1462l-26 12l8 18l-30 16M520 1498l24 -10l16 12" />
    <path d={`M${LEFT} ${FLOOR}H520L596 1289H${LEFT}Z`} fill={SHADOW} opacity={0.13} />

    <RainOnGround t={t} y={1296} h={244} puddles={[[150, 1400, 120], [600, 1470, 150], [940, 1385, 100]]} />
  </>
);

/** The track closest to us. It fills the bottom of a tall frame, where the app covers the picture anyway. */
const NearTrack: React.FC<{ t: number }> = ({ t }) => (
  <>
    <path d={`M${LEFT} ${EDGE}h${WIDE}V1920h-${WIDE}Z`} fill="#a2968a" />
    {range(130).map((i) => (
      <ellipse key={i} cx={LEFT + ((i * 173) % WIDE)} cy={1660 + ((i * 67) % 256)} rx={7 + (i % 5) * 2} ry={4 + (i % 3) * 1.5} fill={["#8d8177", "#b7aca0", "#978b80"][i % 3]} />
    ))}
    {range(12).map((i) => {
      const x = 540 + (i - 5.5) * 150, far = (x - 540) * 0.92 + 540;
      return <Shape key={i} d={`M${n1(far - 32)} 1694H${n1(far + 32)}L${n1(x + 38)} 1874H${n1(x - 38)}Z`} fill="#8a6650" shade="#6e4f3d" dx={-10} dy={0} w={3.5} />;
    })}
    {[[1722, 15], [1832, 20]].map(([y, h]) => (
      <React.Fragment key={y}>
        <path d={`M${LEFT} ${y + h}h${WIDE}v12h-${WIDE}Z`} fill={SHADOW} opacity={0.3} />
        <Shape d={`M${LEFT - 9} ${y}h${WIDE + 18}v${h}h-${WIDE + 18}Z`} fill="#c3c8d6" shade="#868ba0" dx={0} dy={-h * 0.55} w={3.5} />
      </React.Fragment>
    ))}
    <path d={`M${LEFT} ${EDGE + 26}h${WIDE}v66h-${WIDE}Z`} fill="#a3907c" />
    <Stroke w={3} color="#7d6c5b" d={`M${LEFT} 1607h${WIDE}` + range(17).map((i) => `M${LEFT + i * 92} 1574v33M${LEFT + 46 + i * 92} 1607v33`).join("")} />
    <path d={`M${LEFT} ${EDGE + 26}h${WIDE}v14h-${WIDE}Z`} fill={SHADOW} opacity={0.25} />
    <Stroke w={3.5} color="#6d5f50" d={`M${LEFT} 1640h${WIDE}`} />
    <Shape d={`M${LEFT - 9} ${EDGE}h${WIDE + 18}v26h-${WIDE + 18}Z`} fill="#efe5d4" shade="#cfc0a8" dx={0} dy={-9} w={4} />
    {[-120, 60, 250, 610, 830, 1010, 1190].map((x, i) => {
      const sway = 3 * Math.sin(t * 1.7 + i);
      return (
        <g key={x} transform={`rotate(${n1(sway)} ${x} 1660)`}>
          <Shape d={`M${x - 40} 1662q-4 -34 -16 -46q24 8 30 34q-2 -38 10 -60q10 24 8 58q8 -26 30 -38q-10 20 -10 52Z`} fill={LEAF} shade={LEAF_SH} ink={LEAF_INK} w={3} dx={-6} dy={-4} />
          {i % 2 === 0 && <Flowers x={x - 22} y={1640} n={3} gap={26} colors={["#fff8ea", "#f7d774"]} sway={0} />}
        </g>
      );
    })}
  </>
);

const Cat: React.FC<{ t: number }> = ({ t }) => {
  const ear = t % 2.6 < 0.12 ? -5 : 0;
  return (
    <g transform="translate(916 1180)">
      <path d={`M34 -8Q74 -6 ${n1(70 + 8 * Math.sin(t * 2.2))} ${n1(-46 + 5 * Math.cos(t * 2.2))}`} fill="none" stroke="#5a3a26" strokeWidth={18} strokeLinecap="round" />
      <path d={`M34 -8Q74 -6 ${n1(70 + 8 * Math.sin(t * 2.2))} ${n1(-46 + 5 * Math.cos(t * 2.2))}`} fill="none" stroke="#eda45c" strokeWidth={11} strokeLinecap="round" />
      <Shape d="M-30 0Q-38 -44 -8 -62Q34 -66 42 -22Q46 0 36 0Z" fill="#eda45c" shade="#d18743" dx={-9} dy={-4} w={3.5} />
      <Shape d={`M-40 -76L${-42 + ear} -112L-20 -98Q-8 -102 4 -98L24 -112L24 -76Q18 -52 -8 -52Q-34 -52 -40 -76Z`} fill="#eda45c" shade="#d18743" dx={-7} dy={-4} w={3.5} />
      <Stroke w={3} color="#b8702f" d="M-14 -98v12M-6 -99v12M2 -98v12M20 -50q10 4 14 14M24 -36q8 2 12 10" />
      <Stroke w={3.5} d="M-26 -78q6 6 12 0M4 -78q6 6 12 0M-8 -70l-3 4h6ZM-8 -66q-5 6 -9 2M-8 -66q5 6 9 2" />
    </g>
  );
};

/** Things standing on the platform behind the actors: bench, sleeping cat, lamp post, flower pot. bench moves the bench and the cat sideways. */
const Furniture: React.FC<{ t: number; bench: number }> = ({ t, bench }) => {
  const { glass, lamps } = usePalette();
  return (
    <>
      <path d={oval(905 + bench, 1270, 130, 12) + oval(1034, 1268, 46, 10) + oval(60, 1284, 76, 12)} fill={SHADOW} opacity={0.22} />
      <Shape d="M1026 500h16v750h-16Z" fill={IRON} shade={IRON_SH} dx={-6} dy={0} w={4} />
      <Shape d="M1014 1190h40l8 76h-56Z" fill={IRON} shade={IRON_SH} dx={-10} dy={0} w={4} />
      <Stroke w={8} color={IRON_SH} d="M1034 520Q1030 462 976 470M1034 566Q1000 560 996 496" />
      <Shape d="M938 506Q944 468 976 466Q1008 468 1014 506Z" fill={IRON} shade={IRON_SH} dx={-8} w={4} />
      <Shape d="M950 508h52q0 36 -26 38q-26 -2 -26 -38Z" fill={lamps ? "#fff0b8" : glass} shade={lamps ? "#ffd873" : "#b4d3da"} dx={-8} w={3.5} />
      <Shape d="M986 640h96v76h-96Z" fill="#3f6fa8" shade="#325a8b" dx={0} dy={-7} w={4} />
      <text x={1034} y={698} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={54} fill="#fff8ea">1</text>

      <g transform={`translate(${bench} 0)`}>
        <Stroke w={9} color={IRON_SH} d="M814 1096V1262M990 1096V1262M838 1190V1256M966 1190V1256" />
        <Shape d="M796 1088h212v20h-212ZM796 1118h212v20h-212Z" fill={WOOD} shade={WOOD_SH} dx={0} dy={-7} w={3.5} />
        <Shape d="M788 1178h228v18h-228Z" fill="#bb8a62" shade={WOOD_SH} dx={0} dy={-7} w={3.5} />
        <Cat t={t} />
      </g>

      <Flowers x={26} y={1204} n={4} gap={24} colors={["#f7d774", "#f2a24f"]} sway={1.2 * Math.sin(t * 1.4)} />
      <Shape d="M6 1200h112v20h-112Z" fill="#c9744f" shade="#a85a3a" dx={0} dy={-7} w={4} />
      <Shape d="M16 1220h92l-14 64h-64Z" fill="#c9744f" shade="#a85a3a" dx={-16} dy={0} w={4} />
    </>
  );
};

export const Station: React.FC<{ cam: Cam; t: number; train?: boolean; bench?: number }> = ({ cam, t, train = true, bench = 0 }) => {
  const p = usePalette();
  const at = (depth: number) => slide(cam, depth);
  return (
    <>
      <Sky cam={cam} t={t} />
      {!p.rain && <Birds t={t} />}
      <g transform={at(0.3)}>
        <path d={`M${LEFT} 860Q0 700 180 640Q320 610 400 735Q640 585 860 715Q1100 610 1280 720V1300H${LEFT}Z`} fill={p.hill} />
        <Village />
      </g>
      <g transform={at(0.45)}><Wires /></g>
      <g transform={at(0.5)}>
        <Tree x={630} y={735} r={140} sway={0.8 * Math.sin(t * 1.1)} />
        <Tree x={1010} y={700} r={165} sway={0.8 * Math.sin(t * 1.1 + 1)} />
        <Bush x={800} y={815} r={62} /><Bush x={880} y={825} r={50} /><Bush x={1200} y={810} r={70} />
      </g>
      <g transform={at(0.8)}>
        {train && <Train />}
        <path d={`M${LEFT} 1197h${WIDE}v30h-${WIDE}Z`} fill="#9b8f86" />
        <Stroke w={9} color="#6d6f7d" d={`M${LEFT} 1193h${WIDE}`} />
      </g>
      <House t={t} />
      <Platform t={t} />
      <NearTrack t={t} />
      <Furniture t={t} bench={bench} />
    </>
  );
};

/** The lit windows, door and lamp post, for night glow. */
export const STATION_GLOWS: Glow[] = [{ x: 85, y: 880, r: 230 }, { x: 410, y: 871, r: 170 }, { x: 976, y: 530, r: 260 }];
