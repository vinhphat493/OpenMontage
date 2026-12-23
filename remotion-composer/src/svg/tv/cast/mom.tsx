import React from "react";
import type { Character } from "../Actor";
import { Brows, Cheeks, Eyes, Mouth } from "../face";
import type { EyeSpot } from "../face";
import { Shape, Stroke, oval } from "../ink";
import { LIMB, LIMB_SH, Palm, SKIN, SKIN_SH, lift, shoe } from "./parts";

// Người mẹ: an original character.
const BLOUSE = "#ee8a78", BLOUSE_SH = "#d46c5b", COLLAR = "#fff3e2", COLLAR_SH = "#ead9c2";
const HAIR = "#54322a", HAIR_SH = "#3f241e", SHINE = "#86594a", GOLD = "#f0c04a";

const FRONT_EYES: EyeSpot[] = [{ x: -46, y: -704, inner: 1 }, { x: 48, y: -704, inner: -1 }];
const SIDE_EYE: EyeSpot[] = [{ x: 66, y: -704, inner: 1 }];

const Head: Character["Head"] = ({ view, face }) =>
  view === "front" ? (
    <>
      <Shape d={oval(112, -616, 50, 44)} fill={HAIR} shade={HAIR_SH} dx={-12} />
      <Stroke w={3.5} color={SHINE} d="M92 -632q22 -18 44 -4M94 -612q24 -14 48 2" />
      <Shape d="M-134 -716Q-160 -900 0 -908Q160 -900 134 -716Q138 -654 112 -622L-112 -622Q-138 -654 -134 -716Z" fill={HAIR} shade={HAIR_SH} />
      <Shape d={oval(-124, -696, 18, 25)} fill={LIMB} w={4.5} />
      <Shape d={oval(124, -696, 18, 25)} fill={LIMB} shade={LIMB_SH} dx={-6} w={4.5} />
      <Shape d={oval(-124, -664, 8)} fill={GOLD} w={3.5} />
      <Shape d={oval(124, -664, 8)} fill={GOLD} w={3.5} />
      <Shape d="M-120 -760Q-132 -634 -76 -592Q0 -552 76 -592Q132 -634 120 -760Q60 -860 0 -860Q-60 -860 -120 -760Z" fill={SKIN} shade={SKIN_SH} dx={-18} dy={-8} />
      <Shape d="M-134 -712Q-164 -900 0 -908Q164 -900 134 -712Q126 -754 94 -782Q20 -786 -38 -836Q-62 -780 -114 -756Q-130 -742 -134 -712Z" fill={HAIR} shade={HAIR_SH} dx={-14} dy={-9} />
      <Stroke w={9} color={SHINE} d="M8 -884Q58 -880 92 -850" />
      <Eyes at={FRONT_EYES} rx={22} ry={28} face={face} />
      <Stroke w={5} d="M-68 -716l-14 -6M70 -716l14 -6" />
      <Brows at={lift(FRONT_EYES, -47)} half={25} w={5} mood={face.mood} />
      <Cheeks at={[{ x: -84, y: -654 }, { x: 88, y: -654 }]} />
      <Stroke w={4.5} d="M0 -680q9 7 0 13" />
      <Mouth x={1} y={-636} face={face} />
    </>
  ) : (
    <>
      <Shape d={oval(-126, -640, 50, 46)} fill={HAIR} shade={HAIR_SH} dx={-12} />
      <Stroke w={3.5} color={SHINE} d="M-154 -656q24 -20 46 -8M-154 -634q24 -16 48 0" />
      <Shape d="M-112 -760Q-128 -620 -62 -590Q0 -566 54 -582Q102 -598 112 -638Q114 -650 118 -656Q136 -664 120 -682Q130 -726 112 -770Q64 -864 0 -864Q-84 -860 -112 -760Z" fill={SKIN} shade={SKIN_SH} dx={-14} dy={-9} />
      <Shape d="M-116 -622Q-160 -700 -138 -800Q-104 -906 4 -908Q122 -902 130 -768Q92 -776 62 -822Q34 -770 -14 -754Q-34 -734 -40 -700Q-52 -650 -84 -618Q-102 -612 -116 -622Z" fill={HAIR} shade={HAIR_SH} dx={-14} dy={-9} />
      <Stroke w={9} color={SHINE} d="M-62 -874Q-28 -890 10 -888" />
      <Shape d={oval(-22, -698, 18, 25)} fill={LIMB} shade={LIMB_SH} dx={-6} w={4.5} />
      <Shape d={oval(-22, -666, 8)} fill={GOLD} w={3.5} />
      <Eyes at={SIDE_EYE} rx={17} ry={28} face={face} />
      <Stroke w={5} d="M48 -718l-13 -7" />
      <Brows at={lift(SIDE_EYE, -47)} half={21} w={5} mood={face.mood} />
      <Cheeks at={[{ x: 34, y: -652 }]} />
      <Mouth x={82} y={-634} k={0.7} face={face} />
    </>
  );

