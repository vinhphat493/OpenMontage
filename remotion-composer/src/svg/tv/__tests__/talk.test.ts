import { test } from "node:test";
import assert from "node:assert/strict";
import { mouthAt } from "../talk.ts";
import { blinkAt, turnAt } from "../motion.ts";

test("mouth opens inside a word and closes in pauses", () => {
  const w: [number, number][] = [[0.2, 0.6], [1.0, 1.4]];
  assert.equal(mouthAt(0.1, w), "closed");
  assert.equal(mouthAt(0.25, w), "wide");
  assert.equal(mouthAt(0.4, w), "round");
  assert.equal(mouthAt(0.55, w), "small");
  assert.equal(mouthAt(0.8, w), "closed");
  assert.equal(mouthAt(5, w), "closed");
});

test("zero-length and touching words never leave the mouth open", () => {
  const w: [number, number][] = [[0.5, 0.5], [0.5, 0.7], [0.7, 0.9]];
  assert.equal(mouthAt(0.95, w), "closed");
  assert.notEqual(mouthAt(0.55, w), "closed");
});

test("the head leads a turn, the body follows, and nobody goes paper-thin", () => {
  const still = { view: "side", headView: "side", squash: 1, dip: 0 };
  assert.deepEqual(turnAt(0.9, 1, "side", "front"), still);
  assert.deepEqual(turnAt(1.6, 1, "side", "front"), { ...still, view: "front", headView: "front" });
  const seen: string[] = [];
  for (let i = 0; i <= 18; i++) {
    const k = turnAt(1 + i / 30, 1, "side", "front");
    if (seen.at(-1) !== `${k.headView}/${k.view}`) seen.push(`${k.headView}/${k.view}`);
    assert.ok(k.squash >= 0.85 && k.squash <= 1, `frame ${i}: squash ${k.squash}`);
  }
  assert.deepEqual(seen, ["side/side", "front/side", "front/front"]);
});

test("blink lasts 3 frames and differs by seed", () => {
  const n = (s: number) => Array.from({ length: 300 }, (_, i) => blinkAt(i / 30, s));
  assert.equal(n(0)[0], false);
  assert.match(n(0).map((b) => (b ? "x" : ".")).join(""), /^(\.+xxx)+\.+$/);
  const count = n(0).filter(Boolean).length;
  assert.ok(count >= 6 && count <= 15);
  assert.notDeepEqual(n(0), n(1));
});

test("nobody starts with their eyes stuck shut before time zero", () => {
  for (const seed of [-3, -2, -1]) {
    const shut = Array.from({ length: 300 }, (_, i) => (blinkAt(i / 30, seed) ? "x" : ".")).join("");
    assert.ok(!shut.includes("xxxx"), `seed ${seed}`);
  }
});
