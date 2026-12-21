import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, FONT, SAFE, W, H } from "./core";

export type Cap = { text: string; start: number; end: number };

// Vietnamese captions, one phrase at a time, inside the safe zone (bottom edge at y = 1500,
// right edge at x = 920). Write numbers the way a viewer reads them: "1.670 km/h", "50 m²".
export const Captions: React.FC<{ caps: Cap[]; size?: number }> = ({ caps, size = 50 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const c = caps.find((x) => t >= x.start && t < x.end);
  if (!c) return null;
  const o = Math.min(
    interpolate(t, [c.start, c.start + 0.12], [0, 1], clamp),
    interpolate(t, [c.end - 0.08, c.end], [1, 0], clamp)
  );
  const boxH = 160;
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        width: W - SAFE.left - SAFE.right,
        top: H - SAFE.bottom - boxH - 5,
        height: boxH,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: o,
      }}
    >
      <div
        style={
          {
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1.22,
            color: "#fff",
            textAlign: "center",
            background: "rgba(0,0,0,0.55)",
            borderRadius: 22,
            padding: "10px 26px",
            WebkitTextStroke: "2px #000",
            paintOrder: "stroke fill",
          } as React.CSSProperties
        }
      >
        {c.text}
      </div>
    </div>
  );
};

// Background music volume with ducking: quiet (duck) while someone speaks, louder (open) in gaps,
// fade in at the start and out at the end. Use as <Audio volume={(f) => musicVolume(f / fps, caps, total)} />.
export const musicVolume = (
  t: number,
  speech: Cap[],
  total: number,
  o: { duck?: number; open?: number; ramp?: number } = {}
) => {
  const duck = o.duck ?? 0.12,
    open = o.open ?? 0.32,
    ramp = o.ramp ?? 0.25;
  let s = 0;
  for (const c of speech) {
    const a = c.start - ramp,
      b = c.end + ramp;
    if (t >= a && t <= b) s = Math.max(s, Math.min(1, (t - a) / ramp, (b - t) / ramp));
  }
  const base = open + (duck - open) * s;
  const fade = Math.min(1, t / 1.0, (total - t) / 1.5);
  return Math.max(0, base * fade);
};
