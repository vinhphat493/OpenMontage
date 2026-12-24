import React from "react";
import type { Character } from "../Actor";
import { Brows, Cheeks, Eyes, Mouth } from "../face";
import type { EyeSpot } from "../face";
import { Shape, Stroke, oval } from "../ink";
import { LIMB, LIMB_SH, Palm, SKIN, SKIN_SH, lift, shoe } from "./parts";

// Chàng thanh niên: an original character.
const COAT = "#6fa36a", COAT_SH = "#558453", TEE = "#fbf6ea", TEE_SH = "#e2dac8";
const HAIR = "#35303a", HAIR_SH = "#26222a", SHINE = "#625b6b";

const FRONT_EYES: EyeSpot[] = [{ x: -44, y: -758, inner: 1 }, { x: 46, y: -758, inner: -1 }];
const SIDE_EYE: EyeSpot[] = [{ x: 68, y: -758, inner: 1 }];

const Head: Character["Head"] = ({ view, face }) =>
  view === "front" ? (
    <>
      <Shape d={oval(-124, -752, 20, 28)} fill={LIMB} w={4.5} />
      <Shape d={oval(124, -752, 20, 28)} fill={LIMB} shade={LIMB_SH} dx={-7} w={4.5} />
      <Shape d="M-120 -812Q-130 -680 -80 -638Q0 -600 80 -638Q130 -680 120 -812Q60 -920 0 -920Q-60 -920 -120 -812Z" fill={SKIN} shade={SKIN_SH} dx={-19} dy={-8} />
      <Shape d="M-128 -766Q-162 -850 -128 -908Q-134 -944 -98 -944Q-76 -976 -34 -960Q-6 -1000 36 -970Q82 -986 98 -942Q140 -930 136 -890Q156 -840 128 -766Q122 -800 110 -830Q92 -822 72 -850Q50 -812 14 -852Q-14 -814 -48 -848Q-70 -812 -102 -834Q-120 -800 -128 -766Z" fill={HAIR} shade={HAIR_SH} dx={-14} dy={-9} />
      <Stroke w={9} color={SHINE} d="M-84 -918Q-58 -938 -28 -936" />
      <Eyes at={FRONT_EYES} rx={21} ry={25} face={face} />
      <Brows at={lift(FRONT_EYES, -44)} half={28} w={10} mood={face.mood} />
      <Cheeks at={[{ x: -88, y: -706 }, { x: 92, y: -706 }]} />
      <Stroke w={4.5} d="M-2 -736q15 12 1 20" />
      <Mouth x={2} y={-684} k={1.1} face={face} />
    </>
  ) : (
    <>
      <Shape d="M-110 -812Q-126 -676 -62 -636Q0 -612 58 -628Q106 -644 116 -688Q118 -700 120 -708Q142 -716 124 -738Q132 -782 116 -826Q60 -920 0 -920Q-84 -912 -110 -812Z" fill={SKIN} shade={SKIN_SH} dx={-14} dy={-9} />
      <Shape d="M-114 -676Q-158 -750 -136 -846Q-150 -902 -104 -920Q-92 -966 -44 -954Q-8 -996 34 -964Q82 -974 100 -930Q146 -916 136 -866Q142 -836 126 -812Q110 -826 98 -852Q74 -816 44 -850Q24 -806 -2 -796Q-24 -806 -42 -776Q-46 -728 -72 -686Q-96 -664 -114 -676Z" fill={HAIR} shade={HAIR_SH} dx={-14} dy={-9} />
      <Stroke w={9} color={SHINE} d="M-72 -920Q-44 -938 -12 -934" />
      <Shape d={oval(-24, -748, 20, 28)} fill={LIMB} shade={LIMB_SH} dx={-7} w={4.5} />
      <Eyes at={SIDE_EYE} rx={17} ry={25} face={face} />
      <Brows at={lift(SIDE_EYE, -44)} half={24} w={10} mood={face.mood} />
      <Cheeks at={[{ x: 34, y: -700 }]} />
      <Mouth x={84} y={-680} k={0.75} face={face} />
    </>
  );

const Torso: Character["Torso"] = ({ view }) =>
  view === "front" ? (
    <>
      <Shape d="M-106 -628Q-116 -680 -60 -690Q0 -700 60 -690Q116 -680 106 -628Q0 -590 -106 -628Z" fill={COAT} shade={COAT_SH} dx={-14} />
      <Shape d="M-112 -628Q0 -660 112 -628Q140 -480 134 -308Q0 -280 -134 -308Q-140 -480 -112 -628Z" fill={COAT} shade={COAT_SH} dx={-24} dy={-4} />
      <Shape d="M-48 -642Q0 -606 48 -642Q32 -470 40 -294Q0 -288 -40 -294Q-32 -470 -48 -642Z" fill={TEE} shade={TEE_SH} dx={-12} dy={-4} w={4.5} />
      <Shape d="M-30 -648Q0 -618 30 -648Q30 -666 0 -666Q-30 -666 -30 -648Z" fill={LIMB} w={4} />
      <Stroke w={5} color={TEE} d="M-62 -624q-8 40 -2 74M62 -624q8 40 2 74" />
      <Stroke w={3.5} d="M-116 -396L-72 -354L-74 -304M116 -396L72 -354L74 -304" />
    </>
  ) : (
    <>
      <Shape d="M-62 -630Q0 -654 58 -632Q104 -560 112 -450Q118 -370 106 -306Q0 -282 -98 -308Q-112 -420 -98 -520Q-88 -596 -62 -630Z" fill={TEE} shade={TEE_SH} dx={-10} dy={-4} />
      <Shape d="M-62 -630Q-20 -648 28 -642Q66 -560 72 -450Q76 -360 64 -292Q-20 -284 -98 -308Q-112 -420 -98 -520Q-88 -596 -62 -630Z" fill={COAT} shade={COAT_SH} dx={-20} dy={-4} />
      <Stroke w={3.5} d="M52 -400L8 -352L8 -296" />
      <Shape d="M-52 -668Q-124 -650 -128 -586Q-96 -548 -40 -574Q26 -600 44 -644Q0 -660 -52 -668Z" fill={COAT} shade={COAT_SH} dx={-12} />
      <Stroke w={5} color={TEE} d="M36 -624q12 38 8 70" />
    </>
  );

export const youth: Character = {
  body: { hipX: 42, hipY: -318, shoulderX: 92, shoulderY: -582, neckY: -636, upperArm: 126, foreArm: 122, thigh: 140, shin: 137, scale: 0.86 },
  rest: {
    front: { y: 0, lean: 0, head: 0, handL: { x: -166, y: -354 }, handR: { x: 166, y: -354 }, footL: { x: -46, y: -44 }, footR: { x: 46, y: -44 } },
    side: { y: 0, lean: 0, head: 0, handL: { x: 42, y: -348 }, handR: { x: 24, y: -344 }, footL: { x: 6, y: -44 }, footR: { x: -8, y: -44 } },
  },
  seed: 1.7,
  Head, Torso, Foot: shoe("#f1ece0", "#cfc7b6"), Hand: Palm,
  arm: { fill: COAT, shade: COAT_SH, w: [68, 52] },
  leg: { fill: "#5577a0", shade: "#446187", w: [82, 70] },
};
