import React from "react";
import type { Character } from "../Actor";
import { Brows, Cheeks, Eyes, Mouth } from "../face";
import type { EyeSpot } from "../face";
import { Shape, Stroke, oval } from "../ink";
import { LIMB, LIMB_SH, SKIN, SKIN_SH, SmallPalm, lift, shoe } from "./parts";

// Cậu học sinh: an original character.
const SHIRT = "#fbf7ec", SHIRT_SH = "#dcd5c6", RED = "#e0483e", RED_SH = "#bb332b";
const BAG = "#e79a3c", BAG_SH = "#c67c26", HAIR = "#3a2c28", HAIR_SH = "#2a1f1c", SHINE = "#6a5148";

const FRONT_EYES: EyeSpot[] = [{ x: -48, y: -432, inner: 1 }, { x: 50, y: -432, inner: -1 }];
const SIDE_EYE: EyeSpot[] = [{ x: 74, y: -430, inner: 1 }];

const Head: Character["Head"] = ({ view, face }) =>
  view === "front" ? (
    <>
      <Shape d={oval(-136, -430, 23, 28)} fill={LIMB} w={4.5} />
      <Shape d={oval(136, -430, 23, 28)} fill={LIMB} shade={LIMB_SH} dx={-7} w={4.5} />
      <Shape d="M-132 -480Q-146 -362 -80 -332Q0 -304 80 -332Q146 -362 132 -480Q90 -590 0 -590Q-90 -590 -132 -480Z" fill={SKIN} shade={SKIN_SH} dx={-18} dy={-8} />
      <Shape d="M-138 -462Q-160 -604 -10 -608Q-20 -640 14 -654Q6 -630 26 -622Q44 -628 54 -620Q34 -616 32 -606Q160 -592 138 -462Q130 -496 112 -514Q60 -500 30 -532Q-14 -496 -66 -520Q-96 -500 -120 -506Q-134 -486 -138 -462Z" fill={HAIR} shade={HAIR_SH} dx={-15} dy={-9} />
      <Stroke w={9} color={SHINE} d="M-96 -558Q-70 -582 -36 -586" />
      <Eyes at={FRONT_EYES} rx={23} ry={27} face={face} />
      <Brows at={lift(FRONT_EYES, -46)} half={25} w={7} mood={face.mood} />
      <Cheeks at={[{ x: -92, y: -384 }, { x: 96, y: -384 }]} />
      <Stroke w={3} color="#c98a5a" d="M-104 -392h.1M-90 -380h.1M-78 -392h.1M82 -392h.1M96 -380h.1M108 -392h.1" />
      <Stroke w={4.5} d="M-2 -406q9 7 1 13" />
      <Mouth x={2} y={-368} k={1.05} face={face} />
    </>
  ) : (
    <>
      <Shape d="M-124 -478Q-140 -358 -72 -330Q0 -308 58 -324Q108 -336 118 -380Q120 -392 124 -398Q144 -406 127 -424Q138 -470 116 -510Q76 -588 0 -588Q-86 -588 -124 -478Z" fill={SKIN} shade={SKIN_SH} dx={-14} dy={-9} />
      <Shape d="M-120 -388Q-164 -470 -132 -540Q-90 -606 -16 -608Q-26 -640 8 -654Q0 -630 20 -622Q38 -628 48 -620Q28 -616 26 -608Q132 -596 134 -480Q104 -492 88 -524Q56 -496 22 -520Q2 -488 -34 -480Q-52 -468 -54 -440Q-62 -404 -86 -386Q-104 -376 -120 -388Z" fill={HAIR} shade={HAIR_SH} dx={-14} dy={-9} />
      <Stroke w={9} color={SHINE} d="M-76 -570Q-50 -588 -18 -588" />
      <Shape d={oval(-24, -430, 23, 28)} fill={LIMB} shade={LIMB_SH} dx={-7} w={4.5} />
      <Eyes at={SIDE_EYE} rx={18} ry={27} face={face} />
      <Brows at={lift(SIDE_EYE, -46)} half={21} w={7} mood={face.mood} />
      <Cheeks at={[{ x: 38, y: -380 }]} />
      <Stroke w={3} color="#c98a5a" d="M26 -388h.1M40 -376h.1M52 -388h.1" />
      <Mouth x={88} y={-366} k={0.7} face={face} />
    </>
  );

