export type Mouth = "closed" | "small" | "wide" | "round";

/** Lip shape from word timings alone: flap through most of a word, ease shut at its end. */
export function mouthAt(t: number, words: [number, number][]): Mouth {
  const word = words.find(([start, end]) => t >= start && t < end);
  if (!word) return "closed";
  const into = t - word[0];
  if (into > (word[1] - word[0]) * 0.75) return "small";
  return Math.floor(into / 0.14) % 2 === 0 ? "wide" : "round";
}
