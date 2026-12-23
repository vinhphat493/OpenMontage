import React, { createContext, useContext } from "react";

export type LightName = "day" | "sunset" | "night-rain";
export type Glow = { x: number; y: number; r: number };
type Palette = {
  sky: [string, string]; cloud: string; cloudFar: string; cloudShade: string; hill: string; hillNear: string;
  /** Far houses: wall, roof. */
  village: [string, string]; glass: string; glassShade: string; sun?: string; lamps?: boolean; rain?: boolean;
};

const PALETTE: Record<LightName, Palette> = {
  day: { sky: ["#8fd0e6", "#d8f0ec"], cloud: "#ffffff", cloudFar: "#f1fafa", cloudShade: "#cfe5ee", village: ["#f2ead6", "#d39a80"], hill: "#a9d0b4", hillNear: "#93c29a", glass: "#cfeaf0", glassShade: "#a9d0da" },
  sunset: { sky: ["#ee8f63", "#ffd9a0"], cloud: "#ffd6a6", cloudFar: "#ffc48e", cloudShade: "#f2a273", village: ["#e9b995", "#a8604f"], lamps: true, hill: "#c98f7c", hillNear: "#a97f68", glass: "#ffe6ae", glassShade: "#f7c884", sun: "#fff0c4" },
  "night-rain": { sky: ["#46557c", "#8593ab"], cloud: "#6d7b9c", cloudFar: "#7483a2", cloudShade: "#5b688a", village: ["#64738c", "#48556d"], lamps: true, rain: true, hill: "#5d7386", hillNear: "#50677a", glass: "#ffe49a", glassShade: "#ffcf6b" },
};

const LightContext = createContext<LightName>("day");
export const LightProvider: React.FC<{ name: LightName; children: React.ReactNode }> = ({ name, children }) => (
  <LightContext.Provider value={name}>{children}</LightContext.Provider>
);
export const usePalette = (): Palette => PALETTE[useContext(LightContext)];

/** Tint over everything the camera sees; belongs inside the camera group. */
export const Glows: React.FC<{ name: LightName; glows: Glow[]; t: number }> = ({ name, glows, t }) =>
  name !== "night-rain" ? null : (
    <g style={{ mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id="tv-glow">
          <stop stopColor="#ffc869" stopOpacity={0.85} />
          <stop offset="0.35" stopColor="#ff9d3c" stopOpacity={0.32} />
          <stop offset="1" stopColor="#ff9d3c" stopOpacity={0} />
        </radialGradient>
      </defs>
      {glows.map((g, i) => (
        <circle key={i} cx={g.x} cy={g.y} r={g.r * (1 + 0.025 * Math.sin(t * 5 + i * 2))} fill="url(#tv-glow)" />
      ))}
    </g>
  );

/** Indoors the lamps are on, so night is less dark there. */
export const Tint: React.FC<{ name: LightName; indoor?: boolean }> = ({ name, indoor }) =>
  name === "day" ? null : (
    <rect width={1080} height={1920} style={{ mixBlendMode: "multiply" }}
      fill={name === "sunset" ? "#f7a66b" : "#5c6ea6"} opacity={name === "sunset" ? 0.34 : indoor ? 0.42 : 0.6} />
  );

const DROPS = 90;
export const Rain: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: DROPS }, (_, i) => {
      // Each drop falls a whole number of laps, so the loop has no visible seam.
      const fall = (i * 311 + t * (1900 + (i % 5) * 160)) % 2080;
      const x = ((i * 137) % 1280) - 40 - fall * 0.12 + 120, len = 46 + (i % 5) * 9;
      return (
        <path key={i} d={`M${x.toFixed(1)} ${(fall - 100).toFixed(1)}l${(-len * 0.12).toFixed(1)} ${len}`}
          stroke="#dbe7ff" strokeWidth={3} strokeLinecap="round" opacity={0.22 + (i % 4) * 0.08} />
      );
    })}
  </>
);

/** What sits on the lens: sun shafts, rain, dark corners. */
export const Lens: React.FC<{ name: LightName; t: number; indoor?: boolean }> = ({ name, t, indoor }) =>
  name === "day" ? null : (
    <>
      <defs>
        <radialGradient id="tv-vignette" cy="0.52" r="0.75">
          <stop offset="0.55" stopColor="#140c1c" stopOpacity={0} />
          <stop offset="1" stopColor="#140c1c" stopOpacity={0.7} />
        </radialGradient>
        <linearGradient id="tv-shaft" gradientUnits="userSpaceOnUse" x1="250" y1="900" x2="700" y2="1440">
          <stop stopColor="#ffb45c" stopOpacity={0} />
          <stop offset="0.5" stopColor="#ffb45c" stopOpacity={0.22} />
          <stop offset="1" stopColor="#ffb45c" stopOpacity={0} />
        </linearGradient>
      </defs>
      {name === "sunset" && (
        <path d="M1080 200L1080 1300L240 1920L-600 1920L-600 1500Z" fill="url(#tv-shaft)" style={{ mixBlendMode: "screen" }} />
      )}
      {name === "night-rain" && !indoor && <Rain t={t} />}
      <rect width={1080} height={1920} fill="url(#tv-vignette)" opacity={name === "sunset" ? 0.5 : 0.75} />
    </>
  );
