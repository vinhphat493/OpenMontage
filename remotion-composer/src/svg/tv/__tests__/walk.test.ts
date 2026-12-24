import { test } from "node:test";
import assert from "node:assert/strict";
import { breathe, walkAt, walkPose } from "../motion.ts";
import type { Walk } from "../motion.ts";
import type { Body, Pt } from "../skeleton.ts";

const BODY: Body = { hipX: 27, hipY: -160, shoulderX: 60, shoulderY: -300, neckY: -340, upperArm: 70, foreArm: 60, thigh: 75, shin: 75, scale: 0.88 };
const W = { from: 1180, to: 700, start: 0, end: 2.4, stride: 110, body: BODY, flip: true };

test("starts at from, ends at to, both feet down and together", () => {
  assert.equal(walkAt(-1, W).x, 1180);
  const e = walkAt(9, W);
  assert.equal(e.x, 700);
  assert.equal(e.done, true);
  assert.deepEqual([e.footL.x, e.footL.y, e.footR.x, e.footR.y].map((n) => Math.abs(n)), [0, 0, 0, 0]);
});

test("one foot is always on the floor, and a foot on the floor never slides", () => {
  const world = (w: Walk, f: Pt) => w.x - f.x * W.body.scale; // flip mirrors x
  for (let i = 1; i < 72; i++) {
    const a = walkAt((i - 1) / 30, W), b = walkAt(i / 30, W);
    assert.ok(b.footL.y === 0 || b.footR.y === 0, `frame ${i}: nobody on the floor`);
    for (const k of ["footL", "footR"] as const)
      if (a[k].y === 0 && b[k].y === 0) assert.ok(Math.abs(world(a, a[k]) - world(b, b[k])) < 0.5, `frame ${i}: ${k} slid`);
  }
});

test("the feet really take turns", () => {
  const lifted = { footL: 0, footR: 0 };
  for (let i = 0; i < 72; i++) {
    const w = walkAt(i / 30, W);
    if (w.footL.y < -10) lifted.footL++;
    if (w.footR.y < -10) lifted.footR++;
  }
  assert.ok(lifted.footL > 10 && lifted.footR > 10);
});

test("body never moves backwards", () => {
  for (let i = 1; i <= 72; i++) assert.ok(walkAt(i / 30, W).x <= walkAt((i - 1) / 30, W).x + 1e-9);
});

test("zero distance stands still", () => {
  const w = walkAt(1, { ...W, to: 1180 });
  assert.equal(w.x, 1180);
  assert.ok(Number.isFinite(w.footL.x) && w.footL.y === 0);
});

test("breathing stays within 3 px and differs by seed", () => {
  for (let i = 0; i < 300; i++) assert.ok(breathe(i / 30) >= 0 && breathe(i / 30) <= 6);
  assert.notEqual(breathe(1, 0), breathe(1, 1));
});

test("walkPose puts foot offsets on the resting ankles and swings each arm against its own leg", () => {
  const rest = { y: 0, lean: 0, head: 0, handL: { x: 10, y: -200 }, handR: { x: 10, y: -200 }, footL: { x: 4, y: -36 }, footR: { x: -4, y: -36 } };
  const w = walkAt(0.7, W), p = walkPose(rest, w, 0.4);
  assert.deepEqual(p.footL, { x: 4 + w.footL.x, y: -36 + w.footL.y });
  assert.ok((p.handR.x - 10) * w.footR.x < 0 && (p.handL.x - 10) * w.footL.x < 0);
  assert.deepEqual(walkPose(rest, walkAt(9, W), 0.4), rest);
});

test("a distance too short to step stands still", () => {
  for (let i = 0; i < 72; i++) {
    const w = walkAt(i / 30, { ...W, to: W.from + 1 });
    assert.ok(w.footL.y === 0 && w.footR.y === 0 && w.x === W.from + 1);
  }
});

test("only the foot in the air tips, and it lands flat", () => {
  let tipped = 0;
  for (let i = 0; i <= 90; i++) {
    const w = walkAt(i / 30, W);
    for (const [foot, tilt] of [[w.footL, w.tiltL], [w.footR, w.tiltR]] as const) {
      if (foot.y === 0) assert.equal(Math.abs(tilt) < 1e-9, true, `frame ${i}`);
      tipped = Math.max(tipped, Math.abs(tilt));
    }
  }
  assert.ok(tipped > 15);
});
