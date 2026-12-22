import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { build } from "esbuild";

const require = createRequire(import.meta.url);
const tvDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function render(jsx) {
  const out = await build({
    stdin: {
      contents: `import React from "react"; import { renderToStaticMarkup } from "react-dom/server";
        import { Shape, Tube, tube } from "./ink"; export const html = renderToStaticMarkup(<svg>${jsx}</svg>);`,
      resolveDir: tvDir, loader: "tsx",
    },
    bundle: true, write: false, format: "cjs", platform: "node", logLevel: "silent",
  });
  const module = { exports: {} };
  new Function("require", "module", "exports", out.outputFiles[0].text)(require, module, module.exports);
  return module.exports.html;
}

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
