import test from "node:test";
import assert from "node:assert/strict";
import { sliceSceneWords } from "../wordSlice.ts";

test("rebases overlapping words and clamps straddling boundaries to [0, dur]", () => {
  const words = [
    { word: "Trước", startMs: 0, endMs: 900 },
    { word: "Giao", startMs: 950, endMs: 1250 },   // straddles 1.0s scene start
    { word: "chào!", startMs: 1300, endMs: 1800 },
    { word: "...", startMs: 1850, endMs: 1850 },   // zero-length punctuation token
    { word: "Cuối", startMs: 2900, endMs: 3400 },  // straddles 3.0s scene end
  ];
  const res = sliceSceneWords(words, 30, 60, 30); // [1.0s, 3.0s], dur = 2.0s
  assert.equal(res.words.length, 4);
  assert.equal(res.words[0].word, "Giao");
  assert.equal(res.words[0].startSec, 0);
  assert.equal(res.words[0].endSec, 0.25);
  assert.equal(res.words[3].endSec, 2.0);
  // Punctuation-only tokens ("...") must be excluded from mouth lip-sync wordTuples
  assert.deepEqual(res.wordTuples, [
    [0, 0.25],
    [0.3, 0.8],
    [1.9, 2.0],
  ]);
});

test("returns empty arrays on silent scene with zero words", () => {
  const res = sliceSceneWords([], 0, 90, 30);
  assert.deepEqual(res.words, []);
  assert.deepEqual(res.wordTuples, []);
});
