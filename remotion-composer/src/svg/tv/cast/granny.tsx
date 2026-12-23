import React from "react";
import type { Character } from "../Actor";
import { Brows, Cheeks, Eyes, Mouth } from "../face";
import type { EyeSpot } from "../face";
import { INK, Shape, Stroke, oval } from "../ink";
import { LIMB, LIMB_SH, Palm, SKIN, SKIN_SH, lift, shoe } from "./parts";

// Bà cụ: an original character.
const SHIRT = "#9676b8", SHIRT_SH = "#7a5d9b", HAIR = "#e9e6e1", HAIR_SH = "#c9c4bd", LINE = "#b9b3ab";
const WRINKLE = "#d49a74", RIM = "#a8703f";

const FRONT_EYES: EyeSpot[] = [{ x: -46, y: -630, inner: 1 }, { x: 48, y: -630, inner: -1 }];
const SIDE_EYE: EyeSpot[] = [{ x: 66, y: -628, inner: 1 }];

const Lens: React.FC<{ x: number; y: number; rx: number }> = ({ x, y, rx }) => (
  <>
    <path d={oval(x, y, rx, 38)} fill="none" stroke={INK} strokeWidth={9} />
    <path d={oval(x, y, rx, 38)} fill="none" stroke={RIM} strokeWidth={4} />
  </>
);

const Head: Character["Head"] = ({ view, face }) =>
  view === "front" ? (
    <>
      <Shape d={oval(0, -816, 54, 44)} fill={HAIR} shade={HAIR_SH} dx={-12} />
      <Stroke w={3.5} color={LINE} d="M-30 -828q30 -22 60 0M-34 -808q34 -20 68 2" />
      <Shape d={oval(-122, -622, 19, 27)} fill={LIMB} w={4.5} />
      <Shape d={oval(122, -622, 19, 27)} fill={LIMB} shade={LIMB_SH} dx={-6} w={4.5} />
      <Shape d="M-118 -680Q-134 -556 -82 -516Q0 -480 82 -516Q134 -556 118 -680Q60 -780 0 -780Q-60 -780 -118 -680Z" fill={SKIN} shade={SKIN_SH} dx={-18} dy={-8} />
      <Shape d="M-124 -640Q-156 -792 0 -800Q156 -792 124 -640Q118 -700 76 -716Q28 -726 0 -768Q-28 -726 -76 -716Q-118 -700 -124 -640Z" fill={HAIR} shade={HAIR_SH} dx={-14} dy={-8} />
      <Stroke w={3.5} color={LINE} d="M-14 -778Q-50 -738 -104 -720M14 -778Q50 -738 104 -720M-60 -778Q-96 -760 -116 -724M60 -778Q96 -760 114 -726" />
      <Stroke w={3.5} color={WRINKLE} d="M-34 -696q34 -10 68 0M-22 -682q22 -7 44 0M-46 -578q-16 14 -14 30M48 -578q16 14 14 30" />
      <Cheeks at={[{ x: -88, y: -570 }, { x: 92, y: -570 }]} />
      <Eyes at={FRONT_EYES} rx={17} ry={20} face={face} />
      <Lens x={-46} y={-628} rx={38} />
      <Lens x={48} y={-628} rx={38} />
      <Stroke w={5} d="M-8 -634q9 -8 18 0M-84 -632l-32 -8M86 -632l32 -8" />
      <Brows at={lift(FRONT_EYES, -46)} half={24} w={7} color="#f3f0e9" mood={face.mood} />
      <Shape d={oval(1, -596, 16, 13)} fill="#f3b48f" shade="#df9870" dx={-5} dy={-4} w={4} />
      <Mouth x={1} y={-558} k={0.95} face={face} />
    </>
  ) : (
    <>
      <Shape d={oval(-128, -706, 48, 44)} fill={HAIR} shade={HAIR_SH} dx={-12} />
      <Stroke w={3.5} color={LINE} d="M-156 -720q26 -20 52 -4M-158 -700q26 -18 54 0" />
      <Shape d="M-110 -680Q-126 -548 -62 -514Q0 -490 54 -506Q104 -522 114 -562Q118 -586 116 -600Q130 -650 112 -694Q64 -784 0 -784Q-84 -780 -110 -680Z" fill={SKIN} shade={SKIN_SH} dx={-14} dy={-9} />
      <Shape d="M-110 -586Q-150 -650 -128 -724Q-96 -800 4 -800Q114 -796 124 -686Q76 -710 40 -722Q-4 -712 -36 -678Q-44 -620 -78 -582Q-96 -572 -110 -586Z" fill={HAIR} shade={HAIR_SH} dx={-14} dy={-8} />
      <Stroke w={3.5} color={LINE} d="M90 -728Q20 -756 -60 -716Q-98 -690 -108 -640M60 -760Q-10 -784 -88 -738" />
      <Shape d={oval(-20, -620, 19, 27)} fill={LIMB} shade={LIMB_SH} dx={-6} w={4.5} />
      <Stroke w={3.5} color={WRINKLE} d="M52 -694q22 -8 42 0M46 -578q-14 14 -10 30M22 -632l-12 -8M22 -620l-14 2" />
      <Cheeks at={[{ x: 30, y: -566 }]} />
      <Eyes at={SIDE_EYE} rx={14} ry={20} face={face} />
      <Lens x={68} y={-626} rx={31} />
      <Stroke w={5} d="M36 -630L-14 -640" />
      <Brows at={lift(SIDE_EYE, -46)} half={21} w={7} color="#f3f0e9" mood={face.mood} />
      <Shape d={oval(118, -594, 18, 14)} fill="#f3b48f" shade="#df9870" dx={-5} dy={-4} w={4} />
      <Mouth x={82} y={-556} k={0.7} face={face} />
    </>
  );

