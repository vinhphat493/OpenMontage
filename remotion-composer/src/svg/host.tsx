import React, { createContext, useContext, useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import type { WordCaption } from "../components/CaptionOverlay";
import { sliceSceneWords as sliceSceneWordsImpl } from "./wordSlice";

export interface SvgWordSpan {
  word: string;
  startSec: number;
  endSec: number;
}

export interface SvgSceneProps {
  t: number;
  dur: number;
  frame: number;
  fps: number;
  globalSec: number;
  words: SvgWordSpan[];
  wordTuples: [number, number][];
}

export type SvgSceneMap = Record<string, React.FC<SvgSceneProps>>;

export interface SvgTimelineScene {
  id: string;
  startFrame: number;
  durationInFrames: number;
  backdropSvgFile?: string;
  backdropZoom?: [number, number];
  backdropPan?: [number, number];
  backdropOpacity?: number;
}

export function sliceSceneWords(
  words: WordCaption[],
  sceneStartFrame: number,
  sceneDurationFrames: number,
  fps: number,
): { words: SvgWordSpan[]; wordTuples: [number, number][] } {
  return sliceSceneWordsImpl(words, sceneStartFrame, sceneDurationFrames, fps);
}

export const SvgStageContext = createContext<{ tracedPrefix: string }>({ tracedPrefix: "" });

export const TracedSvg: React.FC<{
  file: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  opacity?: number;
  transform?: string;
  preserveAspectRatio?: string;
}> = ({ file, x = 0, y = 0, width, height, opacity = 1, transform, preserveAspectRatio = "xMidYMid meet" }) => {
  const { tracedPrefix } = useContext(SvgStageContext);
  const resolvedPath = file.startsWith("_staging/") ? file : `${tracedPrefix}${file}`;
  const resolvedUrl = staticFile(resolvedPath);
  const [, setLoaded] = useState(false);

  useEffect(() => {
    const handle = delayRender(`Loading traced SVG ${resolvedUrl}`);
    const img = new Image();
    img.onload = () => {
      setLoaded(true);
      continueRender(handle);
    };
    img.onerror = () => continueRender(handle);
    img.src = resolvedUrl;
    return () => continueRender(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedUrl]);

  return (
    <image
      href={resolvedUrl}
      x={x}
      y={y}
      width={width}
      height={height}
      opacity={opacity}
      transform={transform}
      preserveAspectRatio={preserveAspectRatio}
    />
  );
};
