import React from "react";
import type { Character } from "../Actor";
import { Brows, Cheeks, Eyes, Mouth } from "../face";
import type { EyeSpot } from "../face";
import { Shape, Stroke, oval } from "../ink";
import type { View } from "../skeleton";

// Cô bé áo mưa: an original character.
const SKIN = "#f9cda6", SKIN_SH = "#eab38a", LIMB = "#f4c39b", LIMB_SH = "#e0a67d";
const COAT = "#f6cf57", COAT_SH = "#dcae37", HAIR = "#4a3028", HAIR_SH = "#38231d", TIE = "#58b0a4";

const FRONT_EYES: EyeSpot[] = [{ x: -50, y: -428, inner: 1 }, { x: 54, y: -428, inner: -1 }];
const SIDE_EYE: EyeSpot[] = [{ x: 74, y: -426, inner: 1 }];
const lift = (at: EyeSpot[], dy: number) => at.map((e) => ({ ...e, y: e.y + dy }));

/** Hangs on the left of the head; the right one is its mirror image. */
const Braid: React.FC<{ swing: number; at?: string }> = ({ swing, at }) => (
  <g transform={at}>
    <g transform={`rotate(${swing} -112 -440)`}>
      <Shape d="M-120 -452Q-168 -430 -160 -372Q-190 -330 -158 -300Q-172 -262 -146 -236L-126 -240Q-110 -272 -128 -300Q-104 -334 -122 -372Q-100 -400 -96 -440Z" fill={HAIR} shade={HAIR_SH} dx={-8} />
      <Shape d={oval(-138, -246, 17, 12)} fill={TIE} w={4} />
    </g>
  </g>
);

const Head: Character["Head"] = ({ view, face, t, tilt }) => {
  const sway = -0.6 * tilt + 1.5 * Math.sin(t * 2.1);
  return view === "front" ? (
    <>
      <Braid swing={sway} />
      <Braid swing={-sway} at="scale(-1 1)" />
      <Shape d={oval(-134, -440, 19, 24)} fill={LIMB} w={4.5} />
      <Shape d={oval(134, -440, 19, 24)} fill={LIMB} shade={LIMB_SH} dx={-6} w={4.5} />
      <Shape d="M-134 -470Q-150 -350 -76 -326Q0 -308 76 -326Q150 -350 134 -470Q90 -580 0 -580Q-90 -580 -134 -470Z" fill={SKIN} shade={SKIN_SH} dx={-18} dy={-8} />
      <Shape d="M-140 -440Q-164 -600 0 -606Q164 -600 140 -440Q122 -470 116 -506Q70 -480 34 -516Q-10 -474 -62 -510Q-92 -476 -118 -500Q-124 -466 -140 -440Z" fill={HAIR} shade={HAIR_SH} dx={-16} dy={-10} />
      <Stroke d="M-84 -566Q-50 -588 -10 -588" w={9} color="#7a5546" />
      <Eyes at={FRONT_EYES} rx={23} ry={28} face={face} />
      <Brows at={lift(FRONT_EYES, -47)} half={25} w={5} mood={face.mood} />
      <Cheeks at={[{ x: -90, y: -382 }, { x: 94, y: -382 }]} />
      <Stroke w={4.5} d="M0 -404q8 6 0 12" />
      <Mouth x={2} y={-368} face={face} />
    </>
  ) : (
    <>
      <Shape d="M-126 -470Q-144 -350 -72 -326Q0 -308 58 -322Q108 -334 118 -378Q120 -390 124 -396Q142 -402 126 -420Q138 -466 116 -506Q76 -580 0 -580Q-86 -580 -126 -470Z" fill={SKIN} shade={SKIN_SH} dx={-14} dy={-9} />
      <Shape d="M-126 -372Q-172 -440 -140 -520Q-100 -606 6 -606Q128 -602 138 -478Q110 -482 92 -514Q64 -480 32 -510Q22 -476 8 -458Q-14 -478 -30 -450Q-40 -404 -72 -376Q-98 -360 -126 -372Z" fill={HAIR} shade={HAIR_SH} dx={-16} dy={-10} />
      <Stroke d="M-60 -578Q-26 -592 12 -588" w={9} color="#7a5546" />
      <Shape d={oval(-14, -430, 18, 23)} fill={LIMB} shade={LIMB_SH} dx={-6} w={4.5} />
      <Braid swing={sway} at="translate(42 36)" />
      <Eyes at={SIDE_EYE} rx={18} ry={28} face={face} />
      <Brows at={lift(SIDE_EYE, -47)} half={21} w={5} mood={face.mood} />
      <Cheeks at={[{ x: 42, y: -378 }]} />
      <Mouth x={88} y={-366} k={0.7} face={face} />
    </>
  );
};

