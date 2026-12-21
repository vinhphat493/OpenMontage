import { cancelRender, continueRender, delayRender } from "remotion";

import playfairItalicUrl from "../fonts/PlayfairDisplay-Italic-latin.woff2";
import playfairUrl from "../fonts/PlayfairDisplay-latin.woff2";
import spaceGroteskUrl from "../fonts/SpaceGrotesk-latin.woff2";
import bvp500Latin from "../fonts/BeVietnamPro-500-latin.woff2";
import bvp500Vi from "../fonts/BeVietnamPro-500-vi.woff2";
import bvp700Latin from "../fonts/BeVietnamPro-700-latin.woff2";
import bvp700Vi from "../fonts/BeVietnamPro-700-vi.woff2";
import bvp800Latin from "../fonts/BeVietnamPro-800-latin.woff2";
import bvp800Vi from "../fonts/BeVietnamPro-800-vi.woff2";

/**
 * Fonts bundled with the compositions instead of fetched from Google Fonts at
 * render time, so a render needs no network and a flaky connection cannot fail
 * it. The files are the exact latin woff2 files @remotion/google-fonts
 * requested (Space Grotesk v22, Playfair Display v40; SIL OFL 1.1, licences in
 * ../fonts), registered the same way: one FontFace per requested weight, same
 * family name, same unicode range, so glyphs render identically.
 *
 * Registration is DEFERRED to a microtask. Remotion's delay-render module runs
 * `window.remotion_delayRenderHandles = []` when it is evaluated, and this
 * bundle holds two copies of it. A handle created during bundle evaluation,
 * before the second copy ran, was wiped from the list while its timeout
 * survived: continueRender could not find it and the render failed "not
 * cleared after 28000ms" (2 of 3 collage renders, measured 2026-09-16). A
 * microtask runs after the whole synchronous bundle evaluation — so after every
 * Remotion init — and before any frame can be captured.
 */

const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

// Vietnamese subset (Google Fonts "vietnamese" range): ă â đ ê ô ơ ư and every tone mark.
const VIETNAMESE =
  "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB";

const loaded = new Set<string>();

const register = (
  family: string,
  url: string,
  style: "normal" | "italic",
  weights: string[],
  unicodeRange: string = LATIN,
  keySuffix = "",
) => {
  if (typeof FontFace === "undefined") return family;
  for (const weight of weights) {
    const key = `${family}-${style}-${weight}${keySuffix}`;
    if (loaded.has(key)) continue;
    loaded.add(key);
    queueMicrotask(() => {
      const handle = delayRender(`Loading bundled font ${key}`);
      const face = new FontFace(family, `url(${url}) format('woff2')`, { weight, style, unicodeRange });
      face
        .load()
        .then(() => {
          document.fonts.add(face);
          continueRender(handle);
        })
        // Never silently fall back to a system font: fail the render.
        .catch((err) => cancelRender(new Error(`Bundled font ${key} failed to load: ${err}`)));
    });
  }
  return family;
};

export const loadSpaceGrotesk = (weights: string[]) => ({ fontFamily: register("Space Grotesk", spaceGroteskUrl, "normal", weights) });
export const loadPlayfair = (style: "normal" | "italic", weights: string[]) => ({
  fontFamily: register("Playfair Display", style === "italic" ? playfairItalicUrl : playfairUrl, style, weights),
});

/**
 * Be Vietnam Pro (SIL OFL 1.1, licence in ../fonts/BeVietnamPro-OFL.txt): the
 * Vietnamese-first face used by the 9:16 SVG kit (src/svg/). Each weight is two files, the
 * Google Fonts latin and vietnamese subsets, registered under one family so a line such as
 * "Đổ trứng đánh tan" renders every diacritic from the same font with no network at render time.
 */
const BE_VIETNAM_PRO: Record<string, { latin: string; vi: string }> = {
  "500": { latin: bvp500Latin, vi: bvp500Vi },
  "700": { latin: bvp700Latin, vi: bvp700Vi },
  "800": { latin: bvp800Latin, vi: bvp800Vi },
};

export const loadBeVietnamPro = (weights: Array<"500" | "700" | "800"> = ["500", "700", "800"]) => {
  for (const w of weights) {
    register("Be Vietnam Pro", BE_VIETNAM_PRO[w].latin, "normal", [w], LATIN, "-latin");
    register("Be Vietnam Pro", BE_VIETNAM_PRO[w].vi, "normal", [w], VIETNAMESE, "-vi");
  }
  return { fontFamily: "Be Vietnam Pro" };
};
