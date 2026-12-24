import React from "react";
import { FONT } from "../../core";
import type { Place } from "../Shot";
import { Shape, Stroke, oval } from "../ink";
import { usePalette } from "../light";
import type { Glow } from "../light";
import { Outside, WALL_FOOT, Wall, WindowFrame, WoodFloor } from "./room";
import { LEAF, LEAF_INK, LEAF_SH, LEFT, RIGHT, SHADOW, WIDE, n1, range, slide } from "./scenery";

const WOOD = "#a97a55", WOOD_SH = "#8c6142", DARK_WOOD = "#8a5f45", DARK_WOOD_SH = "#6d4934";
const CLOTH = "#7d9cc0", CLOTH_SH = "#6482a6", TRIM = "#e0c79c";
const WINDOW = { x: 400, y: 400, w: 330, h: 400 };

/** Someone on the sofa stands at y 1300 and uses sitPose(body, rest, view, SOFA.seat / body.scale).
 *  x is the seat between the two arms: one person sits at 610, two at about 500 and 740. */
export const SOFA = { x: [420, 810] as [number, number], y: 1300, seat: 120 };

const Curtain: React.FC<{ x: number; dir: 1 | -1; t: number }> = ({ x, dir, t }) => {
  const s = 5 * Math.sin(t * 0.9 + dir);
  return (
    <g transform={`translate(${x} 0) scale(${dir} 1)`}>
      <Shape d={`M-8 356H92Q88 560 ${n1(56 + s)} 700Q${n1(70 + s)} 780 ${n1(82 + s)} 868Q${n1(60 + s)} 884 ${n1(40 + s)} 868Q${n1(20 + s)} 886 ${n1(-2 + s)} 868Q-22 880 -30 866Q-16 700 -8 356Z`} fill="#e9a07c" shade="#cf8361" dx={-14 * dir} dy={-4} w={4} />
      <Stroke w={3.5} color="#c67b59" d={`M20 364Q22 560 ${n1(8 + s)} 690M52 364Q50 560 ${n1(32 + s)} 690M${n1(12 + s)} 730q2 60 4 122M${n1(38 + s)} 730q8 60 14 122`} />
      <Shape d={`M-20 690Q20 712 ${n1(62 + s)} 688L${n1(64 + s)} 712Q20 736 -20 714Z`} fill={TRIM} w={3.5} />
    </g>
  );
};

const OnTheWall: React.FC<{ t: number }> = ({ t }) => {
  const { lamps } = usePalette();
  const tick = (Math.PI * 2 * (12 + t)) / 60;
  return (
    <>
      <Shape d="M494 180h132q-6 46 -66 46t-66 -46Z" fill={lamps ? "#fff0b8" : "#fffaf0"} shade={lamps ? "#ffd873" : "#ded5c2"} dx={-12} w={4} />
      <Shape d="M482 168h156v16h-156Z" fill={TRIM} w={4} />
      <Stroke w={14} color="#2b2320" d="M320 352H810" /><Stroke w={8} color={WOOD} d="M320 352H810" />
      {[320, 810].map((x) => <Shape key={x} d={oval(x, 352, 13)} fill="#f0c04a" shade="#d19f2c" dx={-4} dy={-3} w={4} />)}
      <Curtain x={350} dir={1} t={t} /><Curtain x={780} dir={-1} t={t} />

      <Shape d={oval(176, 440, 62)} fill={DARK_WOOD} shade={DARK_WOOD_SH} dx={-9} w={4} />
      <Shape d={oval(176, 440, 46)} fill="#fff8ea" shade="#e6dac0" dx={-7} w={3.5} />
      <Stroke w={4} d="M176 402v8M176 470v8M138 440h8M206 440h8M176 440L152 426" />
      <Stroke w={4} d="M176 440V410" />
      <Stroke w={2.5} color="#d8504a" d={`M176 440L${n1(176 + 34 * Math.sin(tick))} ${n1(440 - 34 * Math.cos(tick))}`} />

      <Shape d="M112 560h128v176h-128Z" fill="#fffaf0" shade="#e6dcc8" dx={-8} dy={-6} w={4} />
      <Shape d="M112 560h128v38h-128Z" fill="#d8504a" w={4} />
      <text x={176} y={688} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={80} fill="#d8504a">15</text>
      <Stroke w={4} color="#b9ab96" d="M140 714h72" />

      <Shape d="M872 392h172v136h-172Z" fill={DARK_WOOD} shade={DARK_WOOD_SH} dx={-7} dy={-7} w={4} />
      <Shape d="M888 408h140v104h-140Z" fill="#cfe6e4" w={3.5} />
      <path d="M890 470q34 -34 66 -8q30 -26 70 -4v52h-136Z" fill="#8fbf8a" /><path d="M890 492q60 -22 136 2v16h-136Z" fill="#6da05c" />
      <circle cx={994} cy={434} r={13} fill="#f7d774" />
      {/* Family photo: too small for faces. */}
      <Shape d="M898 566h120v96h-120Z" fill="#f0c04a" shade="#d19f2c" dx={-6} dy={-6} w={4} />
      <Shape d="M910 578h96v72h-96Z" fill="#fbeedb" w={3} />
      <path d="M922 650q2 -30 20 -30t20 30ZM960 650q2 -26 18 -26t18 26Z" fill="#8a6bb0" /><circle cx={942} cy={608} r={12} fill="#f4c39b" /><circle cx={978} cy={613} r={11} fill="#f4c39b" />
    </>
  );
};

