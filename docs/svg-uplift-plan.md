# SVG uplift: audit and plan (branch `svg-uplift`)

> **Tóm tắt (VI):** Repo đã có `CookingShort916` (thẻ chữ tĩnh) và `StoryShort916`, chuyển động đều tính theo frame,
> nhưng chưa có lớp phủ SVG động, font tiếng Việt "Be Vietnam Pro" được gọi tên mà chưa đóng gói, và `ProgressBar` còn một
> CSS transition. Branch này thêm font, bộ kit SVG (`remotion-composer/src/svg/`), composition mới `CookingShort916Svg`
> đặt cạnh bản cũ, 3 cảnh mẫu, tuỳ chọn `overlay_style="svg"` cho `remotion_overlay`, skill và tài liệu. Bản cũ giữ nguyên.

Source of the uplift: the `svg-video-studio` skill (kit + workflow) and `svg-cooking-animation` skill,
now vendored in `.claude/skills/`.

## 1. Current state (audited 2026-12-21 on `main` @ `00b8800`)

| Area | Where | Notes |
|---|---|---|
| Cooking overlays | `remotion-composer/src/CookingShort916.tsx`, rendered by `tools/video/remotion_overlay.py` | Static HTML card per scene (step pill, label, bullet list), fade + 18 px slide. vi / en / none. Frame-driven (`interpolate`). |
| Story shorts (hybrid-2d) | `src/StoryShort916.tsx` | Image Ken Burns or video per scene + word captions (`CaptionOverlay`). Frame-driven. |
| Captions | `src/components/CaptionOverlay.tsx` | Word-level pages, explicitly no CSS transitions. |
| Character animation | `tools/character/character_animation.py`, `pipelines/character-animation` | HyperFrames + GSAP runtime, separate from Remotion. Not touched. |
| 3D cartoon | `cartoon3d-composer/` | React 19 + R3F. Not touched. |
| Fonts | `src/lib/localFonts.ts` | Bundled Space Grotesk + Playfair (latin only). |
| Inline SVG | charts (`components/charts/*`), `ScreenshotScene` | Data charts only; no animated SVG overlay kit. |

### Time-based (clock) animation found

Searched `remotion-composer/src` for `@keyframes`, `animation:`, `transition:`, `setTimeout`,
`requestAnimationFrame`, `Date.now`, `performance.now`, `Math.random`:

- `src/components/ProgressBar.tsx`: `transition: "width 0.15s ease"` when `animationStyle === "step"`.
  Remotion screenshots each frame independently, so this can capture half-finished widths. **Fixed** (removed; the
  step value is already computed per frame).
- `CollageBurst.tsx` and `ParticleOverlay.tsx` use Remotion's seeded `random()` / their own seeded PRNG: deterministic, OK.
- Everything else uses `useCurrentFrame` + `interpolate` / `spring`. No `@keyframes`, SMIL or timers.

### Gaps compared with the skill kit

| Gap | Impact | Fix in this branch |
|---|---|---|
| `'Be Vietnam Pro'` is first in the font stack of both 9:16 compositions but is **not bundled or loaded**, so renders fall back to Inter / Segoe UI / Noto Sans depending on the machine. | Vietnamese text looks different on Windows vs Linux; no offline guarantee. | Bundle Be Vietnam Pro 500/700/800 (latin + vietnamese subsets, OFL) in `src/fonts`, `loadBeVietnamPro()` in `localFonts.ts` (same deferred-microtask registration). Used by the new kit. |
| No animated SVG overlay pieces (write-on title, drawn badge, ticks, steam). | Cooking reels look static. | `src/svg/cooking.tsx` + `CookingShort916Svg`. |
| Safe zones are hard-coded per component (cooking card: bottom 432 / right 136; story captions: bottom 360). | Easy to drift; story captions at 360 sit inside the 420 px bottom UI band of the skill's spec. | `src/svg/core.tsx` exports `SAFE` / `SAFE_BOX` / `SafeZones` (red guide bands). New composition uses them. Existing ones left as they are (see "Not done"). |
| No reusable science / true-story / character building blocks for Remotion. | Every new short is hand-built. | Ported `science.tsx` (CountUp, Callout, FlowArrow, ScaleBar, Orbit, TimelineBar, …), `story.tsx` (Silhouette, DayCounter, IllustrationTag), `rig.tsx` (original-character rig: FK, IK, walk, keyframes, lip sync, bendy limbs), `effects.tsx`, `captions.tsx` (phrase captions + `musicVolume` ducking). |
| No still-check / loudness workflow for SVG scenes. | Problems found only after a full render. | `docs/svg-guide.md`: stills with `guides`, render, `finalize.py` to -14 LUFS (tool lives in the skill). |
| CSS transition in `ProgressBar`. | Possible flicker on step changes. | Removed. |

