import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "./fonts";
export { FONT };

// ---------- Frame + safe zones (YouTube Shorts / TikTok / Reels, 9:16) ----------
export const W = 1080,
  H = 1920;
// Keep text and key action out of these bands: the app's title/description sits at the
// bottom, the like/comment/share column on the right, the search/back bar at the top.
export const SAFE = { top: 220, bottom: 420, right: 160, left: 60 };
export const SAFE_BOX = { x0: SAFE.left, y0: SAFE.top, x1: W - SAFE.right, y1: H - SAFE.bottom }; // 60..920 x 220..1500

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Seconds-based helpers. ALL motion is computed from the current frame, never CSS/SMIL clocks.
export const useSec = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return { frame, fps, t: frame / fps, dur: durationInFrames / fps };
};
export const fadeIn = (t: number, a: number, b = a + 0.35) => interpolate(t, [a, b], [0, 1], clamp);
export const fadeOut = (t: number, a: number, b = a + 0.3) => interpolate(t, [a, b], [1, 0], clamp);
// 0 -> 1.2 -> 1 "pop" between a and a+0.22 s
export const pop = (t: number, a: number) => interpolate(t, [a, a + 0.12, a + 0.22], [0, 1.2, 1], clamp);
export const popSpring = (frame: number, fps: number, atSec: number, damping = 10) =>
  spring({ frame: frame - atSec * fps, fps, config: { damping } });
export const smoothstep = (k: number) => k * k * (3 - 2 * k);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// 0..1 progress of t inside [a, b] with optional easing
export const seg = (t: number, a: number, b: number, ease: (k: number) => number = smoothstep) =>
  ease(interpolate(t, [a, b], [0, 1], clamp));

// SVG text style with a dark outline so it reads on any background.
export const txt = (size: number, fill = "#FFFFFF", weight = 700) => ({
  fontSize: size,
  fill,
  stroke: "#000",
  strokeWidth: size >= 80 ? 10 : 6,
  paintOrder: "stroke" as const,
  strokeLinejoin: "round" as const,
  fontFamily: FONT,
  fontWeight: weight,
});

// Full-frame SVG layer with a short fade in/out at the edges of its <Sequence>.
export const Layer: React.FC<{
  children: React.ReactNode;
  fade?: boolean;
  shakeX?: number;
  shakeY?: number;
}> = ({ children, fade = true, shakeX = 0, shakeY = 0 }) => {
  const { t, dur } = useSec();
  const o = fade ? Math.min(fadeIn(t, 0, 0.25), fadeOut(t, dur - 0.25, dur)) : 1;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: o }}
    >
      <g transform={`translate(${shakeX} ${shakeY})`}>{children}</g>
    </svg>
  );
};

// Screen shake: list of [startSec, durationSec, amplitudePx]
export const shakeAt = (t: number, frame: number, shakes: [number, number, number][]) => {
  let x = 0,
    y = 0;
  for (const [a, d, amp] of shakes) {
    if (t >= a && t < a + d) {
      const k = 1 - (t - a) / d;
      x += Math.sin(frame * 2.3) * amp * k;
      y += Math.cos(frame * 1.7) * amp * 0.4 * k;
    }
  }
  return { x, y };
};

// Draw the unsafe bands in red. Turn on with --props=props/guides.json when checking stills.
export const SafeZones: React.FC<{ show?: boolean }> = ({ show }) => {
  if (!show) return null;
  const red = { fill: "#ff0000", opacity: 0.22 };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <rect x={0} y={0} width={W} height={SAFE.top} {...red} />
      <rect x={0} y={H - SAFE.bottom} width={W} height={SAFE.bottom} {...red} />
      <rect x={W - SAFE.right} y={SAFE.top} width={SAFE.right} height={H - SAFE.top - SAFE.bottom} {...red} />
      <rect
        x={0}
        y={SAFE.top}
        width={SAFE.left}
        height={H - SAFE.top - SAFE.bottom}
        fill="#ff9900"
        opacity={0.18}
      />
    </svg>
  );
};