const Leaves: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <>
    {[-62, -34, -8, 20, 48].map((a, i) => (
      <g key={a} transform={`translate(${x} ${y}) rotate(${n1(a + 1.4 * Math.sin(t * 1.2 + i))})`}>
        <Shape d={`M-4 0Q-34 -70 0 ${-150 - (i % 2) * 34}Q34 -70 4 0Z`} fill={i % 2 ? LEAF : "#8dbb72"} shade={LEAF_SH} ink={LEAF_INK} w={3.5} dx={-9} dy={0} />
        <Stroke w={3} color={LEAF_INK} d={`M0 0V${-118 - (i % 2) * 30}`} />
      </g>
    ))}
  </>
);

const Cabinet: React.FC<{ t: number }> = ({ t }) => (
  <>
    <path d={oval(166, 1232, 170, 14)} fill={SHADOW} opacity={0.25} />
    <Shape d="M14 1206h34v28h-34ZM284 1206h34v28h-34Z" fill={DARK_WOOD_SH} w={4} />
    <Shape d="M4 938h324v276h-324Z" fill={WOOD} shade={WOOD_SH} dx={-12} dy={-8} w={4} />
    <Shape d="M-10 914h352v28h-352Z" fill="#bd8c64" shade={WOOD_SH} dx={0} dy={-9} w={4} />
    <Shape d="M22 960h136v234h-136ZM174 960h136v234h-136Z" fill="#b5855f" shade={WOOD_SH} dx={-8} dy={-8} w={3.5} />
    <Stroke w={3} color={WOOD_SH} d="M42 984h96v78h-96ZM194 984h96v78h-96ZM42 1084h96v90h-96ZM194 1084h96v90h-96Z" />
    <Shape d={oval(146, 1076, 7) + oval(186, 1076, 7)} fill="#f0c04a" w={3} />
    {/* Radio */}
    <Stroke w={5} d="M36 846L18 786" />
    <Shape d="M26 838h146v78h-146Z" fill="#c9524a" shade="#a84039" dx={-8} dy={-7} w={4} />
    <Shape d={oval(66, 878, 26)} fill="#f3dfb4" shade="#d9c290" dx={-5} w={3.5} />
    <Stroke w={3} color="#a88a5a" d="M52 868h28M50 878h32M52 888h28" />
    <Shape d="M104 854h56v20h-56Z" fill="#fff8ea" w={3} /><Stroke w={3} color="#d8504a" d="M128 856v16" />
    <Shape d={oval(116, 894, 7) + oval(146, 894, 7)} fill="#f3dfb4" w={3} />
    <Shape d="M232 916q-24 -36 0 -62q-6 -14 -4 -22h48q2 8 -4 22q24 26 0 62Z" fill="#8fc0c9" shade="#6fa3ad" dx={-10} dy={0} w={4} />
    <g transform="translate(0 834)">
      {[[-26, -52], [2, -74], [30, -50], [14, -34], [-10, -30]].map(([x, y], i) => (
        <g key={i} transform={`rotate(${n1(1.5 * Math.sin(t * 1.3 + i))} 252 0)`}>
          <Stroke w={4} color={LEAF_INK} d={`M252 0Q${252 + x * 0.4} ${y * 0.5} ${252 + x} ${y}`} />
          <Shape d={range(6).map((p) => oval(252 + x + 11 * Math.cos(p * 1.047), y + 11 * Math.sin(p * 1.047), 9)).join("")} fill={i % 2 ? "#fff1e0" : "#f6b8b0"} w={2.5} ink="#8a4a4a" />
          <circle cx={252 + x} cy={y} r={8} fill="#f0c04a" />
        </g>
      ))}
    </g>
  </>
);

