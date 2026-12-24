// Renders kit components to static SVG markup, straight from the .tsx sources.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { build } from "esbuild";

const require = createRequire(import.meta.url);
const tvDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function render(jsx, imports) {
  const out = await build({
    stdin: {
      contents: `import React from "react"; import { renderToStaticMarkup } from "react-dom/server";
        ${imports} export const html = renderToStaticMarkup(<svg>${jsx}</svg>);`,
      resolveDir: tvDir, loader: "tsx",
    },
    bundle: true, write: false, format: "cjs", platform: "node", logLevel: "silent", external: ["remotion", "@remotion/*"], loader: { ".woff2": "empty" },
  });
  const module = { exports: {} };
  new Function("require", "module", "exports", out.outputFiles[0].text)(require, module, module.exports);
  return module.exports.html;
}
