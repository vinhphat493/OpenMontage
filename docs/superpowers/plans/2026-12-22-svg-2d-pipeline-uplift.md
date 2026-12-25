# SVG 2D Video Studio & Cooking SVG Uplift Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate PR #3's Remotion 9:16 SVG kit + bundled `Be Vietnam Pro` font, add a zero-cost **`svg-2d`** visual mode (supporting Text → SVG, Image → SVG via `image_to_svg`, and Reference Video → SVG) to `storytelling-shorts` using the **Fixed Host Shell (`SvgShortHost`) + Staged Flexible Scene Body** architecture with 3-Gate QA (`svg_short_renderer`), and wire `overlay_style="svg"` (`CookingShort916Svg`) end-to-end in `cooking-asmr`.

**Architecture:** All fragile composition plumbing (font preloading, `<Sequence>` beat framing, scene-local word-timestamp slicing/rebasing for lip-sync, Level-2 traced `.svg` backdrops/props, `<Audio>`, Vietnamese `<CaptionOverlay bottomOffset={420} />`, and `<SafeZones />`) is locked inside `remotion-composer/src/SvgShortHost.tsx` and `@svg-kit/host`. Per-project episodes live cleanly under `projects/<project>/svg_episode/`, are temporarily staged into gitignored `remotion-composer/projects/_svg_stage_<token>/` by `svg_short_renderer`, and must pass Gate 1 (static determinism/safety scan), Gate 2 (`npx tsc --noEmit`), and Gate 3 (`still_sheet` producing `svg_contact_sheet.png` with red/amber `SafeZones`) before full `1080x1920 @ 30fps` rendering and `48kHz` local audio muxing.

**Tech Stack:** Remotion 4 (`4.0.484`), React 18 (`remotion-composer/`), TypeScript `5.3`, Node.js `v24.22.1`, Python `3.12` (`.venv`), `vtracer>=0.6.11`, `Pillow>=10.0`, `numpy>=1.24`, `pytest`, FFmpeg/ffprobe.

**Spec:** [`docs/superpowers/specs/2026-12-22-svg-2d-pipeline-uplift-design.md`](../specs/2026-12-22-svg-2d-pipeline-uplift-design.md)

## Global Constraints

- Platform & shell: Windows + PowerShell 5.1, Python `3.12` (`.venv\Scripts\python.exe`), Node.js `>= 22` (`v24.22.1`), `ffmpeg` and `ffprobe` on PATH.
- Workspace isolation: `remotion-composer/` stays on React `18.2.0` (NEVER upgrade to React 19; `cartoon3d-composer/` remains isolated).
- Zero cloud cost: `budget_default_usd: 0.0`; zero paid cloud TTS/image/video/music calls (`FORBIDDEN_PAID_CLOUD_TOOLS` in pipeline tests untouched; no `CodeAudio` 16 kHz decoder).
- Determinism: 100% of motion computed from `useCurrentFrame()` (`interpolate`, `spring`, Remotion seeded `random("key")`). Zero `@keyframes`, CSS `transition`, SMIL `<animate>` / `<animateTransform>`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `Date.now()`, `performance.now()`, or `Math.random()`.
- Visual & content hard rules: 100% original characters (own name, silhouette, palette; real people in true stories use `Silhouette` + `"minh hoạ"`); zero copied Qwen-SVG demo code/SVGs; sourced facts required for every number/date/claim; `"GIẢ ĐỊNH"` label on `"What if"` hypotheses.
- Safe zones & deliverable spec: `1080x1920 @ 30fps`, `yuv420p`, H.264 + `48kHz` stereo AAC; Shorts safe box `x in [60, 920]`, `y in [220, 1500]` (`SAFE = { top: 220, bottom: 420, right: 160, left: 60 }`), `SvgShortHost` captions at `bottomOffset = 420`.
- `image_to_svg` budget ceiling: `max_svg_bytes = 400_000` (`400 KB`) and `max_paths = 1_500`, with 1 automatic coarse-preset retry before failing fast.
- Clean git tree & Windows paths: Stage temporary episode files only under gitignored `remotion-composer/projects/_svg_stage_<token>/` and `remotion-composer/public/_staging/<token>/`, isolate `REMOTION_TMP`/`TMP`/`TEMP` under `work_dir/_remotion_tmp`, always pass `--props=<abs_path>` in equals form, use explicit `encoding="utf-8"` on all file I/O, normalize prop paths to POSIX `/`, and clean up all staging dirs in `finally:`.

## Review Focus

1. **SVG XML namespace URLs & code comments vs real banned tokens in Gate 1 (`validate_episode_static`):** Standard SVG declarations (`xmlns="http://www.w3.org/2000/svg"`, `xmlns:xlink="http://www.w3.org/1999/xlink"`) and JS comments (`// avoid @keyframes and Math.random()`) must NOT trigger false rejections, whereas actual `@keyframes`, `Math.random(`, or `https://example.com/a.png` in active code/markup fail with file name and line number (pinned in Task 5).
2. **Multi-file scene imports (`scenes.tsx` re-exporting `./scenes/s01` .. `./scenes/sNN`) & missing `timeline[].id`:** When an episode splits 10–16 scenes across subfiles and writes `export const SCENES: SvgSceneMap = { s01, s02 }`, Gate 1 must recognize shorthand and explicit object keys in `SCENES` and fail fast before Chromium if any `timeline[].id` is missing (pinned in Task 5).
3. **Boundary-straddling words, punctuation tokens, and silent scenes in `sliceSceneWords`:** Words overlapping a scene boundary (`startMs < sceneEndMs && endMs > sceneStartMs`), zero-word silent beats, or equal-start/end tokens must rebase cleanly into `[0, dur]` with `0 <= startSec <= endSec <= dur` and finite `wordTuples`, never yielding negative timestamps or `NaN` for `mouthFromWords(t, 0, wordTuples)` (pinned in Task 2).
4. **Transparent RGBA PNGs & over-budget noisy photos in `image_to_svg`:** Transparent PNG stickers/props must preserve clean background transparency rather than tracing alpha=0 regions as opaque black polygons, and high-detail images exceeding `max_svg_bytes` / `max_paths` must trigger the automatic coarse retry (and raise a clear `ValueError` when an intentionally tiny budget still cannot be met) (pinned in Task 4).
5. **Staging directory cleanup on Gate 2 (`tsc`) or Remotion subprocess failure:** When `tsc --noEmit` or `npx remotion` exits non-zero, `remotion-composer/projects/_svg_stage_<token>/`, `remotion-composer/public/_staging/<token>/`, and `work_dir/_remotion_tmp` must still be removed in `finally:` so failed runs never pollute `remotion-composer/` or Windows temp space (pinned in Task 5).

---

## File Structure