const Torso: Character["Torso"] = ({ view }) =>
  view === "front" ? (
    <>
      <Shape d="M-96 -582Q0 -608 96 -582Q118 -500 104 -424Q112 -340 124 -276Q0 -250 -124 -276Q-112 -340 -104 -424Q-118 -500 -96 -582Z" fill={BLOUSE} shade={BLOUSE_SH} dx={-22} dy={-5} />
      <Stroke w={4} d="M0 -530L0 -266" />
      {[-480, -424, -368].map((y) => <Shape key={y} d={oval(14, y, 7.5)} fill={COLLAR} w={3.5} />)}
      <Stroke w={3.5} d="M-100 -420q26 10 54 6M100 -420q-26 10 -48 6" />
      <Shape d="M-34 -600L0 -534L34 -600Z" fill={LIMB} w={4} />
      <Shape d="M-42 -604Q-76 -590 -78 -560Q-50 -540 -24 -508L0 -536Z" fill={COLLAR} w={4} />
      <Shape d="M42 -604Q76 -590 78 -560Q50 -540 24 -508L0 -536Z" fill={COLLAR} shade={COLLAR_SH} dx={-8} w={4} />
    </>
  ) : (
    <>
      <Shape d="M-62 -582Q0 -604 52 -584Q94 -520 82 -424Q96 -340 100 -278Q0 -250 -94 -280Q-98 -360 -80 -430Q-92 -520 -62 -582Z" fill={BLOUSE} shade={BLOUSE_SH} dx={-20} dy={-5} />
      <Stroke w={3.5} d="M-76 -424q30 12 62 8" />
      {[-470, -414, -358].map((y, i) => <Shape key={y} d={oval([72, 70, 78][i], y, 6, 7.5)} fill={COLLAR} w={3.5} />)}
      <Shape d="M-30 -604Q20 -596 60 -598Q74 -566 62 -528Q30 -538 -14 -546Q-40 -570 -30 -604Z" fill={COLLAR} shade={COLLAR_SH} dx={-8} w={4} />
    </>
  );

export const mom: Character = {
  body: { hipX: 40, hipY: -288, shoulderX: 82, shoulderY: -536, neckY: -590, upperArm: 116, foreArm: 112, thigh: 126, shin: 121, scale: 0.86 },
  rest: {
    front: { y: 0, lean: 0, head: 0, handL: { x: -150, y: -328 }, handR: { x: 150, y: -328 }, footL: { x: -42, y: -39 }, footR: { x: 42, y: -39 } },
    side: { y: 0, lean: 0, head: 0, handL: { x: 38, y: -322 }, handR: { x: 22, y: -318 }, footL: { x: 6, y: -39 }, footR: { x: -8, y: -39 } },
  },
  seed: 1.1,
  Head, Torso, Foot: shoe("#b98a5e", "#9a7048", 0.88), Hand: Palm,
  arm: { fill: BLOUSE, shade: BLOUSE_SH, w: [62, 48] },
  leg: { fill: "#4f8f92", shade: "#3d7578", w: [82, 72] },
};
