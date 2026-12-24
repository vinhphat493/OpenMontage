import React from "react";
import { FONT } from "../../core";
import type { Place } from "../Shot";
import { Shape, Stroke, oval } from "../ink";
import { usePalette } from "../light";
import type { Glow } from "../light";
import { Outside, WALL_FOOT, Wall, WindowFrame, WoodFloor } from "./room";
import { LEAF, LEAF_INK, LEAF_SH, LEFT, SHADOW, WIDE, n1, range, slide } from "./scenery";

const WOOD = "#d3a06a", WOOD_SH = "#b5824e", IRON = "#6f8a94", IRON_SH = "#566e78";
const WINDOWS = [{ x: -70, y: 430, w: 230, h: 430 }, { x: 920, y: 430, w: 230, h: 430 }];
const PAPER = "#fffaf0", CHALK = "#f1f5ea";

/** Height of a pupil's chair, in scene px. Use it as seat / body.scale in sitPose. */
export const CHAIR_SEAT = 77;

/** Drawn in front of someone sitting at x with their feet at y. Hands resting on it: about 185 px above y. */
export const SchoolDesk: React.FC<{ x: number; y?: number }> = ({ x, y = 1330 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={oval(0, 34, 190, 13)} fill={SHADOW} opacity={0.25} />
    <Shape d="M-162 -60h18v88h-18ZM144 -60h18v88h-18Z" fill={IRON} shade={IRON_SH} dx={-5} dy={0} w={4} />
    <Shape d="M-164 -128h328v76h-328Z" fill="#c08f5b" shade="#a37544" dx={0} dy={-12} w={4} />
    <Shape d="M-160 -172H160L186 -130H-186Z" fill="#e0b27e" shade={WOOD} dx={-6} dy={-9} w={4} />
    <Shape d="M-186 -132h372v16h-372Z" fill={WOOD} shade={WOOD_SH} dx={0} dy={-6} w={4} />
    <Shape d="M34 -166H92L104 -140H30Z" fill={PAPER} shade="#ded5c2" dx={-5} dy={-3} w={3.5} /><Shape d="M92 -166H148L168 -140H104Z" fill={PAPER} shade="#ded5c2" dx={-5} dy={-3} w={3.5} />
    <Stroke w={2.5} color="#8fb0c9" d="M42 -158h42M40 -150h50M104 -158h40M110 -150h44" />
    <Stroke w={10} d="M-150 -146l52 -8" /><Stroke w={5} color="#f0c04a" d="M-150 -146l52 -8" />
  </g>
);

const Board: React.FC = () => (
  <>
    <Shape d="M212 440h656v380h-656Z" fill="#a8764a" shade="#875a35" dx={-8} dy={-8} w={4} />
    <Shape d="M232 460h616v340h-616Z" fill="#3f6b58" shade="#335949" dx={-14} dy={-10} w={3.5} />
    <path d="M250 640q150 -60 260 -20t210 -50v60q-120 50 -240 20t-230 40Z" fill="#ffffff" opacity={0.06} />
    <g fontFamily={FONT} fontWeight={600} fill={CHALK}>
      <text x={272} y={548} fontSize={58}>Chào cả lớp!</text>
      <text x={272} y={648} fontSize={50}>3 + 4 = 7</text>
      <text x={272} y={724} fontSize={50}>8 − 2 = 6</text>
    </g>
    <Stroke w={4.5} color="#f7d774" d={`M272 570q90 -12 180 0t176 -4${range(8).map((i) => { const a = i * 0.785; return `M${n1(740 + 46 * Math.cos(a))} ${n1(540 + 46 * Math.sin(a))}L${n1(740 + 62 * Math.cos(a))} ${n1(540 + 62 * Math.sin(a))}`; }).join("")}`} />
    <path d={oval(740, 540, 34)} fill="none" stroke="#f7d774" strokeWidth={5} />
    <Stroke w={5} color={CHALK} d="M620 760V690L680 640L740 690V760ZM664 760v-40h32v40" /><Stroke w={5} color="#f6b8b0" d="M610 698L680 638L750 698" />
    <Stroke w={5} color="#9fd3a0" d="M790 760v-52M790 716q-22 -4 -22 -26q22 2 22 26q0 -24 22 -26q0 22 -22 26M600 762h222" />
    <Shape d="M212 820h656v18h-656Z" fill="#bd8c5c" shade="#875a35" dx={0} dy={-7} w={4} />
    <Shape d="M300 808h34v12h-34ZM344 811h22v9h-22Z" fill={PAPER} w={3} /><Shape d="M730 798h68v22h-68Z" fill="#d8504a" shade="#b43c38" dx={0} dy={-8} w={3.5} />
  </>
);

const OnTheWall: React.FC<{ t: number }> = ({ t }) => {
  const tick = (Math.PI * 2 * (30 + t)) / 60;
  return (
    <>
      <Shape d="M232 330h470v72h-470Z" fill="#d8504a" shade="#b43c38" dx={0} dy={-9} w={4} />
      <text x={467} y={380} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={37} fill="#fff1c9">Tiên học lễ, hậu học văn</text>
      <Shape d={oval(792, 364, 50)} fill={IRON} shade={IRON_SH} dx={-7} w={4} /><Shape d={oval(792, 364, 38)} fill={PAPER} shade="#e2d8c3" dx={-6} w={3} />
      <Stroke w={4} d="M792 334v6M792 388v6M762 364h6M816 364h6M792 364l-14 12M792 364V342" />
      <Stroke w={2.5} color="#d8504a" d={`M792 364L${n1(792 + 28 * Math.sin(tick))} ${n1(364 - 28 * Math.cos(tick))}`} />
      {/* Children's drawings on a line below the board */}
      <Stroke w={3.5} color="#8a6e5b" d="M206 884Q540 912 874 884" />
      {[[262, -4], [392, 3], [522, -2], [652, 4], [782, -3]].map(([x, r], i) => (
        <g key={x} transform={`translate(${x} ${896 + 6 * Math.sin((i + 0.5) * 0.63)}) rotate(${n1(r + 1.2 * Math.sin(t * 1.1 + i))})`}>
          <Shape d="M-46 0h92v82h-92Z" fill={PAPER} shade="#e2d8c3" dx={-5} dy={-5} w={3.5} />
          {i % 3 === 0 && <><path d="M-38 56q20 -18 38 -4t38 -6v28h-76Z" fill="#8fbf8a" /><circle cx={20} cy={24} r={11} fill="#f7b84a" /></>}
          {i % 3 === 1 && <><path d="M-20 70V40L0 22L20 40V70Z" fill="#f6b8b0" /><Stroke w={3.5} color="#c9524a" d="M-28 44L0 20L28 44" /></>}
          {i % 3 === 2 && <><path d={range(5).map((p) => oval(13 * Math.cos(p * 1.257), 34 + 13 * Math.sin(p * 1.257), 10)).join("")} fill="#8fb8e0" /><circle cx={0} cy={34} r={8} fill="#f7d774" /><Stroke w={3.5} color={LEAF_SH} d="M0 54v20" /></>}
          <Shape d="M-6 -10h12v20h-12Z" fill="#f0c04a" w={3} />
        </g>
      ))}
    </>
  );
};

const Shelf: React.FC<{ t: number }> = ({ t }) => (
  <>
    <path d={oval(76, 1238, 160, 13)} fill={SHADOW} opacity={0.25} />
    <Shape d="M-80 950h304v284h-304Z" fill={WOOD} shade={WOOD_SH} dx={-10} dy={-8} w={4} />
    <path d="M-64 970h272v110h-272ZM-64 1098h272v118h-272Z" fill="#8a6038" />
    {[["#d8504a", 26, 92], ["#6f9fb5", 20, 84], ["#f0c04a", 30, 96], ["#7fb069", 22, 80], ["#9676b8", 26, 90], ["#e8743b", 20, 86], ["#6f9fb5", 28, 94], ["#fff1d6", 22, 82]].map(([c, w, h], i, all) => {
      const x = -58 + all.slice(0, i).reduce((s, b) => s + (b[1] as number) + 4, 0), top = 1080 - (h as number);
      return <React.Fragment key={i}><Shape d={`M${x} ${top}h${w}v${h}h-${w}Z`} fill={c as string} w={3.5} /><Stroke w={3} color="#fff6da" d={`M${x + 6} ${top + 16}h${(w as number) - 12}`} /></React.Fragment>;
    })}
    {[["#7fb069", "#669354", 74], ["#e8743b", "#c85e2a", 66], ["#6f9fb5", "#5684a0", 80]].map(([c, shade, w], i) => <Shape key={i} d={`M${-50 + i * 4} ${1192 - i * 24}h${w}v24h-${w}Z`} fill={c as string} shade={shade as string} dx={0} dy={-7} w={3.5} />)}
    <Shape d={oval(120, 1174, 40)} fill="#f4efe4" shade="#d5ccb9" dx={-9} w={3.5} />
    <Stroke w={3.5} color="#d8504a" d="M82 1166q38 18 76 0M120 1134q-22 40 0 80M120 1134q22 40 0 80" />
    <Shape d="M-94 928h332v26h-332Z" fill="#e0b27e" shade={WOOD_SH} dx={0} dy={-9} w={4} />
    {[-40, -14, 14, 40].map((a, i) => (
      <g key={a} transform={`translate(150 880) rotate(${n1(a + 1.4 * Math.sin(t * 1.3 + i))})`}><Shape d="M-3 0Q-22 -40 0 -92Q22 -40 3 0Z" fill={i % 2 ? LEAF : "#8dbb72"} shade={LEAF_SH} ink={LEAF_INK} w={3.5} dx={-6} dy={0} /></g>
    ))}
    <Shape d="M114 876h72l-10 52h-52Z" fill="#c9744f" shade="#a85a3a" dx={-10} dy={0} w={4} />
  </>
);

const TeacherDesk: React.FC = () => (
  <>
    <path d={oval(880, 1252, 210, 14)} fill={SHADOW} opacity={0.25} />
    <Shape d="M702 1046h356v196h-356Z" fill={WOOD} shade={WOOD_SH} dx={-10} dy={-6} w={4} />
    <Shape d="M726 1074h190v144h-190ZM940 1074h96v60h-96ZM940 1152h96v66h-96Z" fill="#dcae7a" shade={WOOD_SH} dx={-7} dy={-7} w={3.5} />
    <Shape d={oval(988, 1104, 7) + oval(988, 1184, 7)} fill="#f0c04a" w={3} />
    <Shape d="M682 1020h396v28h-396Z" fill="#e0b27e" shade={WOOD_SH} dx={0} dy={-10} w={4} />
    <Shape d="M716 998h104v22h-104Z" fill="#6f9fb5" shade="#557f93" dx={0} dy={-7} w={3.5} /><Shape d="M724 976h92v22h-92Z" fill="#d8504a" shade="#b43c38" dx={0} dy={-7} w={3.5} /><Shape d="M718 956h96v20h-96Z" fill="#f0c04a" shade="#d19f2c" dx={0} dy={-6} w={3.5} />
    <Shape d="M768 926q-24 -10 -24 14q4 20 24 16q20 4 24 -16q0 -24 -24 -14Z" fill="#d8504a" shade="#b43c38" dx={-5} dy={-3} w={3.5} /><Stroke w={3.5} d="M768 926q0 -10 6 -14" />
    <Stroke w={5} color={LEAF_INK} d="M940 976Q936 930 920 910M946 976Q950 926 966 900M943 976V890" />
    <Shape d={[[920, 906], [966, 896], [943, 880]].map(([x, y]) => range(5).map((p) => oval(x + 9 * Math.cos(p * 1.257), y + 9 * Math.sin(p * 1.257), 8)).join("")).join("")} fill="#f6b8b0" w={2.5} ink="#8a4a4a" />
    <path d={oval(920, 906, 6) + oval(966, 896, 6) + oval(943, 880, 6)} fill="#f7d774" />
    <Shape d="M922 970h42l-6 50h-30Z" fill="#8fc0c9" shade="#6fa3ad" dx={-8} dy={0} w={3.5} />
  </>
);

/** Backs of the front row, close to us, where the app covers the picture anyway. */
const NearRow: React.FC = () => (
  <>
    {[40, 540, 1040].map((x) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <path d={oval(0, 1880, 260, 30)} fill={SHADOW} opacity={0.25} />
        <Shape d="M-206 1690h26v230h-26ZM180 1690h26v230h-26Z" fill={IRON} shade={IRON_SH} dx={-8} dy={0} w={4} />
        <Shape d="M-196 1600H196L226 1666H-226Z" fill="#e0b27e" shade={WOOD} dx={-8} dy={-14} w={4} /><Shape d="M-226 1664h452v28h-452Z" fill={WOOD} shade={WOOD_SH} dx={0} dy={-10} w={4} />
        <Shape d="M-150 1612h96l-8 38h-104Z" fill="#6f9fb5" shade="#557f93" dx={-5} dy={-5} w={3.5} /><Stroke w={3.5} color={PAPER} d="M-134 1628h54" />
        <Shape d="M70 1606h70q14 14 0 30h-70q-14 -14 0 -30Z" fill="#f0b25c" shade="#d1923d" dx={0} dy={-8} w={3.5} />
        <Stroke w={18} color={IRON_SH} d="M-92 1900V1740M92 1900V1740" /><Stroke w={10} color={IRON} d="M-92 1900V1740M92 1900V1740" />
        <Shape d="M-120 1724Q0 1704 120 1724V1810Q0 1794 -120 1810Z" fill="#c08f5b" shade="#a37544" dx={-9} dy={-12} w={4} />
      </g>
    ))}
  </>
);