### Remotion Fonts, 9:16 SVG Kit, `CookingShort916Svg`, & Fixed Host Shell (Tasks 1–2)
- Create (port from `origin/svg-uplift`): `remotion-composer/src/fonts/BeVietnamPro-{500,700,800}-{latin,vi}.woff2`, `remotion-composer/src/fonts/BeVietnamPro-OFL.txt`
- Modify: `remotion-composer/src/lib/localFonts.ts` — add `VIETNAMESE` unicode range and `loadBeVietnamPro()`
- Modify: `remotion-composer/src/StoryShort916.tsx` — call `loadBeVietnamPro()` so `'Be Vietnam Pro'` in `VIETNAMESE_FONT_STACK` loads offline (`CookingShort916.tsx` untouched)
- Modify: `remotion-composer/src/components/ProgressBar.tsx` — remove clock-based CSS `transition` in `"step"` mode
- Create (port from `origin/svg-uplift`): `remotion-composer/src/svg/{assets.d.ts,core.tsx,fonts.ts,theme.ts,captions.tsx,cooking.tsx,science.tsx,story.tsx,rig.tsx,effects.tsx}` and `remotion-composer/src/svg/demos/{CharacterDemo.tsx,ScienceDemo.tsx,StoryDemo.tsx,characters.tsx,science.sources.md,science.timings.json,sfx-character.mp3}`
- Create (port from `origin/svg-uplift`): `remotion-composer/src/CookingShort916Svg.tsx`
- Modify: `tools/video/remotion_overlay.py` & `tests/test_remotion_overlay.py` — upgrade to v0.2.0 (`overlay_style: "card" | "svg"`, `dish_title`, `steam`)
- Create: `remotion-composer/src/svg/host.tsx` — `SvgWordSpan`, `SvgSceneProps`, `SvgSceneMap`, `SvgTimelineScene`, `sliceSceneWords()`, `SvgStageContext`, `<TracedSvg />` (SVG `<image>` + `delayRender`/`continueRender`)
- Create: `remotion-composer/src/SvgShortHost.tsx` — fixed host shell (`loadBeVietnamPro()`, `calculateSvgShortHostMetadata`, `<Sequence>` loop, optional `backdropSvgFile` `<Img>` pan/zoom, `<Audio>`, `<CaptionOverlay bottomOffset={420} />`, `<SafeZones show={Boolean(guides)} />`)
- Modify: `remotion-composer/src/Root.tsx` — register `CookingShort916Svg`, `SvgShortHost` (preview default), `SvgScienceDemo`, `SvgStoryDemo`, `SvgCharacterDemo` while preserving `StoryShort916` and all existing compositions
- Modify: `remotion-composer/tsconfig.json` & Create: `remotion-composer/remotion.config.ts` — configure `@svg-kit/*` → `src/svg/*` for both `tsc` and Remotion Webpack
- Test: `remotion-composer/src/svg/__tests__/host.test.ts`

### Layer 3 Skills Normalization (Task 3)
- Create: `.agents/skills/svg-video-studio/SKILL.md`, `README.vi.md`, `references/{characters,layout-text-render,science-shorts,true-stories}.md`, `examples/{README,script-science-earth-stop,script-true-story-chile-miners,timeline-character-dialogue,timeline-character-fight}.md`, `scripts/{make_sfx.py,finalize.py}` *(adapted from `origin/svg-uplift`: zero `templates/starter/` bloat, zero paid ElevenLabs lock-in, aligned to `VoiceStudio` + `faster-whisper` + `short_audio_mixer` + `SvgShortHost` + `image_to_svg`)*
- Create: `.agents/skills/svg-cooking-animation/SKILL.md`, `examples/{trung-op-la-nhan-vat.svg,trung-op-la-overlay.svg}`
- Create: identical mirrors under `.claude/skills/svg-video-studio/` and `.claude/skills/svg-cooking-animation/`
- Test: `tests/test_svg_skills_layout.py`

### Local Python Tools (`image_to_svg` & `svg_short_renderer`) (Tasks 4–5)
- Modify: `requirements.txt` — add `vtracer>=0.6.11`
- Create: `tools/graphics/image_to_svg.py` — `ImageToSvg(BaseTool)`, `convert_image_to_svg()`, 3 presets (`flat_illustration`, `detailed_backdrop`, `silhouette`), RGBA handling, `<svg viewBox>` normalization, byte/path budget guardrails + 1-pass coarse retry
- Test: `tests/test_image_to_svg.py`
- Create: `tools/video/svg_short_renderer.py` — `SvgShortRenderer(BaseTool)`, `validate_episode_static()` (Gate 1), `check_episode_typescript()` (Gate 2), `render_svg_still_sheet()` (Gate 3 `mode="still_sheet"`), `render_svg_short()` (`mode="render"`), staging + `finally:` cleanup
- Test: `tests/test_svg_short_renderer.py`

### Layer 2 Skill, Pipelines, Reference Analyst, Guide, & Windows Smoke Verification (Tasks 6–7)
- Create: `skills/svg-2d/SKILL.md` — Layer 2 guide (Text → SVG `CodeImage` rules + genre templates, `SvgShortHost` & `@svg-kit/*` contract, Level 1 + Level 2 `image_to_svg` matrix, 3-Gate `still_sheet` rubric, safe zones, hard rules)
- Modify: `skills/INDEX.md` — register `svg-2d/SKILL.md` (`skills/svg-2d/SKILL.md`) and Layer 3 `svg-video-studio` / `svg-cooking-animation`
- Create: `svg-guide.md` under `docs/` — Windows PowerShell 5.1 guide for `SvgShortHost`, `svg_short_renderer`, `image_to_svg`, and `CookingShort916Svg`
- Modify: `pipeline_defs/storytelling-shorts.yaml` — add `svg-2d` production mode, `svg-2d/SKILL`, `image_to_svg`, and `svg_short_renderer`
- Modify: `skills/pipelines/storytelling-shorts/{idea,script,scene-plan,assets,edit,compose,review}-director.md` — add `Mode C: svg-2d` while preserving all `cartoon-3d` & `hybrid-2d` contract tokens
- Modify: `skills/pipelines/cooking-asmr/{idea,scene-plan,compose}-director.md` — wire `overlay_style` (`"card"` | `"svg"`), `dish_title`, `steam`
- Modify: `skills/meta/video-reference-analyst.md` — add `metadata.visual_style_hint` (`"svg-2d"` | `"cartoon-3d"` | `"hybrid-2d"` | `"cooking-svg-overlay"`) and Text/Image/Reference-Video SVG routing
- Modify: `tests/test_storytelling_pipeline_schema.py` & `tests/test_cooking_pipeline_schema.py` — assert `svg-2d` and `overlay_style` wiring
- Test (Windows E2E smoke): `tests/test_e2e_svg_short_smoke.py` — real `image_to_svg` + `svg_short_renderer` (`still_sheet` + 3s `1080x1920 @ 30fps` MP4 render with Vietnamese diacritics verified by `ffprobe`)

---

### Task 1: Port PR #3 Remotion 9:16 SVG Kit, Bundled `Be Vietnam Pro`, `CookingShort916Svg`, & `remotion_overlay` v0.2.0

