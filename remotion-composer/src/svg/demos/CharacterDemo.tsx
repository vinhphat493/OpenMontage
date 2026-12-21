import React from "react";
import { AbsoluteFill, Audio, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import sfxUrl from "./sfx-character.mp3";
import { W, H, clamp, seg, lerp, FONT, SafeZones } from "../core";
import {
  Character,
  REST,
  Pose,
  FaceState,
  FACE,
  HandShape,
  walk,
  reach,
  chestPoint,
  handAt,
  mouthFromWords,
  GROUND,
} from "../rig";
import { Smear, trail, ImpactWord } from "../effects";
import { BE_HAT } from "./characters";

// Timeline (seconds)
// 0.0-1.3  Bé Hạt walks in from the left, 3 steps
// 1.3-1.6  stops, eyes wide, looks at the viewer
// 1.6-3.4  waves (hand on an arc above the head, IK) and says "Xin chào!" at 1.8 s
// 3.4-4.0  happy eyes, hand back down
const VOICE_AT = 1.8;
const WORDS: [number, number][] = [
  [0.05, 0.3],
  [0.36, 0.72],
]; // "Xin" "chào", relative to VOICE_AT
const LINE = { text: "Xin chào!", a: 1.75, b: 2.75 };

const hatAt = (t: number) => {
  const b = BE_HAT.body;
  let p: Pose = { ...REST, x: 160, ...walk(t, 0, 1.3, 160, 470, 3) };
  // after the walk: relax, small lean back when waving
  const wave = seg(t, 1.6, 1.85) * (1 - seg(t, 3.3, 3.6));
  p.lean = lerp(5, 0, seg(t, 1.2, 1.5)) - 3 * wave;
  p.head = lerp(p.head, 4, seg(t, 1.3, 1.6));
  // front hand: rest -> waving arc above the head -> rest
  const restF = handAt(b, p, true);
  // Wave target in torso coordinates: forward of the shoulder and clear of the big head.
  // Kid arms are short (ua + fa = 104 px): a target out of reach just stretches the arm toward it.
  const arc = Math.sin((t - 1.6) * 11); // wave left-right
  const waveTarget = chestPoint(b, p, 108 + 12 * arc, -132 - 8 * Math.abs(arc));
  const target = { x: lerp(restF.x, waveTarget.x, wave), y: lerp(restF.y, waveTarget.y, wave) };
  if (t > 1.3) p = reach(b, p, true, target);
  // back hand resting on the belly while waving
  if (t > 1.3)
    p = reach(b, p, false, {
      x: lerp(handAt(b, p, false).x, chestPoint(b, p, 20, -30).x, wave),
      y: lerp(handAt(b, p, false).y, chestPoint(b, p, 20, -30).y, wave),
    });
  const handF: HandShape = wave > 0.5 ? "open" : "rest";
  const fs: FaceState = { ...FACE, look: 0.3 };
  if (t > 1.3 && t < 1.6) {
    fs.eyes = "wide";
    fs.mouth = "o";
    fs.turn = 0.4;
  }
  if (t >= 1.6) {
    fs.turn = 0.5;
    fs.mouth = "smile";
  }
  if (t >= LINE.a && t < LINE.b) fs.mouth = mouthFromWords(t, VOICE_AT, WORDS, "smile");
  if (t >= 3.0) {
    fs.eyes = "smile";
    fs.mouth = "grin";
  }
  return { pose: p, fs, handF };
};

const Background: React.FC = () => (
  <g>
    <rect width={W} height={H} fill="#DFF3FF" />
    <circle cx={860} cy={420} r={90} fill="#FFE066" />
    <path
      d={`M 0 ${GROUND - 260} Q 300 ${GROUND - 340} 600 ${GROUND - 260} T 1080 ${GROUND - 280} V ${GROUND} H 0 Z`}
      fill="#B2F2BB"
    />
    <rect y={GROUND} width={W} height={H - GROUND} fill="#8CE99A" />
    <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke="#2A1A16" strokeWidth={5} />
  </g>
);

// Dialogue subtitle: upper third (safe zone), because the character fills the lower half.
const Subtitle: React.FC<{ t: number }> = ({ t }) => {
  if (t < LINE.a || t >= LINE.b) return null;
  const o = interpolate(t, [LINE.a, LINE.a + 0.1, LINE.b - 0.12, LINE.b], [0, 1, 1, 0], clamp);
  return (
    <text
      x={480}
      y={430}
      textAnchor="middle"
      dominantBaseline="middle"
      fontFamily={FONT}
      fontWeight={700}
      fontSize={64}
      fill="#fff"
      stroke="#1B1B1B"
      strokeWidth={12}
      paintOrder="stroke"
      strokeLinejoin="round"
      opacity={o}
    >
      {LINE.text}
    </text>
  );
};

// Camera: zoom the whole scene around a point so the character reads big on a phone.
// With k = 1.3 the floor (y 1470) lands at screen y = CAM.y + (1470 - CAM.y) * k = 1450, above the bottom UI band.
const CAM = { x: 480, y: 1537, k: 1.3 };

export const CharacterDemo: React.FC<{ guides?: boolean }> = ({ guides }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const h = hatAt(t);
  const handPath = trail((tt) => handAt(BE_HAT.body, hatAt(tt).pose, true), t, fps);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(${CAM.x} ${CAM.y}) scale(${CAM.k}) translate(${-CAM.x} ${-CAM.y})`}>
          <Background />
          <Smear pts={handPath} r={14} color={BE_HAT.colors.top} minSpeed={10} />
          <Character d={BE_HAT} pose={h.pose} fs={h.fs} t={t} handF={h.handF} blinkOffset={0.7} />
          <ImpactWord
            t={t}
            at={1.32}
            x={h.pose.x + 120}
            y={GROUND - 420}
            text="!"
            size={120}
            rot={10}
            hold={0.3}
          />
        </g>
        <Subtitle t={t} />
        <rect width={W} height={H} fill="#000" opacity={interpolate(t, [0, 0.25], [1, 0], clamp)} />
      </svg>
      <Audio src={sfxUrl} />
      <SafeZones show={guides} />
    </AbsoluteFill>
  );
};
