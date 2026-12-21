import React from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useVideoConfig } from "remotion";
import timings from "./science.timings.json";
import { Layer, useSec, fadeIn, fadeOut, txt, SafeZones } from "../core";
import { THEME as C } from "../theme";
import {
  SpaceBg,
  Planet,
  spinPos,
  WhatIfTitle,
  CountUp,
  Callout,
  ScaleBar,
  Orbit,
  Pill,
  FlowArrow,
  Highlight,
} from "../science";
import { Captions, Cap, musicVolume } from "../captions";

// Scene 1: question + spinning planet with an (illustrative) moon
const Hook: React.FC = () => {
  const { t } = useSec();
  return (
    <Layer>
      <WhatIfTitle lines={["Trái Đất quay", "nhanh cỡ nào?"]} y={330} size={92} />
      <Orbit cx={540} cy={900} r={400} periodSec={6} body={34} color="#dee2e6" phase={200} />
      <Planet id="hook" cx={540} cy={900} spin={spinPos(t, 220)} equator />
      <Callout from={[275, 900]} to={[230, 640]} label="Xích đạo" start={1.0} />
      <text x={540} y={1290} textAnchor="middle" opacity={0.8 * fadeIn(t, 0.5)} {...txt(30, "#ced4da", 500)}>
        minh hoạ, không đúng tỉ lệ
      </text>
    </Layer>
  );
};

// Scene 2: sourced number + true-proportion comparison
const Fact: React.FC = () => {
  const { t } = useSec();
  return (
    <Layer>
      <Planet id="fact" cx={540} cy={640} scale={0.7} spin={spinPos(t, 260)} equator />
      <g opacity={fadeIn(t, 0.3) * fadeOut(t, 2.2)}>
        <FlowArrow d="M 300 640 L 800 640" color={C.yellow} speed={12} width={8} />
      </g>
      <Highlight cx={540} cy={640} rx={210} ry={40} start={0.4} color={C.yellow} />
      <CountUp to={1670} unit=" km/h" start={0.3} x={540} y={1000} size={120} />
      <text x={540} y={1065} textAnchor="middle" opacity={fadeIn(t, 0.5)} {...txt(44)}>
        tốc độ mặt đất ở xích đạo
      </text>
      <ScaleBar
        x={120}
        y={1180}
        max={1670}
        value={1670}
        maxLen={680}
        color={C.yellow}
        label="Mặt đất ở xích đạo"
        start={2.5}
      />
      <ScaleBar
        x={120}
        y={1290}
        max={1670}
        value={408}
        maxLen={680}
        color={C.blue}
        label="Gió mạnh nhất từng đo: 408 km/h"
        start={3.1}
      />
      <Pill x={540} y={300} w={420} label="SỐ LIỆU THẬT" color={C.red} opacity={fadeIn(t, 0.2)} />
    </Layer>
  );
};

const SCENES: Record<string, React.FC> = { hook: Hook, fact: Fact };

export const ScienceDemo: React.FC<{ guides?: boolean }> = ({ guides }) => {
  const { fps } = useVideoConfig();
  const caps = timings.captions as Cap[];
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070f" }}>
      <SpaceBg />
      {timings.scenes.map((s) => {
        const Comp = SCENES[s.id];
        const from = Math.round(s.start * fps);
        return (
          <Sequence key={s.id} from={from} durationInFrames={Math.round(s.end * fps) - from} name={s.id}>
            <Comp />
          </Sequence>
        );
      })}
      <Captions caps={caps} />
      {timings.audio ? <Audio src={staticFile(timings.audio)} /> : null}
      {timings.music ? (
        <Audio src={staticFile(timings.music)} volume={(f) => musicVolume(f / fps, caps, timings.total)} />
      ) : null}
      <SafeZones show={guides} />
    </AbsoluteFill>
  );
};