const Torso: Character["Torso"] = ({ view }) =>
  view === "front" ? (
    <>
      <Shape d="M-88 -512Q0 -536 88 -512Q114 -430 118 -330L128 -206Q0 -182 -128 -206L-118 -330Q-114 -430 -88 -512Z" fill={SHIRT} shade={SHIRT_SH} dx={-22} dy={-5} />
      <Shape d="M-30 -528Q0 -492 30 -528Z" fill={LIMB} w={4} />
      <Stroke w={4} d="M0 -506L0 -194" />
      {[-462, -412, -362, -312].map((y) => <Shape key={y} d={oval(12, y, 6.5)} fill="#efe2f7" w={3} />)}
      <Shape d="M-100 -300h66v70q-33 10 -66 2Z" fill={SHIRT} w={3.5} />
      <Shape d="M100 -300h-66v70q33 10 66 2Z" fill={SHIRT} shade={SHIRT_SH} dx={-8} w={3.5} />
    </>
  ) : (
    <>
      <Shape d="M-74 -510Q0 -534 52 -512Q88 -440 94 -340L108 -208Q0 -184 -104 -210Q-112 -320 -112 -404Q-108 -478 -74 -510Z" fill={SHIRT} shade={SHIRT_SH} dx={-20} dy={-5} />
      {[-450, -398, -346].map((y, i) => <Shape key={y} d={oval([68, 78, 82][i], y, 5, 6.5)} fill="#efe2f7" w={3} />)}
      <Shape d="M-6 -300h70l6 72q-38 8 -72 2Z" fill={SHIRT} shade={SHIRT_SH} dx={-8} w={3.5} />
    </>
  );

export const granny: Character = {
  body: { hipX: 40, hipY: -246, shoulderX: 80, shoulderY: -466, neckY: -514, upperArm: 104, foreArm: 100, thigh: 106, shin: 104, scale: 0.86 },
  rest: {
    front: { y: 0, lean: 0, head: 0, handL: { x: -142, y: -286 }, handR: { x: 156, y: -300 }, footL: { x: -42, y: -37 }, footR: { x: 42, y: -37 } },
    side: { y: 0, lean: 8, head: -5, handL: { x: 74, y: -284 }, handR: { x: 96, y: -302 }, footL: { x: 8, y: -37 }, footR: { x: -8, y: -37 } },
  },
  seed: 2.9,
  Head, Torso, Foot: shoe("#8a5a3c", "#6d442b", 0.84), Hand: Palm,
  arm: { fill: SHIRT, shade: SHIRT_SH, w: [62, 54] },
  leg: { fill: "#3b3842", shade: "#2c2a33", w: [80, 76] },
};

/** Held at the handle, tip on the ground while the hand is 300 above it. */
export const Cane: React.FC = () => (
  <>
    <Stroke w={19} d="M0 288L0 -4Q0 -34 -28 -32Q-46 -30 -46 -12" />
    <Stroke w={10} color="#b07a47" d="M0 288L0 -4Q0 -34 -28 -32Q-46 -30 -46 -12" />
  </>
);