## 2. Changes (small steps, all additive except the ProgressBar line)

1. Fonts: `src/fonts/BeVietnamPro-*.woff2` + `BeVietnamPro-OFL.txt`; `loadBeVietnamPro()` in `src/lib/localFonts.ts`.
2. Kit: `src/svg/{core,fonts,theme,captions,science,story,rig,effects,cooking}.tsx|ts`.
3. Composition `CookingShort916Svg` (`src/CookingShort916Svg.tsx`), registered in `Root.tsx` next to `CookingShort916`.
   Same props + optional `dishTitle`, `titleSeconds`, `steam`, `guides`. Same fps/duration rules (reuses
   `calculateCookingShortMetadata`).
4. Reference compositions `SvgScienceDemo`, `SvgStoryDemo`, `SvgCharacterDemo` (`src/svg/demos/`). The science demo's
   numbers are sourced in `science.sources.md`. Characters are original.
5. `remotion_overlay` 0.2.0: optional `overlay_style` (`"card"` default = unchanged behaviour, `"svg"` =
   `CookingShort916Svg`), `dish_title`, `steam`. Tests added in `tests/test_remotion_overlay.py`.
6. `ProgressBar.tsx`: removed the CSS transition.
7. Skills: `.claude/skills/svg-video-studio/` and `.claude/skills/svg-cooking-animation/` (each with a short
   "inside OpenMontage" section). `skills/pipelines/cooking-asmr/compose-director.md` documents `overlay_style`.
8. Docs: this file and `docs/svg-guide.md`.

### Files touched

- Modified: `remotion-composer/src/Root.tsx`, `remotion-composer/src/lib/localFonts.ts`,
  `remotion-composer/src/components/ProgressBar.tsx`, `tools/video/remotion_overlay.py`,
  `tests/test_remotion_overlay.py`, `skills/pipelines/cooking-asmr/compose-director.md`.
- Added: `remotion-composer/src/CookingShort916Svg.tsx`, `remotion-composer/src/svg/**`,
  `remotion-composer/src/fonts/BeVietnamPro-*`, `.claude/skills/svg-video-studio/**`,
  `.claude/skills/svg-cooking-animation/**`, `docs/svg-uplift-plan.md`, `docs/svg-guide.md`.
- Nothing deleted.

## 3. Risks

- **Windows not tested.** Verified on Linux only (see PR). Font loading uses the same pattern as the existing bundled
  fonts, so it should behave the same on Windows.
- `CookingShort916Svg` card is a little taller than the old card (40 px ingredient text, per the skill's ≥ 40 px label
  rule). With 5+ long ingredients it grows upward over the food. Keep 1-4 ingredients per step on screen.
- The written-on title uses an estimated dash length (SVG `<text>` has no `getTotalLength()`); very long titles
  finish writing slightly early. Cosmetic.
- `steam` position is in frame pixels and the footage differs per video: check one still before a full render.
- `.claude/skills/svg-video-studio/templates/starter` is a standalone reference project (own `package.json`).
  It is not built by the repo; don't `npm install` it inside the repo unless you want a standalone video.

## 4. Not done (left for your decision)

- Switching the **existing** `CookingShort916` / `StoryShort916` to load Be Vietnam Pro (one import each). It changes
  how current outputs look, so it is left out until you say so.
- Moving `StoryShort916` captions from `bottomOffset={360}` to the 420 px safe line.
- Porting the Python tools `make_sfx.py`, `voice_check.py`, `timings_from_audio.py`, `finalize.py` into `tools/`
  as `BaseTool`s. They stay in the skill folder and are called directly (see guide). `ziboo-science-svg` skill not
  added (it belongs to the Ziboo Lab channel, not this repo).