export const Classroom: Place = ({ cam, t }) => {
  const { lamps } = usePalette();
  return (
    <>
      <Outside cam={cam} t={t} />
      <g transform={slide(cam, 0.85)}>
        <Wall fill="#f6ecd2" holes={WINDOWS} />
        <path d={`M${LEFT} 0h${WIDE}v140h-${WIDE}Z`} fill="#fffaf0" />
        <Shape d={`M${LEFT - 9} 132h${WIDE + 18}v26h-${WIDE + 18}Z`} fill="#e6d6b2" shade="#cbb88d" dx={0} dy={-9} w={4} />
        <path d={`M${LEFT} 158h${WIDE}v16h-${WIDE}Z`} fill={SHADOW} opacity={0.12} />
        <path d={`M${LEFT} 924h${WIDE}v${WALL_FOOT - 924}h-${WIDE}Z`} fill="#a8cbd0" />
        <Stroke w={5} color="#7fa9b0" d={`M${LEFT} 924h${WIDE}`} />
        <Stroke w={3} color="#94babf" d={range(9).map((i) => `M${LEFT + 60 + i * 170} 1010h46M${LEFT + 130 + i * 170} 1070h30`).join("")} />
        <Shape d={`M${LEFT - 9} ${WALL_FOOT - 30}h${WIDE + 18}v30h-${WIDE + 18}Z`} fill="#8a6e5b" shade="#6f5646" dx={0} dy={-10} w={4} />
        {WINDOWS.map((w) => <WindowFrame key={w.x} at={w} wood="#8fb8a4" shade="#6d9683" />)}
        <Board />
        <OnTheWall t={t} />
      </g>
      <WoodFloor fill="#d8c3a2" line="#b9a27f" dark="#cdb692" light="#e2d0b2" />
      <Shelf t={t} />
      <TeacherDesk />
      {[250, 830].map((x) => (
        <React.Fragment key={x}>
          <Stroke w={6} d={`M${x} 158V232`} />
          <Shape d={`M${x - 84} 262Q${x - 60} 226 ${x} 226Q${x + 60} 226 ${x + 84} 262Z`} fill="#6d9683" shade="#557c6b" w={4} />
          <Shape d={`M${x - 34} 262h68q-6 24 -34 24t-34 -24Z`} fill={lamps ? "#fff0b8" : PAPER} shade={lamps ? "#ffd873" : "#ded5c2"} dx={-7} w={3.5} />
        </React.Fragment>
      ))}
      <NearRow />
    </>
  );
};
Classroom.indoor = true;

/** The two hanging lamps. */
export const CLASS_GLOWS: Glow[] = [{ x: 250, y: 290, r: 460 }, { x: 830, y: 290, r: 460 }];