const Sofa: React.FC = () => (
  <>
    <path d={oval(610, 1284, 330, 16)} fill={SHADOW} opacity={0.25} />
    <Shape d="M344 1258h30v26h-30ZM846 1258h30v26h-30Z" fill={DARK_WOOD_SH} w={4} />
    <Shape d="M364 1180V1000Q366 930 432 930H788Q854 930 856 1000V1180Z" fill={CLOTH} shade={CLOTH_SH} dx={-16} dy={-8} w={4} />
    <Stroke w={3.5} color={CLOTH_SH} d="M610 944V1110M392 976Q396 958 420 954M828 976Q826 960 806 954" />
    <Shape d="M368 1116Q366 1094 392 1094H606V1178H368Z" fill="#8caad0" shade={CLOTH_SH} dx={-8} dy={-10} w={4} />
    <Shape d="M612 1094H828Q854 1094 852 1116V1178H612Z" fill="#8caad0" shade={CLOTH_SH} dx={-8} dy={-10} w={4} />
    <Shape d="M352 1176H868V1264H352Z" fill={CLOTH} shade={CLOTH_SH} dx={0} dy={-14} w={4} />
    <Stroke w={3.5} color={CLOTH_SH} d="M372 1240H848" />
    <Shape d="M316 1264V1070Q318 1032 356 1032Q396 1032 398 1070V1264Z" fill="#8caad0" shade={CLOTH_SH} dx={-10} dy={-6} w={4} />
    <Shape d="M822 1264V1070Q824 1032 864 1032Q902 1032 904 1070V1264Z" fill="#8caad0" shade={CLOTH_SH} dx={-10} dy={-6} w={4} />
    <Stroke w={3.5} color={CLOTH_SH} d="M334 1076q22 -18 46 0M840 1076q22 -18 46 0" />
    <g transform="rotate(-12 440 1070)">
      <Shape d="M396 1022Q440 1032 484 1022Q474 1066 484 1110Q440 1100 396 1110Q406 1066 396 1022Z" fill="#f0b25c" shade="#d1923d" dx={-8} dy={-7} w={4} />
      <Stroke w={3.5} color="#fff1d6" d="M424 1050l32 32M456 1050l-32 32" />
    </g>
    <g transform="rotate(10 786 1070)">
      <Shape d="M744 1022Q788 1032 832 1022Q822 1066 832 1110Q788 1100 744 1110Q754 1066 744 1022Z" fill="#e5efe6" shade="#c5d3c7" dx={-8} dy={-7} w={4} />
      <Stroke w={3.5} color="#8fbf8a" d="M758 1048q30 14 60 0M758 1068q30 14 60 0M758 1088q30 14 60 0" />
    </g>
  </>
);

