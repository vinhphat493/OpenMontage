import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Layer, useSec, fadeIn, txt, clamp, SafeZones, W, H } from "../core";
import { WhatIfTitle } from "../science";
import { SilhouetteGrid, Silhouette, IllustrationTag, DayCounter } from "../story";
import { Captions } from "../captions";

// Template only: shows the true-story pieces (day counter, silhouettes, illustration tag).
// A real story replaces the labels with facts from a sourced script.
const Bg: React.FC = () => (
  <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    <defs>
      <linearGradient id="story-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3a291f" />
        <stop offset="100%" stopColor="#120b07" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#story-bg)" />
  </svg>
);

const Scene: React.FC = () => {
  const { t } = useSec();
  const shown = Math.round(interpolate(t, [0.8, 2.2], [0, 12], clamp));
  return (
    <Layer fade={false}>
      <WhatIfTitle lines={["Khung mẫu", "chuyện có thật"]} y={360} size={84} color="#FFD43B" />
      <rect
        x={200}
        y={700}
        width={680}
        height={360}
        rx={30}
        fill="#6b513f"
        stroke="#000"
        strokeWidth={6}
        opacity={fadeIn(t, 0.3)}
      />
      <SilhouetteGrid x={300} y={830} n={12} cols={6} gap={96} visible={shown} s={1.3} />
      <g opacity={fadeIn(t, 2.6)}>
        <Silhouette x={540} y={1215} s={2} hat="helmet" lamp />
        <text x={540} y={1258} textAnchor="middle" {...txt(40, "#fff", 700)}>
          người thật vẽ dạng bóng
        </text>
      </g>
      <IllustrationTag />
    </Layer>
  );
};

export const StoryDemo: React.FC<{ guides?: boolean }> = ({ guides }) => (
  <AbsoluteFill style={{ backgroundColor: "#0b0705" }}>
    <Bg />
    <Scene />
    <DayCounter
      keys={[
        [0.5, 1],
        [3.5, 17],
      ]}
    />
    <Captions caps={[{ text: "Bộ đếm ngày, người dạng bóng, nhãn minh hoạ.", start: 0.3, end: 4.9 }]} />
    <SafeZones show={guides} />
  </AbsoluteFill>
);
