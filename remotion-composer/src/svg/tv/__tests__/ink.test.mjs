import { test } from "node:test";
import assert from "node:assert/strict";
import { render as renderWith } from "./render.mjs";

const render = (jsx) => renderWith(jsx, `import * as ink from "./ink"; const { FlipContext, Shape, Tube } = ink;`);

test("two identical shapes get different clip ids and each uses its own", async () => {
  const html = await render(`<Shape d="M0 0h9v9Z" fill="#fff" shade="#ccc"/><Shape d="M0 0h9v9Z" fill="#fff" shade="#ccc"/>`);
  const ids = [...html.matchAll(/<clipPath id="([^"]+)"/g)].map((m) => m[1]);
  const uses = [...html.matchAll(/clip-path="url\(#([^)]+)\)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, 2);
  assert.deepEqual(uses, ids);
});

test("a shape without shade has no clip path", async () => {
  assert.ok(!(await render(`<Shape d="M0 0h9v9Z" fill="#fff"/>`)).includes("clipPath"));
});

test("a limb folded onto itself still draws with real numbers", async () => {
  const html = await render(`<Tube a={{x:0,y:0}} b={{x:0,y:0}} c={{x:0,y:0}} w={[50,40]} fill="#fff" shade="#ccc"/>`);
  assert.ok(!html.includes("NaN"));
});

const crosses = (p, q, r, s) => {
  const side = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  return side(p, q, r) * side(p, q, s) < 0 && side(r, s, p) * side(r, s, q) < 0;
};

test("the outline of a tightly bent sleeve never crosses itself", async () => {
  // The girl's arm at rest from the front, at rest from the side, at the back of a walking swing, and with both hands raised.
  for (const c of ["a={{x:-62,y:-300}} b={{x:-106,y:-256}} c={{x:-46,y:-240}}", "a={{x:7,y:-300}} b={{x:-4,y:-239}} c={{x:42,y:-235}}", "a={{x:7,y:-300}} b={{x:-19,y:-244}} c={{x:22,y:-236}}", "a={{x:-62,y:-300}} b={{x:-92.6,y:-246}} c={{x:-49.2,y:-261.3}}"]) {
    const html = await render(`<Tube ${c} w={[50,44]} fill="#fff"/>`);
    const edge = [...html.matchAll(/ d="([^"]+)"/g)].at(-1)[1];
    const pts = edge.slice(1).split("L").map((p) => p.split(" ").map(Number));
    for (let i = 0; i + 1 < pts.length; i++)
      for (let j = i + 2; j + 1 < pts.length; j++)
        assert.ok(!crosses(pts[i], pts[i + 1], pts[j], pts[j + 1]), `${c}: segment ${i} crosses ${j}`);
  }
});

test("shade stays on the right when the figure is mirrored", async () => {
  const html = await render(`<FlipContext.Provider value={true}><Shape d="M0 0h9v9Z" fill="#fff" shade="#ccc"/></FlipContext.Provider>`);
  assert.match(html, /translate\(16 -9\)/);
});
