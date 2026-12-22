import React from "react";
import type { Character } from "../Actor";
import { Brows, Cheeks, Eyes, Mouth } from "../face";
import type { EyeSpot } from "../face";
import { Shape, Stroke, oval } from "../ink";

// Ông gác ghi: an original character.
const COAT = "#3f6fa8", COAT_SH = "#325a8b", SKIN = "#f9cda6", SKIN_SH = "#eab38a";
const HAND = "#f4c39b", HAND_SH = "#e0a67d", ORANGE = "#e8743b", ORANGE_SH = "#c95d29";
const GOLD = "#f0c04a", GOLD_SH = "#d19f2c", HAIR = "#f3f0e9", HAIR_SH = "#d6d2c8", NAVY = "#2f3a4f";

const FRONT_EYES: EyeSpot[] = [{ x: -44, y: -724, inner: 1 }, { x: 46, y: -724, inner: -1 }];
const SIDE_EYE: EyeSpot[] = [{ x: 72, y: -724, inner: 1 }];
const lift = (at: EyeSpot[], dy: number) => at.map((e) => ({ ...e, y: e.y + dy }));

const Head: Character["Head"] = ({ view, face }) =>
  view === "front" ? (
    <>
      <Shape d={oval(-138, -742, 26, 34)} fill={HAND} shade={HAND_SH} dx={-6} />
      <Shape d={oval(138, -742, 26, 34)} fill={HAND} shade={HAND_SH} dx={-8} />
      <Stroke w={3.5} d="M-146 -752q14 8 6 24M146 -752q-14 8 -6 24" />
      <Shape d="M-134 -790Q-146 -640 -92 -606Q0 -572 92 -606Q146 -640 134 -790Q0 -900 -134 -790Z" fill={SKIN} shade={SKIN_SH} dx={-20} dy={-8} />
      <Shape d="M-140 -800L-124 -742Q-110 -790 -84 -800Z" fill="#e9e6df" shade="#cfcbc2" w={4} />
      <Shape d="M140 -800L124 -742Q110 -790 84 -800Z" fill="#e9e6df" shade="#cfcbc2" w={4} />
      <Shape d="M-150 -812Q-176 -916 -100 -936Q0 -960 100 -936Q176 -916 150 -812Z" fill={COAT} shade={COAT_SH} dx={-22} dy={-6} />
      <Shape d="M-150 -836Q0 -866 150 -836L148 -800Q0 -832 -148 -800Z" fill={ORANGE} shade={ORANGE_SH} dy={-2} />
      <Shape d="M-120 -812Q0 -852 120 -812Q132 -786 104 -784Q0 -812 -104 -784Q-132 -786 -120 -812Z" fill={NAVY} />
      <Shape d={oval(0, -888, 24)} fill={GOLD} shade={GOLD_SH} dx={-6} dy={-5} w={4} />
      <Eyes at={FRONT_EYES} rx={22} ry={25} face={face} />
      <Brows at={lift(FRONT_EYES, -43)} half={29} w={11} color="#e9e6df" mood={face.mood} />
      <Cheeks at={[{ x: -92, y: -676 }, { x: 96, y: -676 }]} />
      <Mouth x={0} y={-636} k={1.15} face={face} />
      <Shape d="M0 -670Q-34 -688 -66 -660Q-86 -646 -102 -654Q-88 -622 -50 -628Q-18 -632 0 -648Q18 -632 50 -628Q88 -622 102 -654Q86 -646 66 -660Q34 -688 0 -670Z" fill={HAIR} shade={HAIR_SH} w={4.5} dy={-7} dx={-4} />
      <Shape d={oval(2, -690, 25, 21)} fill="#f2a986" shade="#dd8b68" dx={-7} dy={-5} w={4.5} />
    </>
  ) : (
    <>
      <Shape d="M-126 -800Q-146 -650 -84 -608Q0 -580 66 -602Q112 -622 120 -664Q132 -700 124 -800Q0 -900 -126 -800Z" fill={SKIN} shade={SKIN_SH} dx={-14} dy={-9} />
      <Shape d="M-132 -806Q-140 -730 -118 -684Q-84 -690 -70 -728Q-52 -770 -34 -806Z" fill="#e9e6df" shade="#cfcbc2" w={4} />
      <Shape d={oval(-28, -724, 25, 33)} fill={HAND} shade={HAND_SH} dx={-7} />
      <Stroke w={3.5} d="M-22 -738q-16 6 -8 26" />
      <Shape d="M-146 -812Q-172 -912 -92 -936Q10 -958 104 -930Q152 -904 134 -812Z" fill={COAT} shade={COAT_SH} dx={-22} dy={-6} />
      <Shape d="M-147 -836Q0 -858 136 -836L136 -800Q0 -826 -145 -800Z" fill={ORANGE} shade={ORANGE_SH} dy={-2} />
      <Shape d="M62 -816Q160 -828 214 -786Q218 -772 194 -774Q130 -790 70 -786Q52 -800 62 -816Z" fill={NAVY} />
      <Shape d={oval(96, -886, 17, 23)} fill={GOLD} shade={GOLD_SH} dx={-5} dy={-5} w={4} />
      <Eyes at={SIDE_EYE} rx={18} ry={25} face={face} />
      <Brows at={lift(SIDE_EYE, -42)} half={26} w={11} color="#e9e6df" mood={face.mood} />
      <Cheeks at={[{ x: 30, y: -668 }]} />
      <Mouth x={86} y={-636} k={0.75} face={face} />
      <Shape d="M126 -668Q92 -690 60 -662Q36 -644 14 -654Q30 -620 70 -626Q104 -628 128 -646Q136 -658 126 -668Z" fill={HAIR} shade={HAIR_SH} w={4.5} dy={-7} dx={-4} />
      <Shape d={oval(134, -692, 27, 21)} fill="#f2a986" shade="#dd8b68" dx={-7} dy={-5} w={4.5} />
    </>
  );

