import React from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { CaptionOverlay, WordCaption } from "./components/CaptionOverlay";
import { loadBeVietnamPro } from "./lib/localFonts";
import { FONT, SAFE, SafeZones, clamp } from "./svg/core";
import { SvgSceneMap, SvgStageContext, SvgTimelineScene, sliceSceneWords } from "./svg/host";

loadBeVietnamPro();

export interface SvgShortHostProps {
  [key: string]: unknown;
  timeline: SvgTimelineScene[];
  words: WordCaption[];
  audioFile?: string;
  tracedPrefix?: string;
  captionsEnabled: boolean;
  guides?: boolean;
  fps: number;
  durationInFrames: number;
  scenes?: SvgSceneMap;
}

export const calculateSvgShortHostMetadata: CalculateMetadataFunction<
  SvgShortHostProps
> = async ({ props }) => {
  const fps =
    typeof props.fps === "number" && Number.isFinite(props.fps) && props.fps > 0
      ? Math.round(props.fps)
      : 30;

  let durationInFrames =
    typeof props.durationInFrames === "number" &&
    Number.isFinite(props.durationInFrames) &&
    props.durationInFrames > 0
      ? Math.round(props.durationInFrames)
      : 0;

  if (durationInFrames <= 0 && Array.isArray(props.timeline) && props.timeline.length > 0) {
    durationInFrames = props.timeline.reduce((maxEnd, scene) => {
      const start = Number.isFinite(scene.startFrame) ? scene.startFrame : 0;
      const dur = Number.isFinite(scene.durationInFrames) ? scene.durationInFrames : 0;
      return Math.max(maxEnd, start + dur);
    }, 0);
  }

  return {
    fps,
    durationInFrames: Math.max(1, durationInFrames || 150),
    width: 1080,
    height: 1920,
  };
};

const SceneBackdrop: React.FC<{ scene: SvgTimelineScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { tracedPrefix } = React.useContext(SvgStageContext);
  if (!scene.backdropSvgFile) return null;

  const [zoomFrom, zoomTo] = scene.backdropZoom ?? [1, 1.05];
  const [panX, panY] = scene.backdropPan ?? [0, 0];
  const scale = interpolate(frame, [0, scene.durationInFrames], [zoomFrom, zoomTo], clamp);
  const file = scene.backdropSvgFile.startsWith("_staging/")
    ? scene.backdropSvgFile
    : `${tracedPrefix}${scene.backdropSvgFile}`;

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: scene.backdropOpacity ?? 1 }}>
      <Img
        src={staticFile(file)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

const SvgShortHostInner: React.FC<SvgShortHostProps> = ({
  timeline,
  words,
  audioFile,
  tracedPrefix = "",
  captionsEnabled,
  guides,
  fps,
  scenes = {},
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <SvgStageContext.Provider value={{ tracedPrefix }}>
        {timeline.map((item) => {
          const SceneComp = scenes[item.id];
          if (!SceneComp) {
            throw new Error(`SvgShortHost: missing scene component for id "${item.id}"`);
          }
          const { words: sceneWords, wordTuples } = sliceSceneWords(
            words,
            item.startFrame,
            item.durationInFrames,
            fps,
          );
          return (
            <Sequence key={item.id} from={item.startFrame} durationInFrames={item.durationInFrames}>
              <SceneBackdrop scene={item} />
              <SceneRunner
                SceneComp={SceneComp}
                dur={item.durationInFrames / fps}
                fps={fps}
                startFrame={item.startFrame}
                words={sceneWords}
                wordTuples={wordTuples}
              />
            </Sequence>
          );
        })}
      </SvgStageContext.Provider>
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
      {captionsEnabled && words.length > 0 ? (
        <CaptionOverlay
          words={words}
          wordsPerPage={4}
          bottomOffset={SAFE.bottom}
          fontSize={52}
          fontFamily={FONT}
          color="#F8FAFC"
          highlightColor="#FACC15"
          backgroundColor="rgba(15, 23, 42, 0.82)"
        />
      ) : null}
      <SafeZones show={Boolean(guides)} />
    </AbsoluteFill>
  );
};

const SceneRunner: React.FC<{
  SceneComp: SvgSceneMap[string];
  dur: number;
  fps: number;
  startFrame: number;
  words: ReturnType<typeof sliceSceneWords>["words"];
  wordTuples: [number, number][];
}> = ({ SceneComp, dur, fps, startFrame, words, wordTuples }) => {
  const frame = useCurrentFrame();
  return (
    <SceneComp
      t={frame / fps}
      dur={dur}
      frame={frame}
      fps={fps}
      globalSec={(startFrame + frame) / fps}
      words={words}
      wordTuples={wordTuples}
    />
  );
};

export const SvgShortHost: React.FC<SvgShortHostProps> = (props) => (
  <SvgShortHostInner {...props} scenes={props.scenes ?? {}} />
);

export function createSvgShortHostComponent(
  boundScenes: SvgSceneMap,
): React.FC<SvgShortHostProps> {
  const Bound: React.FC<SvgShortHostProps> = (props) => (
    <SvgShortHostInner {...props} scenes={boundScenes} />
  );
  return Bound;
}