const Torso: Character["Torso"] = ({ view }) =>
  view === "front" ? (
    <>
      <Shape d="M-84 -318Q0 -350 84 -318Q100 -240 90 -168L-90 -168Q-100 -240 -84 -318Z" fill={BAG} shade={BAG_SH} />
      <Shape d="M-64 -332Q0 -350 64 -332Q80 -240 78 -140Q0 -120 -78 -140Q-80 -240 -64 -332Z" fill={SHIRT} shade={SHIRT_SH} dx={-16} dy={-5} />
      <Stroke w={4} d="M0 -290L0 -130" />
      {[-236, -204, -170].map((y) => <Shape key={y} d={oval(11, y, 5.5)} fill="#cfe0ea" w={3} />)}
      <Shape d="M-62 -330Q-46 -250 -56 -180L-76 -180Q-74 -260 -72 -318Z" fill={BAG} w={4} />
      <Shape d="M62 -330Q46 -250 56 -180L76 -180Q74 -260 72 -318Z" fill={BAG} shade={BAG_SH} dx={-5} w={4} />
    </>
  ) : (
    <>
      <Shape d="M-40 -322Q-120 -330 -130 -262Q-140 -190 -118 -156Q-80 -146 -40 -156Z" fill={BAG} shade={BAG_SH} dy={-12} />
      <Shape d="M-128 -214Q-100 -204 -66 -212L-66 -164Q-100 -156 -122 -166Z" fill="#f0b25c" shade={BAG_SH} w={4} />
      <Shape d="M-46 -330Q0 -346 44 -330Q70 -240 68 -140Q0 -120 -64 -142Q-70 -250 -46 -330Z" fill={SHIRT} shade={SHIRT_SH} dx={-15} dy={-5} />
      <Shape d="M-14 -336Q22 -290 6 -226Q-14 -196 -52 -190L-56 -208Q-26 -216 -12 -238Q0 -290 -32 -330Z" fill={BAG} shade={BAG_SH} dx={-4} w={4} />
    </>
  );

const Over: Character["Over"] = ({ view }) =>
  view === "front" ? (
    <>
      <Shape d="M-8 -300Q-34 -262 -30 -226L-4 -246Z" fill={RED} w={4.5} />
      <Shape d="M8 -300Q34 -262 32 -220L4 -246Z" fill={RED} shade={RED_SH} dx={-8} w={4.5} />
      <Shape d="M-62 -334Q0 -302 62 -334Q66 -312 48 -302Q0 -276 -48 -302Q-66 -312 -62 -334Z" fill={RED} shade={RED_SH} dy={-8} w={4.5} />
      <Shape d={oval(0, -294, 14, 13)} fill={RED} shade={RED_SH} dx={-4} dy={-4} w={4.5} />
    </>
  ) : (
    <>
      <Shape d="M42 -302Q66 -268 60 -230L36 -250Q30 -280 34 -300Z" fill={RED} shade={RED_SH} dx={-7} w={4.5} />
      <Shape d="M-52 -338Q0 -306 58 -328Q64 -306 48 -294Q0 -282 -48 -308Q-60 -322 -52 -338Z" fill={RED} shade={RED_SH} dy={-8} w={4.5} />
      <Shape d={oval(42, -296, 12, 13)} fill={RED} shade={RED_SH} dx={-4} dy={-4} w={4.5} />
    </>
  );

export const pupil: Character = {
  body: { hipX: 32, hipY: -150, shoulderX: 60, shoulderY: -304, neckY: -332, upperArm: 66, foreArm: 62, thigh: 60, shin: 59, scale: 0.88 },
  rest: {
    front: { y: 0, lean: 0, head: 0, handL: { x: -100, y: -190 }, handR: { x: 100, y: -190 }, footL: { x: -34, y: -33 }, footR: { x: 34, y: -33 } },
    side: { y: 0, lean: 0, head: 0, handL: { x: 30, y: -186 }, handR: { x: 18, y: -184 }, footL: { x: 5, y: -33 }, footR: { x: -6, y: -33 } },
  },
  seed: 2.3,
  Head, Torso, Over, Foot: shoe("#6b7f9c", "#54667f", 0.75), Hand: SmallPalm,
  arm: { fill: SHIRT, shade: SHIRT_SH, w: [46, 40] },
  leg: { fill: "#3d4a6b", shade: "#2f3a56", w: [58, 52] },
};