const Torso: Character["Torso"] = ({ view }) =>
  view === "front" ? (
    <>
      <Shape d="M-122 -606Q0 -640 122 -606Q152 -470 146 -296Q0 -268 -146 -296Q-152 -470 -122 -606Z" fill={COAT} shade={COAT_SH} dx={-26} dy={-4} />
      <Stroke w={4} d="M0 -560L0 -286" />
      {[-530, -470, -350].map((y) => <Shape key={y} d={oval(22, y, 9)} fill={GOLD} w={3.5} />)}
      <Shape d="M-149 -420Q0 -392 150 -420L150 -382Q0 -354 -149 -382Z" fill="#4b352b" />
      <Shape d="M-28 -410h56v42h-56Z" fill={GOLD} shade={GOLD_SH} dx={-7} dy={-5} w={4} />
      <Stroke w={3.5} d="M-104 -338q34 10 66 6M50 -332q34 2 62 -8" />
    </>
  ) : (
    <>
      <Shape d="M-76 -606Q0 -634 66 -606Q112 -530 128 -424Q136 -350 116 -292Q0 -268 -104 -294Q-118 -400 -106 -500Q-98 -570 -76 -606Z" fill={COAT} shade={COAT_SH} dx={-22} dy={-4} />
      {[-530, -474, -352].map((y, i) => <Shape key={y} d={oval([78, 96, 112][i], y, 7, 9)} fill={GOLD} w={3.5} />)}
      <Shape d="M-113 -416Q10 -390 130 -418L131 -380Q10 -352 -112 -378Z" fill="#4b352b" />
      <Shape d="M96 -411l34 -7v44l-34 6Z" fill={GOLD} shade={GOLD_SH} dx={-6} dy={-5} w={4} />
      <Stroke w={3.5} d="M-10 -334q40 6 74 -2" />
    </>
  );

const Over: Character["Over"] = ({ view }) => (
  <Shape
    d={view === "front"
      ? "M-112 -618Q0 -572 112 -618Q124 -590 108 -574Q0 -530 -108 -574Q-124 -590 -112 -618Z"
      : "M-92 -620Q0 -580 88 -616Q104 -590 90 -572Q0 -534 -90 -576Q-108 -594 -92 -620Z"}
    fill={ORANGE} shade={ORANGE_SH} dy={-10} dx={-8}
  />
);

const Foot: Character["Foot"] = ({ view, side }) => (
  <Shape
    d={view === "side"
      ? "M-40 -4Q-46 44 -42 44L62 44Q74 14 42 4Q36 0 36 -4Z"
      : `M${-42 * side} -2L${-42 * side} 44L${82 * side} 44L${82 * side} 30Q${82 * side} 0 ${42 * side} -2Z`}
    fill="#5a3b2c" shade="#46291f"
  />
);

const Hand: Character["Hand"] = () => (
  <>
    <Shape d="M-22 -16Q-34 12 -22 32Q-4 44 16 34Q32 22 24 -14Q0 -24 -22 -16Z" fill={HAND} shade={HAND_SH} dx={-8} dy={-5} />
    <Stroke w={3.5} d="M-6 36q-5 -14 -1 -27M9 34q-3 -12 0 -24" />
  </>
);

export const guard: Character = {
  body: { hipX: 44, hipY: -300, shoulderX: 99, shoulderY: -556, neckY: -610, upperArm: 122, foreArm: 118, thigh: 130, shin: 127, scale: 0.86 },
  rest: {
    front: { y: 0, lean: 0, head: 0, handL: { x: -174, y: -336 }, handR: { x: 174, y: -336 }, footL: { x: -46, y: -44 }, footR: { x: 46, y: -44 } },
    side: { y: 0, lean: 0, head: 0, handL: { x: 40, y: -330 }, handR: { x: 22, y: -326 }, footL: { x: 6, y: -44 }, footR: { x: -8, y: -44 } },
  },
  seed: 0,
  Head, Torso, Over, Foot, Hand,
  arm: { fill: COAT, shade: COAT_SH, w: [72, 54] },
  leg: { fill: "#4a4f63", shade: "#3b3f51", w: [86, 74] },
};

/** Drawn hanging from its grip at (0,0). swing is in degrees. */
export const Lantern: React.FC<{ swing: number; lit: boolean }> = ({ swing, lit }) => (
  <g transform={`rotate(${swing})`}>
    <Stroke d="M-34 36Q0 -36 34 36" />
    <Shape d="M-30 34h60l10 20h-80Z" fill="#6a5a50" shade="#51443c" dx={-8} dy={-3} />
    <Shape d="M-34 54h68v84h-68Z" fill={lit ? "#ffe9a8" : "#dfe9ea"} shade={lit ? "#ffd873" : "#bccdd1"} dx={-12} dy={0} />
    <Stroke w={4} d="M0 54v84" />
    {lit && <path d="M0 68q18 26 0 50q-18 -24 0 -50" fill="#ff9d3c" />}
    <Shape d="M-40 138h80v18h-80Z" fill="#6a5a50" />
  </g>
);
