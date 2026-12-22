import { test } from "node:test";
import assert from "node:assert/strict";
import { cameraFor, layerShift } from "../camera.ts";

test("frame is always covered, even for a face at the edge", () => {
  for (const size of ["wide", "medium", "close"] as const)
    for (const x of [0, 60, 540, 1080])
      for (const y of [0, 700, 1920]) {
        const c = cameraFor(size, { x, y }, 1);
        assert.ok(c.tx <= 0 && c.ty <= 0 && c.tx + 1080 * c.k >= 1080 && c.ty + 1920 * c.k >= 1920);
        assert.ok(Math.abs(layerShift(0, c)) <= 60);
      }
});

test("close-up puts a centred face above the captions", () => {
  const c = cameraFor("close", { x: 700, y: 920 });
  assert.ok(Math.abs(920 * c.k + c.ty - 640) < 1);
});

test("push zooms in by 6 percent", () => {
  assert.equal(cameraFor("wide", { x: 540, y: 900 }, 0).k, 1);
  assert.equal(cameraFor("wide", { x: 540, y: 900 }, 1).k, 1.06);
});

test("far layers move less than the actors", () => {
  const c = cameraFor("medium", { x: 700, y: 700 });
  assert.equal(layerShift(1, c), 0);
  assert.ok(layerShift(0, c) > layerShift(0.5, c) && layerShift(0.5, c) > 0);
});
