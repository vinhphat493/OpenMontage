import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CookingSceneOverlay, CookingShort916Props, calculateCookingShortMetadata } from "./CookingShort916";
import { FONT, H, SAFE, SafeZones, W, clamp } from "./svg/core";
import { COOKING, DrawnCheck, DrawnUnderline, StepBadge, Steam, WriteOnTitle } from "./svg/cooking";

/**
 * CookingShort916Svg: same input as CookingShort916 (video + per-scene step label and
 * ingredients, vi / en / none), with animated SVG overlays instead of a static card:
 * a written-on dish title, a drawn step badge, a label wipe with a drawn underline,
 * ingredients ticked off one by one, and optional steam over the pan.
 *
 * Layout keeps text inside the 9:16 Shorts safe box (x 60-920, y 220-1500), see src/svg/core.tsx.
 * CookingShort916 is unchanged; pick this composition with remotion_overlay(overlay_style="svg").
 */
export interface CookingShort916SvgProps extends CookingShort916Props {
  /** Dish name written on at the top during the first `titleSeconds` (omit or "" for none). */
  dishTitle?: string;
  titleSeconds?: number;
  /** Steam origin in 1080x1920 frame coordinates (just above the pan), or null for none. */
  steam?: { x: number; y: number; scale?: number } | null;
  /** Draw the unsafe bands in red, for still checks only. */
  guides?: boolean;
}

// Same fps / duration / 1080x1920 rules as CookingShort916.
export const calculateCookingShortSvgMetadata: CalculateMetadataFunction<CookingShort916SvgProps> = async (
  options
) => {
  const { fps, durationInFrames, width, height } = await calculateCookingShortMetadata(options);
  return { fps, durationInFrames, width, height };
};

const STAGGER_FRAMES = 7; // ~0.23 s between ingredient ticks at 30 fps

const SceneOverlay: React.FC<{
  scene: CookingSceneOverlay;
  stepIndex: number;
  mode: "vi" | "en";
  durationInFrames: number;
}> = ({ scene, stepIndex, mode, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = (scene.stepLabel || "").trim();
  const ingredients = Array.isArray(scene.ingredients)
    ? scene.ingredients.filter((item) => Boolean(item && item.trim()))
    : [];
  if (!label && ingredients.length === 0) return null;

  // Same edge timing as CookingShort916 so swapping compositions keeps the rhythm.
  const fadeIn = Math.min(8, Math.max(1, Math.floor(durationInFrames / 4)));
  const fadeOut = Math.min(6, Math.max(1, Math.floor(durationInFrames / 4)));
  const opacity =
    durationInFrames <= 2
      ? 1
      : Math.min(
          interpolate(frame, [0, fadeIn], [0, 1], clamp),
          interpolate(frame, [durationInFrames - fadeOut, durationInFrames], [1, 0], clamp)
        );
  const rise = interpolate(spring({ frame, fps, config: { damping: 14 } }), [0, 1], [26, 0]);

  // Label is revealed left to right (like being written), then underlined.
  const labelStart = 4;
  const wipe = interpolate(frame, [labelStart, labelStart + 12], [0, 100], clamp);
  const listStart = labelStart + 12;

  const stepText = mode === "vi" ? `BƯỚC ${stepIndex + 1}` : `STEP ${stepIndex + 1}`;
  const cardWidth = W - SAFE.left - SAFE.right;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          width: cardWidth,
          bottom: SAFE.bottom + 24,
          opacity,
          transform: `translateY(${rise}px)`,
          fontFamily: FONT,
        }}
      >
        <div
          style={{
            background: COOKING.card,
            border: "1px solid rgba(255, 255, 255, 0.18)",
            borderRadius: 26,
            padding: "22px 28px 26px",
            boxShadow: "0 14px 36px rgba(0, 0, 0, 0.45)",
          }}
        >
          <StepBadge frame={frame} fps={fps} label={stepText} />

          {label ? (
            <div style={{ marginTop: 12 }}>
              <div
                style={{
                  color: COOKING.text,
                  fontSize: 50,
                  fontWeight: 700,
                  lineHeight: 1.22,
                  overflowWrap: "break-word",
                  textShadow: "0 2px 12px rgba(0, 0, 0, 0.65)",
                  clipPath: `inset(-10px ${100 - wipe}% -10px -10px)`,
                }}
              >
                {label}
              </div>
              <DrawnUnderline frame={frame - (labelStart + 10)} width={Math.min(cardWidth - 56, 420)} />
            </div>
          ) : null}

          {ingredients.length > 0 ? (
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
              {ingredients.map((item, idx) => {
                const at = listStart + idx * STAGGER_FRAMES;
                const pop = spring({ frame: frame - at, fps, config: { damping: 12 } });
                return (
                  <div
                    key={`${idx}-${item}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      color: COOKING.soft,
                      fontSize: 40,
                      fontWeight: 500,
                      lineHeight: 1.28,
                      overflowWrap: "break-word",
                      opacity: interpolate(frame, [at, at + 5], [0, 1], clamp),
                      transform: `translateX(${(1 - pop) * -24}px)`,
                    }}
                  >
                    <DrawnCheck frame={frame - at} size={46} />
                    <span>{item}</span>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const TitleLayer: React.FC<{ text: string; durationInFrames: number }> = ({ text, durationInFrames }) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], clamp);
  // Long names get a smaller size so they stay inside x 60-920.
  const size = text.length > 14 ? Math.max(64, Math.round(1300 / text.length)) : 96;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: out }}
    >
      <WriteOnTitle
        frame={frame}
        text={text}
        x={(SAFE.left + W - SAFE.right) / 2}
        y={SAFE.top + 120}
        size={size}
      />
    </svg>
  );
};

const SteamLayer: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale }) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <Steam frame={frame} x={x} y={y} scale={scale} />
    </svg>
  );
};

export const CookingShort916Svg: React.FC<CookingShort916SvgProps> = ({
  videoFile,
  scenes,
  textOverlayMode,
  dishTitle,
  titleSeconds = 3,
  steam = null,
  guides = false,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const mode = textOverlayMode === "vi" || textOverlayMode === "en" ? textOverlayMode : null;
  const titleFrames = Math.min(durationInFrames, Math.max(1, Math.round(titleSeconds * fps)));
  const title = (dishTitle || "").trim();

  return (
    <AbsoluteFill style={{ backgroundColor: "#09090B" }}>
      {videoFile ? (
        <OffthreadVideo
          src={staticFile(videoFile)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #18181B 0%, #09090B 100%)" }} />
      )}

      {steam ? <SteamLayer x={steam.x} y={steam.y} scale={steam.scale} /> : null}

      {mode && title ? (
        <Sequence durationInFrames={titleFrames}>
          <TitleLayer text={title} durationInFrames={titleFrames} />
        </Sequence>
      ) : null}

      {mode &&
        Array.isArray(scenes) &&
        scenes.map((scene, index) => {
          const duration = Math.max(1, Math.round(scene.durationInFrames || 0));
          const from = Math.max(0, Math.round(scene.startFrame || 0));
          return (
            <Sequence key={`cooking-svg-scene-${index}-${from}`} from={from} durationInFrames={duration}>
              <SceneOverlay scene={scene} stepIndex={index} mode={mode} durationInFrames={duration} />
            </Sequence>
          );
        })}

      <SafeZones show={guides} />
    </AbsoluteFill>
  );
};