**Files:**
- Create: `remotion-composer/src/fonts/BeVietnamPro-500-latin.woff2`, `BeVietnamPro-500-vi.woff2`, `BeVietnamPro-700-latin.woff2`, `BeVietnamPro-700-vi.woff2`, `BeVietnamPro-800-latin.woff2`, `BeVietnamPro-800-vi.woff2`, `BeVietnamPro-OFL.txt`
- Modify: `remotion-composer/src/lib/localFonts.ts`
- Modify: `remotion-composer/src/StoryShort916.tsx`
- Modify: `remotion-composer/src/components/ProgressBar.tsx`
- Create: `remotion-composer/src/svg/{assets.d.ts,core.tsx,fonts.ts,theme.ts,captions.tsx,cooking.tsx,science.tsx,story.tsx,rig.tsx,effects.tsx}`
- Create: `remotion-composer/src/svg/demos/{CharacterDemo.tsx,ScienceDemo.tsx,StoryDemo.tsx,characters.tsx,science.sources.md,science.timings.json,sfx-character.mp3}`
- Create: `remotion-composer/src/CookingShort916Svg.tsx`
- Modify: `remotion-composer/src/Root.tsx`
- Modify: `tools/video/remotion_overlay.py`
- Modify: `tests/test_remotion_overlay.py`

**Interfaces:**
- Consumes: Git branch `origin/svg-uplift` (`f685a3b`) already fetched in local repo; existing `CookingShort916.tsx` and `StoryShort916.tsx` on `HEAD`.
- Produces:
  - `loadBeVietnamPro(weights?: Array<"500" | "700" | "800">): { fontFamily: string }` in `remotion-composer/src/lib/localFonts.ts`
  - Full 9:16 SVG kit in `remotion-composer/src/svg/*`
  - `CookingShort916Svg` + `SvgScienceDemo` + `SvgStoryDemo` + `SvgCharacterDemo` registered in `remotion-composer/src/Root.tsx` alongside existing `StoryShort916`
  - `build_overlay_props(..., dish_title: str | None = None, steam: dict[str, Any] | None = None) -> dict[str, Any]` and `render_cooking_overlay(..., overlay_style: str = "card", dish_title: str | None = None, steam: dict[str, Any] | None = None) -> Path` in `tools/video/remotion_overlay.py` (v0.2.0)

- [ ] **Step 1: Add the failing `overlay_style="svg"`, `dish_title`, and `steam` tests to `tests/test_remotion_overlay.py`**

Append the three unit tests from `origin/svg-uplift:tests/test_remotion_overlay.py`:
- `test_build_overlay_props_adds_svg_fields_only_when_given` (verifies `dishTitle` trimmed, `steam` `{x, y, scale}` coerced to floats, missing `steam.y` raises `ValueError`)
- `test_render_svg_style_uses_svg_composition` (verifies `overlay_style="svg"` invokes `CookingShort916Svg` instead of `CookingShort916` and passes `dishTitle`)
- `test_render_rejects_unknown_overlay_style` (verifies `overlay_style="neon"` raises `ValueError`)

