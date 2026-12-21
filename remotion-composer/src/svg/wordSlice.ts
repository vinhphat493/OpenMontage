export interface RawWord {
  word: string;
  startMs: number;
  endMs: number;
}

export interface SvgWordSpan {
  word: string;
  startSec: number;
  endSec: number;
}

const round4 = (n: number) => Math.round(n * 10000) / 10000;

// A token with no letter or digit (pure punctuation, e.g. "...") is excluded
// from lip-sync tuples so the character's mouth stays closed during pauses.
const hasAlnum = (word: string) => /[\p{L}\p{N}]/u.test(word);

export function sliceSceneWords(
  words: RawWord[],
  sceneStartFrame: number,
  sceneDurationFrames: number,
  fps: number,
): { words: SvgWordSpan[]; wordTuples: [number, number][] } {
  const sceneStartMs = (sceneStartFrame / fps) * 1000;
  const sceneEndMs = ((sceneStartFrame + sceneDurationFrames) / fps) * 1000;
  const dur = sceneDurationFrames / fps;

  const sliced: SvgWordSpan[] = [];
  for (const w of words) {
    if (w.endMs <= sceneStartMs || w.startMs >= sceneEndMs) continue;
    const startSec = round4(Math.max(0, (w.startMs - sceneStartMs) / 1000));
    const endSec = round4(Math.min(dur, (w.endMs - sceneStartMs) / 1000));
    sliced.push({ word: w.word, startSec, endSec: Math.max(startSec, endSec) });
  }

  const wordTuples: [number, number][] = sliced
    .filter((s) => hasAlnum(s.word))
    .map((s) => [s.startSec, s.endSec]);

  return { words: sliced, wordTuples };
}
