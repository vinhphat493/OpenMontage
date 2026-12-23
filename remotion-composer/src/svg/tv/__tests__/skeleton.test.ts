import { test } from "node:test";
import assert from "node:assert/strict";
import { limb, mixPose, settle, solve, toLocal, sitPose } from "../skeleton.ts";
import type { Body, Pose, Pt } from "../skeleton.ts";

const d = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

test("hand lands exactly on a reachable target and bones keep their length", () => {
  const l = limb({ x: 0, y: 0 }, { x: 90, y: 60 }, 100, 90, 1);
  assert.ok(d(l.end, { x: 90, y: 60 }) < 1e-6);
  assert.ok(Math.abs(d(l.root, l.joint) - 100) < 1e-6);
  assert.ok(Math.abs(d(l.joint, l.end) - 90) < 1e-6);
});

test("a target out of reach stretches the limb toward it", () => {
  const l = limb({ x: 0, y: 0 }, { x: 1000, y: 0 }, 100, 90, 1);
  assert.ok(l.end.x > 188 && l.end.x <= 190 && Math.abs(l.end.y) < 1);
});

test("a target on the root itself gives finite numbers", () => {
  const l = limb({ x: 5, y: 5 }, { x: 5, y: 5 }, 100, 90, 1);
  assert.ok([l.joint.x, l.joint.y, l.end.x, l.end.y].every(Number.isFinite));
});

test("bend picks the side the elbow points to", () => {
  const a = limb({ x: 0, y: 0 }, { x: 0, y: 150 }, 100, 90, 1);
  const b = limb({ x: 0, y: 0 }, { x: 0, y: 150 }, 100, 90, -1);
  assert.ok(a.joint.x * b.joint.x < 0);
});

test("toLocal undoes position, scale and flip", () => {
  assert.deepEqual(toLocal({ x: 400, y: 900 }, { x: 500, y: 1300, scale: 0.5, flip: true }), { x: 200, y: -800 });
});

const body: Body = { hipX: 40, hipY: -300, shoulderX: 100, shoulderY: -560, neckY: -610,
  upperArm: 120, foreArm: 120, thigh: 130, shin: 130, scale: 1 };
const rest: Pose = { y: 0, lean: 0, head: 0, handL: { x: -150, y: -340 }, handR: { x: 150, y: -340 },
  footL: { x: -40, y: -44 }, footR: { x: 40, y: -44 } };

test("from the front the elbow hangs below the line from shoulder to hand", () => {
  const raised = solve(body, { ...rest, handR: { x: 260, y: -600 } }, "front").armR;
  assert.ok(raised.joint.y > -560);
  const crossed = solve(body, { ...rest, handR: { x: 20, y: -480 } }, "front").armR;
  assert.ok(crossed.joint.x > 100, "elbow points outward when the hand is in front of the chest");
});

test("from the side the elbow points back and the knee points forward", () => {
  const j = solve(body, { ...rest, handR: { x: 60, y: -400 }, footR: { x: 20, y: -80 } }, "side");
  assert.ok(j.armR.joint.x < j.armR.root.x && j.legR.joint.x > j.legR.root.x);
});

test("settle lowers the hips just enough for a wide step to touch the floor", () => {
  const wide = { ...rest, footL: { x: -90, y: -44 }, footR: { x: 90, y: -44 } };
  const legs = solve(body, settle(body, wide, "side"), "side");
  assert.ok(d(legs.legL.end, wide.footL) < 1e-6 && d(legs.legR.end, wide.footR) < 1e-6);
  assert.equal(settle(body, rest, "front").y, 0);
});

test("mixPose goes from one pose to the other", () => {
  const flat = { ...rest, tiltL: 0, tiltR: 0 }, up = { ...rest, y: -10, handR: { x: 260, y: -600 }, tiltL: 20, tiltR: -8 };
  assert.deepEqual(mixPose(rest, up, 0), flat);
  assert.deepEqual(mixPose(rest, up, 1), up);
  assert.equal(mixPose(rest, up, 0.5).handR.x, 205);
  assert.equal(mixPose(up, rest, 0.5).tiltL, 10);
});

test("the elbow glides when a hand crosses in front of the shoulder", () => {
  // Across the chest, and up over the head. Half an upper arm per frame is a fast but readable move.
  for (const to of [{ x: 20, y: -480 }, { x: 40, y: -700 }]) {
    let last: Pt | undefined;
    for (let i = 0; i <= 15; i++) {
      const { joint } = solve(body, mixPose(rest, { ...rest, handR: to }, i / 15), "front").armR;
      if (last) assert.ok(d(last, joint) < body.upperArm / 2, `frame ${i} to ${to.x}: elbow jumped ${d(last, joint).toFixed(0)} px`);
      last = joint;
    }
  }
});

test("sitting puts the hips on the seat and never stretches a leg to the floor", () => {
  const natural = body.shin - rest.footL.y;
  for (const view of ["front", "side"] as const) {
    for (const seat of [natural - 40, natural, natural + 70]) {
      const pose = settle(body, sitPose(body, rest, view, seat), view), j = solve(body, pose, view);
      for (const leg of [j.legL, j.legR]) {
        assert.ok(Math.abs(leg.root.y + seat) < 1e-6, `${view} ${seat}: hips at ${leg.root.y}`);
        assert.ok(Math.abs(d(leg.root, leg.joint) - body.thigh) < 1e-6 && Math.abs(d(leg.joint, leg.end) - body.shin) < 1e-6);
        const foot = seat > natural ? -seat + body.shin : rest.footL.y;
        assert.ok(Math.abs(leg.end.y - foot) < 1e-6, `${view} ${seat}: foot at ${leg.end.y}, not ${foot}`);
      }
    }
  }
  assert.equal(sitPose(body, rest, "side").y, -natural - body.hipY);
});