const Torso: Character["Torso"] = ({ view }) =>
  view === "front" ? (
    <>
      <Shape d="M-66 -330Q0 -348 66 -330Q104 -230 116 -122Q0 -92 -116 -122Q-104 -230 -66 -330Z" fill={COAT} shade={COAT_SH} dx={-20} dy={-5} />
      <Stroke w={4} d="M0 -318L0 -108" />
      {[-220, -190, -150].map((y) => <Shape key={y} d={oval(15, y, 7.5)} fill="#fff6da" w={3.5} />)}
    </>
  ) : (
    <>
      <Shape d="M-52 -328Q0 -344 48 -328Q78 -230 94 -120Q0 -94 -100 -124Q-84 -230 -52 -328Z" fill={COAT} shade={COAT_SH} dx={-18} dy={-5} />
      {[-206, -172, -138].map((y, i) => <Shape key={y} d={oval(62 + i * 5, y, 6, 7.5)} fill="#fff6da" w={3.5} />)}
    </>
  );

const Foot: Character["Foot"] = ({ view, side, shin }) => {
  // The boot shaft follows the shin while the sole stays level.
  const s = Math.max(-0.8, Math.min(0.8, shin)) * -46;
  return (
    <Shape
      d={view === "side"
        ? `M${s - 25} -48L${s + 25} -48L25 -8Q54 0 52 36L-28 36Q-30 4 -25 -8Z`
        : `M${s - 25} -48L${s + 25} -48L${side > 0 ? "25 -2Q50 4 48 36L-25 36L-25 -2Z" : "25 -2L25 36L-48 36Q-50 4 -25 -2Z"}`}
      fill="#d8504a" shade="#b43c38" dx={-10}
    />
  );
};

const Hand: Character["Hand"] = () => <Shape d={oval(0, 2, 18, 17)} fill={SKIN} shade={SKIN_SH} dx={-5} dy={-4} w={4} />;

export const girl: Character = {
  body: { hipX: 31, hipY: -144, shoulderX: 62, shoulderY: -300, neckY: -326, upperArm: 62, foreArm: 60, thigh: 58, shin: 52, scale: 0.88 },
  rest: {
    front: { y: 0, lean: 0, head: 0, handL: { x: -36, y: -240 }, handR: { x: 40, y: -240 }, footL: { x: -32, y: -36 }, footR: { x: 32, y: -36 } },
    side: { y: 0, lean: 0, head: 0, handL: { x: 66, y: -238 }, handR: { x: 56, y: -234 }, footL: { x: 5, y: -36 }, footR: { x: -5, y: -36 } },
  },
  seed: 0.5,
  Head, Torso, Foot, Hand,
  arm: { fill: COAT, shade: COAT_SH, w: [50, 44] },
  lap: { fill: COAT, shade: COAT_SH },
  leg: { fill: LIMB, shade: LIMB_SH, w: [42, 40] },
};

/** Held in the resting pose: between both hands from the front, sticking out ahead from the side. */
export const Ticket: React.FC<{ view: View }> = ({ view }) => (
  <g transform={view === "front" ? "translate(-84 -42)" : "translate(-6 -44)"}>
    <Shape d={view === "front" ? "M0 0h92v44h-92Z" : "M0 0h56v38h-56Z"} fill="#fff8ea" shade="#eadfc6" dx={-8} w={4} />
    <Stroke w={3.5} color="#c98a5a" d={view === "front" ? "M14 14h50M14 28h34" : "M24 13h20M24 25h14"} />
  </g>
);