- [ ] **Step 2: Run `pytest tests/test_remotion_overlay.py` to verify the new tests fail**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_remotion_overlay.py -v`
Expected: FAIL (`TypeError: build_overlay_props() got an unexpected keyword argument 'dish_title'`).

- [ ] **Step 3: Checkout clean runtime files from `origin/svg-uplift` and merge `Root.tsx` + `StoryShort916.tsx`**

1. Extract `remotion-composer/src/fonts/BeVietnamPro-*`, `remotion-composer/src/lib/localFonts.ts`, `remotion-composer/src/svg/`, `remotion-composer/src/CookingShort916Svg.tsx`, `remotion-composer/src/components/ProgressBar.tsx`, and `tools/video/remotion_overlay.py` from `origin/svg-uplift` (`git checkout origin/svg-uplift -- ...`).
2. Update `remotion-composer/src/Root.tsx` so BOTH `HEAD`'s `StoryShort916` and `origin/svg-uplift`'s `CookingShort916Svg`, `SvgScienceDemo`, `SvgStoryDemo`, `SvgCharacterDemo` are registered cleanly.
3. In `remotion-composer/src/StoryShort916.tsx`, import `loadBeVietnamPro` from `./lib/localFonts` and invoke `loadBeVietnamPro()` at module top level so `'Be Vietnam Pro'` loads offline (`CookingShort916.tsx` stays untouched).

- [ ] **Step 4: Verify TypeScript compilation and Python tests pass**

Run: `Push-Location remotion-composer; npx tsc --noEmit; $tsExit = $LASTEXITCODE; Pop-Location; if ($tsExit -ne 0) { exit $tsExit }; .\.venv\Scripts\python.exe -m pytest tests/test_remotion_overlay.py tests/test_story_short_renderer.py -v`
Expected: `npx tsc --noEmit` exits 0; all tests in `test_remotion_overlay.py` and `test_story_short_renderer.py` PASS.

- [ ] **Step 5: Commit Task 1**

```powershell
git add remotion-composer/src/fonts/BeVietnamPro-* remotion-composer/src/lib/localFonts.ts remotion-composer/src/StoryShort916.tsx remotion-composer/src/components/ProgressBar.tsx remotion-composer/src/svg remotion-composer/src/CookingShort916Svg.tsx remotion-composer/src/Root.tsx tools/video/remotion_overlay.py tests/test_remotion_overlay.py
git commit -m "feat(remotion): port Be Vietnam Pro, 9:16 SVG kit, and CookingShort916Svg"
```

---

### Task 2: Fixed Host Shell (`SvgShortHost.tsx`, `@svg-kit/host`, & `@svg-kit/*` Alias)

**Files:**
- Create: `remotion-composer/src/svg/host.tsx`
- Create: `remotion-composer/src/SvgShortHost.tsx`
- Modify: `remotion-composer/src/Root.tsx`
- Modify: `remotion-composer/tsconfig.json`
- Create: `remotion-composer/remotion.config.ts`
- Create: `remotion-composer/src/svg/__tests__/host.test.ts`

**Interfaces:**
- Consumes: `loadBeVietnamPro` (`src/lib/localFonts.ts`), `FONT, W, H, SAFE, SafeZones, clamp` (`src/svg/core.tsx`), `CaptionOverlay, WordCaption` (`src/components/CaptionOverlay.tsx`).
- Produces:
  - `@svg-kit/*` alias resolving to `remotion-composer/src/svg/*` in both `tsc` and Remotion Webpack.
  - `remotion-composer/src/svg/host.tsx`:
    ```ts
    export interface SvgWordSpan { word: string; startSec: number; endSec: number; }
    export interface SvgSceneProps {
      t: number; dur: number; frame: number; fps: number; globalSec: number;
      words: SvgWordSpan[]; wordTuples: [number, number][];
    }
    export type SvgSceneMap = Record<string, React.FC<SvgSceneProps>>;
    export interface SvgTimelineScene {
      id: string;
      startFrame: number;
      durationInFrames: number;
      backdropSvgFile?: string;
      backdropZoom?: [number, number];
      backdropPan?: [number, number];
      backdropOpacity?: number;
    }
    export function sliceSceneWords(
      words: WordCaption[],
      sceneStartFrame: number,
      sceneDurationFrames: number,
      fps: number,
    ): { words: SvgWordSpan[]; wordTuples: [number, number][] };
    export const SvgStageContext: React.Context<{ tracedPrefix: string }>;
    export const TracedSvg: React.FC<{
      file: string; x?: number; y?: number; width?: number; height?: number;
      opacity?: number; transform?: string; preserveAspectRatio?: string;
    }>;
    ```
  - `remotion-composer/src/SvgShortHost.tsx`:
    ```ts
    export interface SvgShortHostProps {
      [key: string]: unknown;
      timeline: SvgTimelineScene[];
      words: WordCaption[];
      audioFile?: string;
      tracedPrefix?: string;
      captionsEnabled: boolean;
      guides?: boolean;
      fps: number;
      durationInFrames: number;
      scenes?: SvgSceneMap;
    }
    export const calculateSvgShortHostMetadata: CalculateMetadataFunction<SvgShortHostProps>;
    export const SvgShortHost: React.FC<SvgShortHostProps>;
    export function createSvgShortHostComponent(boundScenes: SvgSceneMap): React.FC<SvgShortHostProps>;
    ```

- [ ] **Step 1: Write failing Node unit tests in `remotion-composer/src/svg/__tests__/host.test.ts` for `sliceSceneWords` (including Review Focus #3 edge cases)**

Create `remotion-composer/src/svg/wordSlice.ts` (pure TypeScript math module imported by `host.tsx` so Node's `--experimental-strip-types` tests it without bundling React/Remotion) or test `sliceSceneWords` directly:
```ts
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
```

- [ ] **Step 2: Run the Node test to verify it fails**

Run: `node --experimental-strip-types --test remotion-composer/src/svg/__tests__/host.test.ts`
Expected: FAIL (`ERR_MODULE_NOT_FOUND` for `wordSlice.ts`).

- [ ] **Step 3: Implement `wordSlice.ts`, `host.tsx`, `SvgShortHost.tsx`, `@svg-kit/*` alias (`tsconfig.json` + `remotion.config.ts`), and `Root.tsx` preview registration**

1. `remotion-composer/src/svg/wordSlice.ts`: pure `sliceSceneWords()` clamping each overlapping word (`endMs > sceneStartMs && startMs < sceneEndMs`) into `[0, dur]`, rounding to 4 decimals, and filtering non-alphanumeric/punctuation-only tokens out of `wordTuples` so character mouths stay closed during `"..."` pauses.
2. `remotion-composer/src/svg/host.tsx`: re-exports `sliceSceneWords`, defines `SvgSceneProps`/`SvgSceneMap`/`SvgTimelineScene`, `SvgStageContext` (`{ tracedPrefix: "" }`), and `<TracedSvg />` (resolves `file` via `staticFile(`${tracedPrefix}${file}`)` if not already prefixed with `_staging/`, preloads via `new Image()` inside `useEffect` with `delayRender`/`continueRender`, and renders SVG `<image href={resolvedUrl} x={x} y={y} width={width} height={height} opacity={opacity} transform={transform} preserveAspectRatio={preserveAspectRatio} />`).
3. `remotion-composer/src/SvgShortHost.tsx`: calls `loadBeVietnamPro()`, provides `SvgStageContext`, mounts each `timeline` entry in `<Sequence>`, renders optional `backdropSvgFile` via Remotion `<Img>` inside `<AbsoluteFill>` with deterministic `interpolate()` zoom (`backdropZoom ?? [1, 1.05]`) and pan (`backdropPan ?? [0, 0]`), renders `SceneComp` (throwing `new Error(\`SvgShortHost: missing scene component for id "\${item.id}"\`)` if missing), mounts `<Audio>` when `audioFile` is non-empty, mounts `<CaptionOverlay words={words} wordsPerPage={4} bottomOffset={SAFE.bottom} fontSize={52} fontFamily={FONT} color="#F8FAFC" highlightColor="#FACC15" backgroundColor="rgba(15, 23, 42, 0.82)" />`, and `<SafeZones show={Boolean(guides)} />` last. `createSvgShortHostComponent(boundScenes)` returns a thin wrapper passing `scenes={boundScenes}` for staged `entry.tsx` bundles.
4. `remotion-composer/tsconfig.json`: add `"baseUrl": "."` and `"paths": { "@svg-kit/*": ["src/svg/*"] }`.
5. `remotion-composer/remotion.config.ts`: configure `Config.overrideWebpackConfig` adding `resolve.alias["@svg-kit"] = path.resolve(process.cwd(), "src/svg")` (falling back to `__dirname` when loaded from `remotion-composer/`).
6. Register `SvgShortHost` (default empty preview props) in `remotion-composer/src/Root.tsx`.

- [ ] **Step 4: Run Node unit tests, `npx tsc --noEmit`, and a 1-frame Remotion still check on `SvgScienceDemo` / `SvgShortHost`**

Run:
```powershell
node --experimental-strip-types --test remotion-composer/src/svg/__tests__/host.test.ts
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Push-Location remotion-composer
npx tsc --noEmit
Pop-Location
```
Expected: All `host.test.ts` assertions PASS and `npx tsc --noEmit` exits 0.

- [ ] **Step 5: Commit Task 2**

```powershell
git add remotion-composer/src/svg/wordSlice.ts remotion-composer/src/svg/host.tsx remotion-composer/src/svg/__tests__/host.test.ts remotion-composer/src/SvgShortHost.tsx remotion-composer/src/Root.tsx remotion-composer/tsconfig.json remotion-composer/remotion.config.ts
git commit -m "feat(remotion): add SvgShortHost fixed shell and @svg-kit alias"
```

---

### Task 3: Normalize & Vendor Layer 3 SVG Skills (`.agents/skills/` + `.claude/skills/` Mirror)

**Files:**
- Create: `.agents/skills/svg-video-studio/SKILL.md`, `README.vi.md`, `references/{characters,layout-text-render,science-shorts,true-stories}.md`, `examples/{README,script-science-earth-stop,script-true-story-chile-miners,timeline-character-dialogue,timeline-character-fight}.md`, `scripts/{make_sfx.py,finalize.py}`
- Create: `.agents/skills/svg-cooking-animation/SKILL.md`, `examples/{trung-op-la-nhan-vat.svg,trung-op-la-overlay.svg}`
- Create: identical mirrors in `.claude/skills/svg-video-studio/**` and `.claude/skills/svg-cooking-animation/**`
- Create: `tests/test_svg_skills_layout.py`

**Interfaces:**
- Consumes: Skill markdown, references, examples, and local Python scripts (`make_sfx.py`, `finalize.py`) from `origin/svg-uplift:.claude/skills/`.
- Produces: Layer 3 skill directories `.agents/skills/svg-video-studio/` and `.agents/skills/svg-cooking-animation/` (resolvable by `tests/contracts/test_agent_skill_pointers.py` for Tasks 4 & 5) mirrored identically in `.claude/skills/`, stripped of `templates/starter/` bloat and adapted to OpenMontage's zero-cost local `VoiceStudio` + `faster-whisper` + `short_audio_mixer` + `SvgShortHost` (`@svg-kit/*`) + `image_to_svg` stack.

- [ ] **Step 1: Write failing layout & parity test `tests/test_svg_skills_layout.py`**

```python
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_svg_layer3_skills_exist_without_starter_bloat_and_match_claude_mirror() -> None:
    for skill in ("svg-video-studio", "svg-cooking-animation"):
        agents_dir = ROOT / ".agents" / "skills" / skill
        claude_dir = ROOT / ".claude" / "skills" / skill
        assert (agents_dir / "SKILL.md").is_file()
        assert (claude_dir / "SKILL.md").is_file()
        assert not (agents_dir / "templates" / "starter").exists()
        assert not (claude_dir / "templates" / "starter").exists()

        agents_files = {
            p.relative_to(agents_dir).as_posix(): p.read_bytes()
            for p in agents_dir.rglob("*")
            if p.is_file()
        }
        claude_files = {
            p.relative_to(claude_dir).as_posix(): p.read_bytes()
            for p in claude_dir.rglob("*")
            if p.is_file()
        }
        assert agents_files == claude_files

    studio_skill = (ROOT / ".agents" / "skills" / "svg-video-studio" / "SKILL.md").read_text(encoding="utf-8")
    assert "@svg-kit/" in studio_skill
    assert "SvgShortHost" in studio_skill
    assert "voicestudio_tts" in studio_skill
    assert "audio-elevenlabs.md" not in studio_skill
    assert (ROOT / ".agents" / "skills" / "svg-video-studio" / "scripts" / "make_sfx.py").is_file()
    assert (ROOT / ".agents" / "skills" / "svg-video-studio" / "scripts" / "finalize.py").is_file()
```

- [ ] **Step 2: Run `pytest tests/test_svg_skills_layout.py` to verify it fails**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_svg_skills_layout.py -v`
Expected: FAIL (`AssertionError` — `.agents/skills/svg-video-studio/SKILL.md` does not exist).

- [ ] **Step 3: Populate `.agents/skills/{svg-video-studio,svg-cooking-animation}` and mirror to `.claude/skills/`**

1. Extract `svg-cooking-animation` (`SKILL.md`, `examples/*`) and `svg-video-studio` (`README.vi.md`, `references/{characters,layout-text-render,science-shorts,true-stories}.md`, `examples/*`, plus `templates/starter/tools/{make_sfx.py,finalize.py}` relocated to `scripts/{make_sfx.py,finalize.py}`) from `origin/svg-uplift` into `.agents/skills/` — omitting `templates/starter/**`, `references/audio-elevenlabs.md`, `voice_check.py`, and `timings_from_audio.py`.
2. Update `.agents/skills/svg-video-studio/SKILL.md`, `README.vi.md`, and `references/layout-text-render.md` so the workflow uses OpenMontage's zero-cost local stack (`voicestudio_tts` → `faster-whisper` + `vi_alignment` → `projects/<project>/svg_episode/{timeline.json,scenes.tsx}` importing `@svg-kit/*` inside `SvgShortHost`, optional `image_to_svg` for Level-2 backdrops/props, `svg_short_renderer` `still_sheet` + `render`, and `short_audio_mixer` `48kHz` stereo, keeping `scripts/make_sfx.py` and `scripts/finalize.py` as optional local helpers). Ensure no non-existent `docs/<path>` backticked citation is written yet (Task 6 creates `svg-guide.md`).
3. Copy `.agents/skills/svg-video-studio` → `.claude/skills/svg-video-studio` and `.agents/skills/svg-cooking-animation` → `.claude/skills/svg-cooking-animation` byte-for-byte.

- [ ] **Step 4: Run `test_svg_skills_layout.py` and contract suites to verify green**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_svg_skills_layout.py tests/contracts/test_agent_skill_pointers.py tests/contracts/test_skill_reference_paths.py tests/contracts/test_skill_execute_examples.py -v`
Expected: PASS.

- [ ] **Step 5: Commit Task 3**

```powershell
git add .agents/skills/svg-video-studio .agents/skills/svg-cooking-animation .claude/skills/svg-video-studio .claude/skills/svg-cooking-animation tests/test_svg_skills_layout.py
git commit -m "docs(skills): vendor adapted svg-video-studio and svg-cooking-animation Layer 3 skills"
```

---

### Task 4: Level-2 Local Image Vectorizer Tool (`tools/graphics/image_to_svg.py`)

**Files:**
- Modify: `requirements.txt`
- Create: `tools/graphics/image_to_svg.py`
- Create: `tests/test_image_to_svg.py`

**Interfaces:**
- Consumes: `Pillow` (`PIL.Image`), `vtracer` (`vtracer.convert_image_to_svg_py`), `BaseTool` (`tools/base_tool.py`), `.agents/skills/svg-video-studio/SKILL.md`.
- Produces:
  - `PRESETS: dict[str, dict[str, Any]]` (`"flat_illustration"`, `"detailed_backdrop"`, `"silhouette"`)
  - `convert_image_to_svg(image_path: Path | str, output_path: Path | str, preset: str = "flat_illustration", max_dimension: int = 960, max_svg_bytes: int = 400_000, max_paths: int = 1_500) -> dict[str, Any]` returning `{"output_path": str, "width": int, "height": int, "svg_bytes": int, "path_count": int, "preset_used": str, "retried_coarse": bool}`
  - `class ImageToSvg(BaseTool)` (`name = "image_to_svg"`, `capability = "graphics"`, `provider = "local"`, `runtime = ToolRuntime.LOCAL`, `dependencies = ["python:PIL", "python:vtracer"]`, `agent_skills = ["svg-video-studio"]`)

- [ ] **Step 1: Install `vtracer>=0.6.11` into `.venv` and add to `requirements.txt`, then write failing tests in `tests/test_image_to_svg.py` (including Review Focus #4)**

1. Add `vtracer>=0.6.11` to `requirements.txt` and run `.\.venv\Scripts\python.exe -m pip install "vtracer>=0.6.11"`.
2. Create `tests/test_image_to_svg.py` testing:
   - `test_flat_illustration_and_silhouette_produce_valid_viewbox_svg`: draws a 1200×1800 multi-color RGB PNG with `Pillow`, calls `convert_image_to_svg(..., max_dimension=640)`, asserts downscaled `viewBox="0 0 427 640"` (or aspect-preserved dimensions `<= 640`), `xmlns="http://www.w3.org/2000/svg"`, `path_count >= 1`, `svg_bytes <= 400_000`, and zero `<script` or external `http` hrefs.
   - `test_rgba_transparent_sticker_does_not_fill_transparent_corner_black`: draws a 200×200 RGBA PNG with fully transparent outer border (`(0, 0, 0, 0)`) and an orange circle in the center; verifies `convert_image_to_svg` strips/skips full-canvas `#000000` alpha-artifact background or preserves transparent background cleanly (no `#000000` / `rgb(0,0,0)` path when input contains zero dark pixels!).
   - `test_over_budget_noisy_image_retries_coarse_and_enforces_hard_cap`: generates a synthetic multi-color checkerboard/noise PNG; verifies coarse retry triggers (`retried_coarse is True`) when initial trace exceeds a tight `max_paths` threshold, and raises `ValueError` with `"budget"` when `max_svg_bytes=50` is impossible even after retry.
   - `test_tool_registry_discovers_image_to_svg`: verifies `registry.discover()` registers `"image_to_svg"` and `tool.execute(payload)` returns `ToolResult(success=True, cost_usd=0.0)`.

- [ ] **Step 2: Run `pytest tests/test_image_to_svg.py` to verify it fails**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_image_to_svg.py -v`
Expected: FAIL (`ModuleNotFoundError: No module named 'tools.graphics.image_to_svg'`).

- [ ] **Step 3: Implement `tools/graphics/image_to_svg.py`**

Key implementation rules:
- Preprocess with `Pillow` inside a temp directory:
  - Downscale with `Image.Resampling.LANCZOS` when `max(w, h) > max_dimension` (`256 <= max_dimension <= 1920`).
  - For RGBA images with transparent pixels (`alpha < 16`): `vtracer` handles PNG alpha natively when saved as RGBA `.png`; for `preset="silhouette"` (`colormode="binary"`), composite onto white background first so transparent pixels trace as background rather than black foreground.
- Run `vtracer.convert_image_to_svg_py(str(tmp_png), str(tmp_svg), **params)` for the selected preset (`flat_illustration`, `detailed_backdrop`, `silhouette`).
- Post-normalize UTF-8 SVG text: ensure root `<svg ...>` has `xmlns="http://www.w3.org/2000/svg"` and `viewBox="0 0 {w} {h}"`, strip any `<script...</script>`, and count `<path\b` tags + UTF-8 byte length.
- If `svg_bytes > max_svg_bytes` or `path_count > max_paths`: retry once with coarse parameters (`max_dimension = max(256, int(max_dimension * 0.75))`, `filter_speckle = params["filter_speckle"] * 2`, `layer_difference = min(64, params.get("layer_difference", 24) + 12)`, `color_precision = max(4, params.get("color_precision", 6) - 1)`). If still over budget, raise `ValueError(f"SVG exceeds budget after coarse retry: {svg_bytes} bytes (max {max_svg_bytes}), {path_count} paths (max {max_paths})")`.

- [ ] **Step 4: Run `test_image_to_svg.py` and `test_agent_skill_pointers.py`**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_image_to_svg.py tests/contracts/test_agent_skill_pointers.py -v`
Expected: All tests PASS.

- [ ] **Step 5: Commit Task 4**

```powershell
git add requirements.txt tools/graphics/image_to_svg.py tests/test_image_to_svg.py
git commit -m "feat(graphics): add local image_to_svg vtracer tool with budget guardrails"
```

---

### Task 5: 3-Gate Automated QA & Renderer (`tools/video/svg_short_renderer.py`)

**Files:**
- Create: `tools/video/svg_short_renderer.py`
- Create: `tests/test_svg_short_renderer.py`

**Interfaces:**
- Consumes: `SvgShortHost` & `createSvgShortHostComponent` (`remotion-composer/src/SvgShortHost.tsx`), `@svg-kit/*` (`remotion-composer/src/svg/*`), `_convert_word_caption` pattern (`tools/video/story_short_renderer.py`), `BaseTool` (`tools/base_tool.py`).
- Produces:
  - `build_svg_short_props(timeline: list[dict[str, Any]], words: list[dict[str, Any]] | None = None, audio_file: str | None = None, traced_prefix: str = "", captions_enabled: bool = True, guides: bool = False, fps: int = 30) -> dict[str, Any]` (converts snake_case `{id, start_sec, duration_sec, backdrop_svg?, backdrop_zoom?, backdrop_pan?, backdrop_opacity?}` + word timestamps into frame-accurate camelCase `SvgShortHostProps` `{timeline: SvgTimelineScene[], words: WordCaption[], ...}`)
  - `validate_episode_static(episode_dir: Path | str, timeline: list[dict[str, Any]], max_svg_bytes: int = 400_000) -> list[str]` (Gate 1 — returns list of human-readable violation strings; empty list means valid)
  - `check_episode_typescript(staged_dir: Path, episode_dir: Path, remotion_dir: Path) -> list[str]` (Gate 2 — runs `npx tsc --noEmit -p <staged_dir>/tsconfig.episode.json`, remapping staged file paths back to `episode_dir`)
  - `render_svg_still_sheet(episode_dir: Path | str, output_path: Path | str, timeline: list[dict[str, Any]] | None = None, words: list[dict[str, Any]] | None = None, captions_enabled: bool = True, fps: int = 30, extra_sample_seconds: list[float] | None = None, stills_dir: Path | str | None = None, work_dir: Path | str | None = None, remotion_dir: Path | str | None = None) -> dict[str, Any]` (Gate 3 — renders `guides=True` stills, validates non-black/non-flat pixels, writes labeled grid `contact_sheet.png`)
  - `render_svg_short(episode_dir: Path | str, output_path: Path | str, timeline: list[dict[str, Any]] | None = None, words: list[dict[str, Any]] | None = None, audio_path: Path | str | None = None, captions_enabled: bool = True, fps: int = 30, work_dir: Path | str | None = None, remotion_dir: Path | str | None = None) -> Path` (`mode="render"`, `guides=False`, `1080x1920 @ 30fps`, `--codec=h264 --pixel-format=yuv420p --crf=20`)
  - `class SvgShortRenderer(BaseTool)` (`name = "svg_short_renderer"`, `capability = "video_post"`, `provider = "remotion"`, `runtime = ToolRuntime.LOCAL`, `dependencies = ["cmd:npx"]`, `agent_skills = ["svg-video-studio", "remotion"]`)

- [ ] **Step 1: Write failing unit tests in `tests/test_svg_short_renderer.py` (covering Review Focus #1, #2, and #5)**

Include fast, deterministic unit tests (plus real `tsc --noEmit` Gate 2 verification against `remotion-composer/`):
1. `test_gate1_allows_svg_xmlns_and_comments_but_blocks_clocks_random_and_remote_urls` (Review Focus #1): verifies `xmlns="http://www.w3.org/2000/svg"` and `// never use @keyframes or Math.random()` pass with `[]`, whereas active `@keyframes`, `transition:`, `<animateTransform`, `Math.random()`, `setTimeout(`, or `https://cdn.example.com/pic.png` return violations naming the exact file and line.
2. `test_gate1_supports_multifile_scene_reexports_and_catches_missing_timeline_scene_id` (Review Focus #2): creates `scenes/s01.tsx`, `scenes/s02.tsx`, and `scenes.tsx` with `export const SCENES: SvgSceneMap = { s01, s02 }`; verifies timeline `[{id: "s01", ...}, {id: "s02", ...}]` passes, while `[{id: "s03", ...}]` or missing `backdrop_svg` returns a clear error.
3. `test_gate2_real_tsc_catches_bad_kit_prop_and_cleans_up_staging` (Review Focus #5): writes a temporary `episode_dir/scenes.tsx` importing `@svg-kit/science` with an invalid prop `<CountUp wrongProp={123} />`, invokes `SvgShortRenderer().execute(payload)` (`mode="still_sheet"`), asserts `result.success is False`, `"wrongProp"` appears in `result.error` mapped to `scenes.tsx`, AND asserts zero `_svg_stage_*` or `_staging/*` directories remain in `remotion-composer/projects/`, `remotion-composer/public/_staging/`, or `work_dir/_remotion_tmp`!
4. `test_gate2_real_tsc_passes_valid_multifile_episode_and_mocked_still_sheet_stitches_grid`: writes a valid multi-file episode using `@svg-kit/core`, `@svg-kit/science`, `@svg-kit/rig`, `@svg-kit/host` (`<TracedSvg />`), lets real Gate 1 + real Gate 2 (`npx tsc --noEmit`) run against `remotion-composer/`, mocks only the final `remotion still` subprocess to emit 1080×1920 non-black PNGs, and verifies `svg_contact_sheet.png` is stitched and all staging directories are cleaned up.
5. `test_tool_registry_discovers_svg_short_renderer`: verifies `registry.discover()` registers `"svg_short_renderer"`.

- [ ] **Step 2: Run `pytest tests/test_svg_short_renderer.py` to verify it fails**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_svg_short_renderer.py -v`
Expected: FAIL (`ModuleNotFoundError: No module named 'tools.video.svg_short_renderer'`).

- [ ] **Step 3: Implement `tools/video/svg_short_renderer.py`**

Key implementation details:
- **Comment stripper for Gate 1 `.tsx`/`.ts` scan:** Strip `//...` line comments and `/*...*/` block comments (preserving newline counts so line numbers stay exact!) before scanning for banned tokens (`@keyframes`, `\banimation\s*:`, `\btransition\s*:`, `<\s*animate(?:Transform|Motion)?\b`, `\b(?:setTimeout|setInterval|requestAnimationFrame)\s*\(`, `\bDate\.now\s*\(`, `\bperformance\.now\s*\(`, `\bMath\.random\s*\(`, `\bfetch\s*\(`, `\bXMLHttpRequest\b`, and `https?://` after stripping allowlisted `http://www.w3.org/2000/svg` and `http://www.w3.org/1999/xlink`).
- **`SCENES` key extraction in Gate 1:** Parse `export const SCENES` object literal body in `scenes.tsx` (supporting both shorthand `{ s01, s02 }` and explicit `{ s01: SceneOne, "s02": SceneTwo }`) and verify every `timeline[i]["id"]` is present.
- **Staged wrapper `entry.tsx` & `tsconfig.episode.json` in `remotion-composer/projects/_svg_stage_<token>/`:**
  - Copy `episode_dir/**/*.ts(x)` into `_svg_stage_<token>/episode/`.
  - Write `_svg_stage_<token>/entry.tsx` registering `Composition id="SvgShortHost"` (`1080x1920`, `fps=30`, `calculateMetadata={calculateSvgShortHostMetadata}`, `component={createSvgShortHostComponent(SCENES)}`).
  - Write `_svg_stage_<token>/tsconfig.episode.json` extending `../../tsconfig.json` with `"baseUrl": "../.."` and `"include": ["./**/*.ts", "./**/*.tsx", "../../src/svg/**/*", "../../src/SvgShortHost.tsx", "../../src/fonts/fonts.d.ts"]`.
  - Run `npx tsc --noEmit -p <tsconfig.episode.json>` from `remotion-composer/` in Gate 2 before any `remotion still` or `remotion render` call.
- **Browser executable passthrough:** If `os.environ.get("REMOTION_BROWSER_EXECUTABLE")` is set, append `--browser-executable=<path>` to Remotion CLI commands.
- **Gate 3 (`still_sheet`):** Render mid-frame `startFrame + durationInFrames // 2` per scene (plus any `extra_sample_seconds`) with `guides=True`, check `ImageStat.Stat(gray).mean >= 5.0` and `extrema[1] - extrema[0] >= 10`, and stitch a 3-column labeled `Pillow` contact sheet at `output_path`.

- [ ] **Step 4: Run `test_svg_short_renderer.py` and `test_agent_skill_pointers.py`**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_svg_short_renderer.py tests/contracts/test_agent_skill_pointers.py -v`
Expected: All tests PASS (including real `npx tsc --noEmit` Gate 2 validation!).

- [ ] **Step 5: Commit Task 5**

```powershell
git add tools/video/svg_short_renderer.py tests/test_svg_short_renderer.py
git commit -m "feat(video): add svg_short_renderer with 3-gate static, tsc, and SafeZones still-sheet QA"
```

---

### Task 6: Layer 2 `skills/svg-2d/SKILL.md`, Pipeline Wiring (`storytelling-shorts` + `cooking-asmr`), Reference Analyst, & Developer Guide

**Files:**
- Create: `skills/svg-2d/SKILL.md`
- Modify: `skills/INDEX.md`
- Create: `svg-guide.md` under `docs/`
- Modify: `pipeline_defs/storytelling-shorts.yaml`
- Modify: `skills/pipelines/storytelling-shorts/{idea,script,scene-plan,assets,edit,compose,review}-director.md`
- Modify: `skills/pipelines/cooking-asmr/{idea,scene-plan,compose}-director.md`
- Modify: `skills/meta/video-reference-analyst.md`
- Modify: `tests/test_storytelling_pipeline_schema.py`
- Modify: `tests/test_cooking_pipeline_schema.py`

**Interfaces:**
- Consumes: `image_to_svg` (Task 4), `svg_short_renderer` (Task 5), `remotion_overlay` v0.2.0 (Task 1), Layer 3 `svg-video-studio` & `svg-cooking-animation` (Task 3).
- Produces:
  - `skills/svg-2d/SKILL.md` registered in `skills/INDEX.md`
  - `svg-2d` mode declared in `pipeline_defs/storytelling-shorts.yaml` and documented across all `storytelling-shorts` stage directors
  - `overlay_style` (`"card"` | `"svg"`), `dish_title`, `steam` documented across `cooking-asmr` `idea`, `scene-plan`, and `compose` directors
  - `metadata.visual_style_hint` (`"svg-2d"` | `"cartoon-3d"` | `"hybrid-2d"` | `"cooking-svg-overlay"`) documented in `skills/meta/video-reference-analyst.md`
  - Windows PowerShell developer guide at `docs/` (`svg-guide.md`)

- [ ] **Step 1: Update `tests/test_storytelling_pipeline_schema.py` and `tests/test_cooking_pipeline_schema.py` with failing `svg-2d` and `overlay_style` assertions**

1. In `tests/test_storytelling_pipeline_schema.py`:
   - Assert `"svg-2d"` is in `production_modes` (`mode_names`).
   - Assert `{"image_to_svg", "svg_short_renderer"}.issubset(get_stage_tools(manifest, "assets"))` and `"svg_short_renderer"` is in `get_stage_tools(manifest, "edit")` and `get_stage_tools(manifest, "compose")`.
   - Assert `"svg-2d"` and `"svg_short_renderer"` appear in `idea`, `scene_plan`, `assets`, `edit`, `compose` director skills, `"svg_contact_sheet.png"` appears in `assets-director.md`, and `"svg-2d/SKILL.md"` is registered in `skills/INDEX.md`.
2. In `tests/test_cooking_pipeline_schema.py`:
   - Assert `"overlay_style"` appears in `idea-director.md` and `compose-director.md`, and `"CookingShort916Svg"` appears in `compose-director.md`.

- [ ] **Step 2: Run pipeline schema tests to verify they fail**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_storytelling_pipeline_schema.py tests/test_cooking_pipeline_schema.py -v`
Expected: FAIL (`AssertionError: assert 'svg-2d' in ['cartoon-3d', 'hybrid-2d']`).

- [ ] **Step 3: Author `skills/svg-2d/SKILL.md`, `svg-guide.md` under `docs/`, and update `skills/INDEX.md`, `pipeline_defs/storytelling-shorts.yaml`, stage directors, and `video-reference-analyst.md`**

Ensure:
1. `skills/svg-2d/SKILL.md` documents:
   - Pure **Text → SVG** authoring rules from the Qwen-SVG research (`CodeImage` `<g id="g-..." data-role="object|part">`, `<linearGradient id="r-...">`, `<use>` instancing, stroke-dashoffset write-on, and the genre beat templates: storytelling/fables, history, comedy skit, science/"what if", sports tactical board, infographic/process cycle, AI UI demo, exploded-view tech).
   - `SvgShortHost` + `@svg-kit/*` contract (`timeline.json`, `scenes.tsx`, multi-file `scenes/s01.tsx` split rule for `>= 6` scenes, `wordTuples` lip-sync).
   - Level 1 (pure semantic TSX/SVG) + Level 2 (`image_to_svg` `flat_illustration` / `detailed_backdrop` / `silhouette`) decision matrix.
   - Mandatory 3-Gate QA (`still_sheet` → `svg_contact_sheet.png` inspection against red/amber `SafeZones` before full render) and hard rules (original characters, `Silhouette` + `"minh hoạ"` for real people, sourced facts, `"GIẢ ĐỊNH"` for hypotheses).
2. Every `<tool>.execute({...})` code example written in any `skills/**/*.md` or `docs/**/*.md` file uses **exact keys** from `remotion_overlay`, `image_to_svg`, and `svg_short_renderer` `input_schema` (verified by `test_skill_execute_examples.py`), and every backticked `docs/<path>` path exists on disk (verified by `test_skill_reference_paths.py`).
3. Preserve all existing required tokens in `storytelling-shorts` and `cooking-asmr` director markdown files.

- [ ] **Step 4: Run pipeline schema tests and the entire `tests/contracts/` suite**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_storytelling_pipeline_schema.py tests/test_cooking_pipeline_schema.py tests/contracts/ -v`
Expected: 100% PASS.

- [ ] **Step 5: Commit Task 6**

```powershell
git add skills/svg-2d/SKILL.md skills/INDEX.md docs/svg-guide.md pipeline_defs/storytelling-shorts.yaml skills/pipelines/storytelling-shorts skills/pipelines/cooking-asmr skills/meta/video-reference-analyst.md tests/test_storytelling_pipeline_schema.py tests/test_cooking_pipeline_schema.py
git commit -m "feat(pipelines): wire svg-2d mode, cooking overlay_style, and reference video routing"
```

---

### Task 7: End-to-End Windows Render Smoke Test (`image_to_svg` + `SvgShortHost` + `CookingShort916Svg`)

**Files:**
- Create: `tests/test_e2e_svg_short_smoke.py`

**Interfaces:**
- Consumes: `ImageToSvg` (Task 4), `SvgShortRenderer` (Task 5), `RemotionOverlay` v0.2.0 (Task 1), `ffprobe` on PATH.
- Produces: Real Windows end-to-end verification proving `image_to_svg` + `SvgShortHost` (`still_sheet` + `render`) + `CookingShort916Svg` render valid `1080x1920 @ 30fps` `yuv420p` MP4s with bundled `Be Vietnam Pro` Vietnamese diacritics and leave a 100% clean git tree.

- [ ] **Step 1: Write `tests/test_e2e_svg_short_smoke.py`**

Write two real Windows integration smoke tests in `tests/test_e2e_svg_short_smoke.py`:
1. `test_e2e_svg_short_host_hybrid_level1_and_level2_render(tmp_path)`:
   - Generates a synthetic sky/hill PNG in `tmp_path` and traces it via `ImageToSvg().execute(...)` into `episode_dir/traced/bg.svg` (Level 2).
   - Writes a 2-scene (3.0s total) `episode_dir/timeline.json` + `episode_dir/scenes.tsx` combining `backdrop_svg: "traced/bg.svg"` with Level-1 `@svg-kit/rig` (`Character` walking + `mouthFromWords(t, 0, wordTuples)`), `@svg-kit/science` (`CountUp`), and Vietnamese text `"Ấn tượng: 1.670 km/h — Đỗ Phở"` + word captions.
   - Runs `SvgShortRenderer().execute(...)` with `mode="still_sheet"` → asserts `svg_contact_sheet.png` exists and has non-black pixels.
   - Runs `SvgShortRenderer().execute(...)` with `mode="render"` → probes the output MP4 via `ffprobe` asserting `width == 1080`, `height == 1920`, `pix_fmt == "yuv420p"`, `r_frame_rate == "30/1"`, `2.8 <= duration <= 3.2`, and asserts zero leftover `_svg_stage_*` directories in `remotion-composer/projects/`.
2. `test_e2e_cooking_short_916_svg_overlay_render(tmp_path)`:
   - Generates a 2.0s `1080x1920 @ 30fps` test MP4 with `ffmpeg` (`testsrc2` + `sine` 48 kHz stereo audio), runs `RemotionOverlay().execute(...)` with `overlay_style="svg"`, `text_overlay_mode="vi"`, `dish_title="Phở bò tái lăn"`, `steam={"x": 540, "y": 900}`, and verifies via `ffprobe` that the output MP4 is `1080x1920 @ 30fps` with `48000` Hz stereo audio.

- [ ] **Step 2: Run the Windows E2E smoke test and full affected test suite**

Run:
```powershell
.\.venv\Scripts\python.exe -m pytest tests/test_e2e_svg_short_smoke.py tests/test_image_to_svg.py tests/test_svg_short_renderer.py tests/test_remotion_overlay.py tests/test_svg_skills_layout.py tests/test_storytelling_pipeline_schema.py tests/test_cooking_pipeline_schema.py tests/contracts/ -v
git status -sb
```
Expected: All tests PASS; `git status -sb` shows no leftover staging artifacts in `remotion-composer/`.

- [ ] **Step 3: Commit Task 7**

```powershell
git add tests/test_e2e_svg_short_smoke.py
git commit -m "test(svg): add Windows E2E smoke tests for SvgShortHost, image_to_svg, and CookingShort916Svg"
```