const Lamp: React.FC = () => {
  const { lamps } = usePalette();
  return (
    <>
      <path d={oval(966, 1262, 60, 11)} fill={SHADOW} opacity={0.25} />
      <Shape d="M960 760h12v490h-12Z" fill={DARK_WOOD} shade={DARK_WOOD_SH} dx={-5} dy={0} w={4} />
      <Shape d="M926 1262Q928 1240 966 1240Q1004 1240 1006 1262Z" fill={DARK_WOOD} shade={DARK_WOOD_SH} w={4} />
      <Shape d="M922 700h88l34 110h-156Z" fill={lamps ? "#fff0b8" : "#f3dcae"} shade={lamps ? "#ffd873" : "#d9bd86"} dx={-22} dy={0} w={4} />
      <Stroke w={5} color={TRIM} d="M892 800h148" />
      <Stroke w={3.5} d="M1000 812v40" /><Shape d={oval(1000, 858, 6)} fill="#f0c04a" w={3} />
    </>
  );
};

/** The low table with tea, on the rug nearest to us. */
const Tea: React.FC<{ t: number }> = ({ t }) => (
  <>
    <path d={oval(560, 1600, 290, 26)} fill={SHADOW} opacity={0.28} />
    <Shape d="M318 1476h34v116h-34ZM768 1476h34v116h-34Z" fill={DARK_WOOD} shade={DARK_WOOD_SH} dx={-9} dy={0} w={4} />
    <Shape d="M330 1408H790L846 1470H274Z" fill="#bd8c64" shade={WOOD} dx={-6} dy={-10} w={4} />
    <Shape d="M274 1470H846V1500H274Z" fill={WOOD} shade={WOOD_SH} dx={0} dy={-10} w={4} />
    <Stroke w={3} color={WOOD_SH} d="M360 1422H700M340 1444H620M660 1452H800" />
    {range(3).map((i) => {
      const u = (t * 0.35 + i / 3) % 1;
      return <path key={i} d={`M${n1(498 + i * 6)} ${n1(1364 - 60 * u)}q-10 -14 0 -26q10 -12 0 -26`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={n1(0.55 * Math.sin(u * Math.PI))} />;
    })}
    <Stroke w={9} d="M570 1400q34 2 34 26q0 22 -34 22" /><Stroke w={4} color="#f4efe4" d="M570 1400q34 2 34 26q0 22 -34 22" />
    <Shape d="M462 1412L430 1390L442 1382L472 1396Q480 1376 520 1376Q576 1378 576 1424Q572 1458 520 1458Q468 1458 462 1412Z" fill="#f4efe4" shade="#d5ccb9" dx={-10} dy={-7} w={4} />
    <Shape d="M492 1380Q494 1364 520 1364Q546 1364 548 1380Z" fill="#6f9fb5" w={3.5} /><Shape d={oval(520, 1360, 7)} fill="#6f9fb5" w={3} />
    <Stroke w={4} color="#6f9fb5" d="M494 1420q12 -16 26 0q12 16 26 0" />
    {[660, 726].map((x) => (
      <React.Fragment key={x}>
        <Shape d={`M${x - 24} 1428h48q0 32 -24 32t-24 -32Z`} fill="#f4efe4" shade="#d5ccb9" dx={-7} dy={0} w={3.5} />
        <path d={oval(x, 1429, 21, 5)} fill="#b98046" />
      </React.Fragment>
    ))}
    <Shape d="M322 1434h100q-4 32 -50 32t-50 -32Z" fill="#8fc0c9" shade="#6fa3ad" dx={-10} dy={0} w={3.5} />
    <Shape d={oval(346, 1420, 19) + oval(396, 1420, 19) + oval(371, 1406, 20)} fill="#f29a3f" shade="#d67d24" dx={-5} dy={-5} w={3.5} />
    <Stroke w={3.5} color={LEAF_INK} d="M371 1388q4 -10 14 -10" />
  </>
);

export const LivingRoom: Place = ({ cam, t }) => (
  <>
    <Outside cam={cam} t={t} />
    <g transform={slide(cam, 0.85)}>
      <Wall fill="#f4e4c6" holes={[WINDOW]} />
      {/* Paper with little sprigs, wainscot below. */}
      <Stroke w={3} color="#e4cfa8" d={range(17).flatMap((c) => range(8).map((r) => [LEFT + 30 + c * 88 + (r % 2) * 44, 250 + r * 88]))
        .filter(([x, y]) => x < WINDOW.x - 20 || x > WINDOW.x + WINDOW.w + 20 || y < WINDOW.y - 20 || y > WINDOW.y + WINDOW.h + 40)
        .map(([x, y]) => `M${x} ${y}v-18M${x} ${y - 6}q-10 -2 -11 -12M${x} ${y - 6}q10 -2 11 -12`).join("")} />
      <path d={`M${LEFT} 0h${WIDE}v150h-${WIDE}Z`} fill="#fff7e6" />
      <Shape d={`M${LEFT - 9} 142h${WIDE + 18}v36h-${WIDE + 18}Z`} fill="#e8d3ab" shade="#cdb485" dx={0} dy={-13} w={4} />
      <path d={`M${LEFT} 178h${WIDE}v18h-${WIDE}Z`} fill={SHADOW} opacity={0.12} />
      <path d={`M${LEFT} 900h${WIDE}v${WALL_FOOT - 900}h-${WIDE}Z`} fill="#a9c2ae" />
      <Stroke w={3.5} color="#8ea993" d={range(12).map((i) => `M${LEFT + 20 + i * 124} 936h92v176h-92Z`).join("")} />
      <Shape d={`M${LEFT - 9} 884h${WIDE + 18}v22h-${WIDE + 18}Z`} fill="#fff7e6" shade="#dccfb2" dx={0} dy={-8} w={4} />
      <Shape d={`M${LEFT - 9} ${WALL_FOOT - 36}h${WIDE + 18}v36h-${WIDE + 18}Z`} fill="#fff7e6" shade="#dccfb2" dx={0} dy={-12} w={4} />
      <WindowFrame at={WINDOW} wood="#fff7e6" shade="#d6c7a6" />
      <OnTheWall t={t} />
    </g>
    <WoodFloor fill="#cf9a69" line="#a87549" dark="#c48d5c" light="#d9a878" />
    <Shape d={oval(560, 1470, 520, 150)} fill="#d9705c" shade="#b95644" dx={0} dy={-10} w={4} />
    <path d={oval(560, 1466, 470, 128)} fill="none" stroke="#f3dfb4" strokeWidth={9} /><path d={oval(560, 1466, 420, 108)} fill="#e58a72" />
    <Stroke w={5} color="#d9705c" d={range(9).map((i) => `M${200 + i * 90} 1466l24 -22l24 22l-24 22Z`).join("")} />
    <Leaves x={1052} y={1150} t={t} />
    <Shape d="M1002 1146h100l-14 104h-72Z" fill="#c9744f" shade="#a85a3a" dx={-14} dy={0} w={4} />
    <Cabinet t={t} />
    <Sofa />
    <Lamp />
    <Tea t={t} />
    {/* Slippers and a ball of wool: life at the bottom of a tall frame. */}
    {[[176, 1690, -14], [262, 1704, -6]].map(([x, y, r]) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
        <Shape d="M-30 40Q-40 -50 0 -56Q40 -50 30 40Q0 58 -30 40Z" fill="#7aa58c" shade="#5e8871" dx={-8} dy={-5} w={4} />
        <Shape d="M-37 -8Q0 -34 37 -8Q42 -58 0 -60Q-42 -58 -37 -8Z" fill="#94bfa5" shade="#5e8871" dx={-8} dy={-5} w={4} />
      </g>
    ))}
    <path d="M880 1770Q760 1830 700 1770T560 1800" fill="none" stroke="#2b2320" strokeWidth={9} strokeLinecap="round" /><path d="M880 1770Q760 1830 700 1770T560 1800" fill="none" stroke="#9676b8" strokeWidth={4} strokeLinecap="round" />
    <Shape d={oval(900, 1730, 56)} fill="#9676b8" shade="#7a5d9b" w={4} />
    <Stroke w={3.5} color="#c6add9" d="M858 1706q44 -34 82 6M852 1730q50 -36 98 8M864 1758q30 -44 60 -72M884 1776q34 -50 58 -76" />
  </>
);
LivingRoom.indoor = true;

/** The lamp beside the sofa and the one on the ceiling. */
export const LIVING_GLOWS: Glow[] = [{ x: 966, y: 770, r: 420 }, { x: 560, y: 200, r: 520 }];
