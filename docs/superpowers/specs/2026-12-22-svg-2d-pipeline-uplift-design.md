# Design Spec: SVG 2D Video Studio & Cooking SVG Uplift (`svg-2d` + `CookingShort916Svg` + `image_to_svg`)

- **Date:** 2026-12-22
- **Author:** Antigravity + User
- **Status:** Draft (Pending Human Approval)
- **Target Workspace:** `openmontage-cooking` (`remotion-composer/`, `tools/graphics/`, `tools/video/`, `pipeline_defs/`, `skills/`, `.agents/skills/`)
- **Upstream References:** Qwen-SVG research summary (`QwenLM/Qwen-SVG` tech report techniques — zero code copied), PR #3 (`origin/svg-uplift` @ `f685a3b`)

---

## 1. Intent & Why

The `Qwen-SVG` paper and project demos show that flat-vector 2D scenes, characters, science/infographic explainers, and illustrated stories represented as structured SVG code + frame-driven animation fit short-form vertical storytelling niches (`9:16` YouTube Shorts / TikTok / Reels) remarkably well — whether starting from **text**, **reference image(s)**, or a **reference video**.

Meanwhile, PR #3 (`origin/svg-uplift`) already proved a working Remotion React 18 9:16 SVG kit (`Be Vietnam Pro` bundled font, `src/svg/{core,cooking,science,story,rig,effects,captions}`, `CookingShort916Svg`, and three reference demos: `SvgScienceDemo`, `SvgStoryDemo`, `SvgCharacterDemo`). However, PR #3 stops short of real pipeline integration:
1. Only `cooking-asmr`'s final `compose` step mentions `overlay_style="svg"`; `storytelling-shorts` has no 2D animated-SVG production mode at all.
2. Reference-video intake (`skills/meta/video-reference-analyst.md`) cannot yet route flat-vector / infographic / 2D cartoon reference videos to an SVG production path, and there is no local image-to-vector layer tool (`image_to_svg`) for turning reference images or keyframes into clean SVG backdrops/props.
3. PR #3 placed its skills only in `.claude/skills/` alongside a 3,864-line duplicate standalone `templates/starter/` project and paid ElevenLabs instructions — conflicting with OpenMontage's 3-layer skill contract (`.agents/skills/` + `skills/`) and `openmontage-cooking`'s **zero-cloud-API-cost** local stack (`VoiceStudio` clone TTS + `faster-whisper` word alignment + `short_audio_mixer` / `cooking_audio_mixer` at `48kHz` stereo).

**Primary Goal:** Integrate PR #3's Remotion 9:16 SVG kit cleanly into `openmontage-cooking`, add a first-class **`svg-2d`** visual mode to `storytelling-shorts` (and full `overlay_style="svg"` wiring to `cooking-asmr`), combine **Level 1 (semantic `<g>` TSX kit/paths)** with **Level 2 (local `vtracer` `image_to_svg` vectorization)** so the system handles **text, image, and reference-video** inputs end-to-end at **$0 cloud cost**, and structurally eliminate LLM TSX authoring errors via a **Fixed Host Shell + Flexible Scene Body (`SvgShortHost` + Staged Episode Modules)** architecture with a mandatory 3-Gate QA check.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. **Port Clean PR #3 Runtime Uplift (`remotion-composer/` & `remotion_overlay`):**
   - Bundle `Be Vietnam Pro` (`500`, `700`, `800` weights, Latin + Vietnamese subsets, OFL) in `remotion-composer/src/fonts/` and register `loadBeVietnamPro()` in `remotion-composer/src/lib/localFonts.ts`.
   - Port the 9:16 SVG kit into `remotion-composer/src/svg/` (`core`, `fonts`, `theme`, `captions`, `cooking`, `science`, `story`, `rig`, `effects`, plus reference demos `SvgScienceDemo`, `SvgStoryDemo`, `SvgCharacterDemo`).
   - Add `CookingShort916Svg` alongside untouched `CookingShort916`, remove the clock-based CSS `transition` in `ProgressBar.tsx`, and upgrade `tools/video/remotion_overlay.py` to v0.2.0 (`overlay_style: "card" | "svg"`, `dish_title`, `steam`).
2. **Fixed Shell + Flexible Scene Body Architecture (`SvgShortHost` + Staged Episode Modules):**
   - Build a permanent, locked host composition `remotion-composer/src/SvgShortHost.tsx` (and shared types/helpers in `remotion-composer/src/svg/host.tsx`) that owns **100% of system plumbing**: preloading `Be Vietnam Pro`, mounting beat-aligned `<Sequence>` slices from `timeline`, slicing and rebasing `faster-whisper` word timestamps (`sceneWords` relative to `0.0s`) for effortless character lip-sync (`mouthFromWords`), rendering optional Level-2 traced `.svg` backdrops with frame-driven pan/zoom, playing staged audio, rendering Vietnamese `<CaptionOverlay>` inside the Shorts safe zone (`bottomOffset = 420`), and toggling `<SafeZones show={guides} />`.
   - Configure the `@svg-kit/*` import alias in both `remotion-composer/tsconfig.json` and `remotion-composer/remotion.config.ts` so per-project scene files under `projects/<project>/svg_episode/` never write fragile `../../` relative imports and never touch `remotion-composer/src/Root.tsx`.
3. **Hybrid Level 1 + Level 2 Image/Video/Text → SVG Authoring (`image_to_svg`):**
   - Add `tools/graphics/image_to_svg.py` (`ImageToSvg` `BaseTool`, local CPU, $0 cost) wrapping `Pillow` preprocessing + `vtracer` color/binary vectorization + SVG viewBox/attribute sanitization + strict byte/path budget guardrails (`<= 400 KB`, `<= 1,500` `<path>` elements, with automatic coarse-preset retry).
   - Enable scenes to layer **Level 2** traced vector backdrops/props (`<TracedSvg />` or `backdropSvgFile`) underneath **Level 1** articulated semantic `<g>` components (`Character` FK/IK/walk/lip-sync rig, `Planet`, `CountUp`, `Callout`, `FlowArrow`, `ScaleBar`, `Silhouette`, `DayCounter`, plus custom frame-driven `<path>`/`<g>` shapes).
4. **3-Gate Automated QA Renderer (`svg_short_renderer`):**
   - Add `tools/video/svg_short_renderer.py` (`SvgShortRenderer` `BaseTool`, local Remotion React 18) staging episodes into gitignored `remotion-composer/projects/_svg_stage_<token>/` and `remotion-composer/public/_staging/<token>/` with isolated `REMOTION_TMP` and `finally:` cleanup.
   - Enforce **Gate 1 (Static Determinism & Safety Scan)** → **Gate 2 (`npx tsc --noEmit` TypeScript Compile Check)** → **Gate 3 (`mode="still_sheet"` rendering `svg_contact_sheet.png` with red/amber `<SafeZones show={true} />` guides + non-black/non-flat pixel assertions)** before `mode="render"` (`1080x1920 @ 30fps`, `yuv420p`, `guides=False`).
5. **End-to-End Pipeline & Reference-Video Integration:**
   - Add `svg-2d` as the 3rd `production_mode` / `visual_mode` in `pipeline_defs/storytelling-shorts.yaml` and update `skills/pipelines/storytelling-shorts/{idea,script,scene-plan,assets,edit,compose,review}-director.md`, reusing `voicestudio_tts` + `faster-whisper` + `vi_alignment` + `short_audio_mixer` (`48kHz` stereo).
   - Wire `overlay_style` (`"card"` default | `"svg"`) across `skills/pipelines/cooking-asmr/{idea,scene-plan,compose}-director.md`.
   - Update `skills/meta/video-reference-analyst.md` so reference videos (or user images) exhibiting 2D flat-vector / infographic / 2D rigged cartoon visuals are classified (`visual_style_hint: "svg-2d"` or `"cooking-svg-overlay"`) and routed cleanly while enforcing 100% original characters and scripts.
6. **3-Layer Skill Normalization & Deduplication:**
   - Place adapted Layer 3 skills in `.agents/skills/svg-video-studio/` and `.agents/skills/svg-cooking-animation/` (mirrored identically in `.claude/skills/` per repo convention), **dropping** PR #3's 3,864-line duplicate `templates/starter/` project and paid ElevenLabs lock-in.
   - Add Layer 2 `skills/svg-2d/SKILL.md` (mirroring `skills/cartoon-3d/SKILL.md`), register it in `skills/INDEX.md`, and ship Windows PowerShell documentation (`svg-guide.md` under `docs/`).

### Non-Goals
- **No `CodeAudio` (16 kHz MDCT cosine synthesis):** Qwen-SVG did not release an audio model or decoder, and 16 kHz mono audio is far below our existing 48 kHz stereo `short_audio_mixer` / `cooking_audio_mixer` + `VoiceStudio` local TTS pipeline.
- **No Paid Cloud APIs:** Zero ElevenLabs, cloud image, or cloud video calls (`budget_default_usd: 0.0` and `FORBIDDEN_PAID_CLOUD_TOOLS` contract tests remain untouched).
- **No React 19 Migration in `remotion-composer/`:** `remotion-composer/` stays on React 18; `cartoon3d-composer/` remains isolated on React 19.
- **No Change to Default Existing Modes:** `cooking-asmr` defaults to `overlay_style="card"` (`CookingShort916`), and `storytelling-shorts` keeps `cartoon-3d` as its default `visual_mode` unless the user or reference video selects `svg-2d` or `hybrid-2d`.

### Anti-Goals (Failure Conditions Even If Code Runs)
- Copying unlicensed SVG code/assets from Qwen-SVG demos, or drawing copyrighted cartoon/anime/game/brand characters, logos, or real-person facial likenesses (real people in true-story/history videos MUST use `Silhouette` + `"minh hoạ"` label; all characters must have original names, silhouettes, and palettes).
- Inventing, estimating, or rounding factual figures/dates in science or history scripts without a verified source table entry.
- Any clock-driven or non-deterministic runtime call (`@keyframes`, CSS `transition`, SMIL `<animate>` / `<animateTransform>`, `setTimeout`, `requestAnimationFrame`, `Date.now()`, `Math.random()`) inside Remotion scenes.
- Editing `remotion-composer/src/Root.tsx` per project or leaving leftover staging files in `git status` after rendering.
- Allowing `image_to_svg` to emit bloated multi-megabyte vector dumps (`> 400 KB` or `> 1,500` paths) that bog down Chromium frame rendering.
- Rendering final MP4 without first passing `still_sheet` (`svg_contact_sheet.png` with `guides=True`) and confirming text/faces/key action stay out of the Shorts UI unsafe bands (`x < 60`, `x > 920`, `y < 220`, `y > 1500`).

---

## 3. Constraints

- **OS & Shell:** Windows + PowerShell 5.1, Python 3.12 (`.venv`), Node.js `>= 22` (`v24.22.1`), `ffmpeg` & `ffprobe` on PATH.
- **Hardware Budget (6 GB VRAM Ceiling):** `voicestudio_tts` runs first in `scene_plan` with `flush_after=True` to release VRAM; `image_to_svg` (`vtracer`) and `svg_short_renderer` (Remotion 2D SVG in Chromium headless) run entirely on CPU/2D rasterization with ~0 GPU VRAM pressure.
- **Remotion Bundler Resolution Rule (Windows):** Per `tools/video/video_compose.py` (`_stage_atelier_project`), Remotion's Webpack bundler walks up from an entry file's **real physical directory** to locate `remotion-composer/node_modules` (Windows directory junctions/symlinks dereference outside `remotion-composer/` and break module resolution). Therefore, `svg_short_renderer` copies `.tsx`/`.ts` episode files into gitignored `remotion-composer/projects/_svg_stage_<token>/` and cleans up in `finally:`.
- **Cross-Platform CLI Flags & UTF-8:** Always pass `--props=<abs_path>` in equals form, isolate `REMOTION_TMP` / `TMP` / `TEMP` under `work_dir/_remotion_tmp`, enforce `encoding="utf-8"` on all file I/O, and normalize asset paths to POSIX forward slashes (`/`).
- **Contract Test Preservation:** All existing assertions in `tests/contracts/*`, `tests/test_storytelling_pipeline_schema.py`, `tests/test_cooking_pipeline_schema.py`, `tests/test_story_short_renderer.py`, and `tests/test_e2e_cooking_smoke.py` must continue to pass.

---

## 4. Approaches Considered

| Approach | Summary | Tradeoffs | Verdict |
|---|---|---|---|
| **A. Rigid JSON Spec Engine (`SvgShort916` JSON-only)** | Single fixed Remotion component reading a closed JSON schema of pre-built widgets (`Planet`, `CountUp`, `Character`, traced `.svg` file paths). | Zero TypeScript compile risk, but cannot express novel scene diagrams (tactical boards, exploded views, bespoke vector props/motions seen in arbitrary reference videos), defeating the core advantage of code-driven SVG. | Rejected (too rigid for reference-video diversity) |
| **B. Fixed Host Shell (`SvgShortHost`) + Staged Flexible TSX Scene Body + `image_to_svg` + 3-Gate QA** | Lock all fragile system plumbing (fonts, `<Sequence>` timing, rebased word timestamps, captions, audio, Level-2 traced SVG backdrops, `SafeZones`) in `SvgShortHost.tsx`; let the agent write only concise `<Layer>` scene modules in `projects/<project>/svg_episode/` using `@svg-kit/*` + traced `.svg` assets, gated by static scan + `tsc --noEmit` + `still_sheet` `svg_contact_sheet.png`. | Handles any reference video, image, or text niche while preventing boilerplate mistakes, keeping `git status` clean, catching prop/type typos in ~2s via `tsc`, and catching layout overlaps via `SafeZones` stills before full render. | **Selected** |
| **C. Standalone HTML/SVG via `HyperFrames` (GSAP)** | Generate a single HTML/SVG + GSAP timeline file per project and render with `npx hyperframes`. | Close to raw single-file SVG, but throws away PR #3's entire tested Remotion React 18 kit (`rig.tsx` IK/walk/lip-sync, `science.tsx`, `story.tsx`, `CookingShort916Svg`) and duplicates font/caption stacks. | Rejected (discards PR #3 kit & splits stack) |

---

## 5. System Architecture & Component Specifications

### 5.0 Three Supported Input Modes (`Text → SVG` is Primary Default)

`svg-2d` is **Text-to-SVG first** — zero input image is required. All three entry paths converge into the same `SvgShortHost` + 48 kHz local audio pipeline:

| Input From User | How SVG Visuals Are Generated ($0 Cloud Cost) | When `image_to_svg` Runs |
|---|---|---|
| **1. Pure Text → SVG + Audio (Default)** | User gives only a topic, prompt, or script (e.g. *"Nếu Trái Đất ngừng quay?"*, *"Kể chuyện ngụ ngôn Cáo & Rùa"*, *"Phân tích sa bàn bóng đá"*, *"Tách lớp chip mới"*). Agent generates `VoiceStudio` TTS + `faster-whisper` word timestamps, then **writes 100% pure vector scenes from text** in `scenes.tsx`: combining `@svg-kit/{science,story,rig,effects}` with bespoke `CodeImage` SVG elements (`<g id="g-..." data-role="object\|part">`, `<path>`, `<linearGradient id="r-...">`, `<clipPath>`, `<use>`) animated per-part from `t` / `interpolate` / `spring`. | **Not required (`traced/` empty).** *(Optional boost: if a text prompt asks for a complex painterly backdrop, agent may optionally generate a base flat illustration locally via `muse2api_image` and trace it with `image_to_svg`.)* |
| **2. Image (+ Text) → SVG + Audio** | User supplies 1+ images (diagram, sketch, photo, prop) + topic/script. Agent traces detailed backgrounds/props into layered `.svg` via `image_to_svg` (**Level 2**) AND redraws articulated characters, arrows, callouts, and moving parts as semantic `<g>` TSX layers on top (**Level 1**). | Runs on supplied image(s) → `svg_episode/traced/*.svg`. |
| **3. Reference Video → Blueprint → SVG + Audio** | User supplies a reference video URL or `.mp4`. `blueprint_enricher` extracts pacing, cut timestamps, and `keyframes/`. Vision analysis classifies `visual_style_hint = "svg-2d"` (or `"cooking-svg-overlay"`), generates 10 original Vietnamese concepts (`ideas.json` + `hook_scorer`), and authors a new `svg-2d` episode matching the reference's rhythm, layout grammar, and color palette with 100% original characters/content. | Optional (only if tracing a non-copyrighted environment/prop keyframe helps). |

---

### 5.1 Fixed Host Shell + Flexible Scene Body (`SvgShortHost` & `@svg-kit/*`)

#### A. What Is Locked in `remotion-composer/src/` (The Fixed Shell — Never Edited Per Video)

1. **`remotion-composer/src/svg/host.tsx`** exports the narrow contract that episode files import via `@svg-kit/host`:
   ```ts
   export interface SvgWordSpan {
     word: string;
     startSec: number; // relative to current scene start (0.0 .. dur)
     endSec: number;
   }

   export interface SvgSceneProps {
     /** Seconds elapsed within THIS scene (0 .. dur), derived from useCurrentFrame() / fps. */
     t: number;
     /** Total duration of THIS scene in seconds. */
     dur: number;
     /** Current frame within THIS scene (0 .. durationInFrames - 1). */
     frame: number;
     /** Video FPS (30). */
     fps: number;
     /** Seconds elapsed from start of the full video. */
     globalSec: number;
     /** Words spoken inside this scene, rebased to scene-local seconds. */
     words: SvgWordSpan[];
     /** Pre-converted [startSec, endSec][] tuples ready for mouthFromWords(t, 0, wordTuples). */
     wordTuples: [number, number][];
   }

   export type SvgSceneMap = Record<string, React.FC<SvgSceneProps>>;
   ```
   `host.tsx` also exports `SvgStageContext` (supplying the current `_staging/<token>/traced/` prefix from `SvgShortHost`) and `<TracedSvg file="prop.svg" x={...} y={...} width={...} height={...} opacity={...} transform={...} />`. *[Builder Call: Because `<Layer>` in `src/svg/core.tsx` renders an `<svg>` root, `<TracedSvg />` emits an SVG `<image href={staticFile(...)} />` element with `delayRender()` / `continueRender()` preloading (not Remotion's HTML `<Img>`), whereas `backdropSvgFile` mounted directly inside `SvgShortHost`'s outer `<AbsoluteFill>` uses `<Img>`.]*

2. **`remotion-composer/src/SvgShortHost.tsx`** owns all composition plumbing:
   - Calls `loadBeVietnamPro()` at module load (`delayRender` / `continueRender` inside `localFonts.ts`).
   - Iterates `timeline: SvgTimelineScene[]` (`{ id, startFrame, durationInFrames, backdropSvgFile?, backdropZoom?: [from, to], backdropPan?: [dx, dy], backdropOpacity?: number }`).
   - For each timeline item:
     - Mounts `<Sequence from={item.startFrame} durationInFrames={item.durationInFrames}>`.
     - Renders optional `backdropSvgFile` (Level-2 `image_to_svg` vector backdrop) with deterministic `interpolate()` pan/zoom behind the scene.
     - Slices full-video `words` overlapping `[sceneStartMs, sceneEndMs]`, rebases them into `SvgWordSpan[]` and `wordTuples: [number, number][]`, and invokes `const SceneComp = scenes[item.id]` with `SvgSceneProps`.
     - If `scenes[item.id]` is missing, throws an immediate descriptive error (also caught pre-render in Python Gate 1).
   - Mounts `<Audio src={staticFile(audioFile)} />` when `audioFile` is supplied.
   - Mounts `<CaptionOverlay words={words} wordsPerPage={4} bottomOffset={420} fontSize={52} fontFamily={FONT} ... />` when `captionsEnabled` is `true` and `words.length > 0` (`bottomOffset={420}` aligns strictly with `SAFE.bottom = 420` so captions never enter the Shorts bottom UI chrome).
   - Mounts `<SafeZones show={Boolean(guides)} />` as the topmost layer.

3. **Alias Configuration (`@svg-kit/*`):**
   - `remotion-composer/tsconfig.json`: adds `"baseUrl": "."` and `"paths": { "@svg-kit/*": ["src/svg/*"] }`, keeping `"include": ["src"]` so scratch folders never affect workspace checks.
   - `remotion-composer/remotion.config.ts`: adds `Config.overrideWebpackConfig((config) => ({ ...config, resolve: { ...config.resolve, alias: { ...(config.resolve?.alias ?? {}), "@svg-kit": path.resolve(__dirname, "src/svg") } } }))`.
   - Result: any file in `projects/<project>/svg_episode/` (whether `scenes.tsx` or `scenes/s01.tsx`) always imports `@svg-kit/core`, `@svg-kit/science`, `@svg-kit/story`, `@svg-kit/rig`, `@svg-kit/effects`, `@svg-kit/cooking`, `@svg-kit/host` with zero relative-path counting.

#### B. What the Agent Writes Per Video (The Flexible Scene Body)

Under `projects/<project>/svg_episode/`:
```text
projects/<project>/svg_episode/
├── timeline.json          # [{ "id": "s01", "start_sec": 0.0, "duration_sec": 4.2, "backdrop_svg": "traced/bg_01.svg", "backdrop_zoom": [1.0, 1.06] }, ...]
├── scenes.tsx             # Exports `export const SCENES: SvgSceneMap = { s01, s02, ... }`
├── scenes/                # Optional per-scene files (`s01.tsx` .. `s14.tsx`) for 10-16 scene stories so no file exceeds ~80 lines
└── traced/                # Optional Level-2 `.svg` files produced by `image_to_svg`
```

Each scene component is pure 20–50 line visual JSX (`<Layer>...</Layer>`) using `t`, `dur`, `wordTuples`, kit components, `<TracedSvg />`, and custom `<g>` / `<path>` vectors — zero `<Sequence>`, zero `<Audio>`, zero `<CaptionOverlay>`, zero font/metadata boilerplate.

---

### 5.2 3-Gate Automated QA & Renderer (`tools/video/svg_short_renderer.py`)

`SvgShortRenderer` (`name = "svg_short_renderer"`, `capability = "video_post"`, `provider = "remotion"`, `runtime = ToolRuntime.LOCAL`, `agent_skills = ["svg-video-studio", "remotion"]`) exposes two modes (`"still_sheet"` and `"render"`):

#### Staging Lifecycle (Clean Git Tree Guaranteed)
1. Copies `projects/<project>/svg_episode/*.tsx` (and `scenes/*.tsx`) into `remotion-composer/projects/_svg_stage_<token>/episode/`.
2. Auto-generates `remotion-composer/projects/_svg_stage_<token>/entry.tsx` (15 lines: calls `registerRoot`, binds `SCENES` from `./episode/scenes` into `SvgShortHost` composition `id="SvgShortHost"`, `1080x1920 @ 30fps`) and `tsconfig.episode.json` (`extends: "../../tsconfig.json"`, `include: ["./**/*.ts", "./**/*.tsx", "../../src/svg/**/*", "../../src/SvgShortHost.tsx", "../../src/fonts/fonts.d.ts"]`).
3. Copies `traced/*.svg` and optional `audio_path` + generated `props.json` into `remotion-composer/public/_staging/<token>/`.
4. Sets `REMOTION_TMP`, `TMP`, `TEMP` to `work_dir/_remotion_tmp`.
5. Always removes `remotion-composer/projects/_svg_stage_<token>/`, `remotion-composer/public/_staging/<token>/`, and `work_dir/_remotion_tmp` inside `finally:`.

#### Gate 1 — Static Determinism & Contract Scan (`validate_episode_static`, `< 50 ms`)
Runs automatically on every `"still_sheet"` and `"render"` call before launching Node/TypeScript:
- Verifies `scenes.tsx` exists and every `timeline[i].id` appears as an exported scene key (and every referenced `backdrop_svg` / `traced/*.svg` exists on disk).
- Scans all `.tsx`/`.ts` files for banned non-deterministic or clock-driven patterns:
  - CSS/SMIL clocks: `@keyframes`, `animation:`, `transition:`, `<animate`, `<animateTransform`, `<animateMotion`.
  - JS timers/non-determinism: `setTimeout`, `setInterval`, `requestAnimationFrame`, `Date.now`, `performance.now`, `Math.random(`.
  - External network fetches/assets: `http://`, `https://`, `fetch(`, `XMLHttpRequest` *(explicitly allowlisting standard SVG XML namespace declarations `http://www.w3.org/2000/svg` and `http://www.w3.org/1999/xlink`)*.
- Scans all `traced/*.svg` files to reject `<script>`, `<foreignObject>`, external `http(s)://` hrefs, or files exceeding `max_svg_bytes` (`400 KB`).

#### Gate 2 — TypeScript Compile Gate (`check_episode_typescript`, `~1–2 s`)
Runs `npx tsc --noEmit -p remotion-composer/projects/_svg_stage_<token>/tsconfig.episode.json`:
- Catches any mistyped prop on `<Character>`, `<Planet>`, `<CountUp>`, missing imports, or JSX syntax errors **before** opening headless Chromium.
- On failure, rewrites staged paths back to `projects/<project>/svg_episode/...` in the compiler message and returns `ToolResult(success=False, error=...)` so the agent fixes the exact line immediately.

#### Gate 3 — Visual Safe-Zone Contact Sheet (`mode="still_sheet"`)
Mandatory in `storytelling-shorts` `assets` stage before `edit`/`compose`:
- Passes `guides: true` in `props.json` so `<SafeZones show={true} />` draws translucent red/amber Shorts UI danger bands (`top: 220`, `bottom: 420`, `right: 160`, `left: 60`).
- Renders 1 representative mid-frame per scene (plus any explicit `extra_sample_seconds` for contact/action moments) via `npx remotion still <entry.tsx> SvgShortHost <frame_png> --frame=<f> --props=<props.json>` (with optional `--browser-executable` passthrough if `REMOTION_BROWSER_EXECUTABLE` is set in env).
- Runs pixel sanity checks via `Pillow` on every rendered still: verifies `1080x1920` dimensions, mean luma `>= 5.0` (not black), and non-zero contrast (not blank).
- Stitches all scene stills into a 3-or-4-column labeled grid (`s01 (1.5s)`, `s02 (5.1s)`, ...) at `output_path` (e.g. `projects/<project>/renders/svg_contact_sheet.png`) while saving individual stills in `stills_dir`.

#### Full Video Render (`mode="render"`)
- Runs Gates 1 & 2, sets `guides: false`, and renders `npx remotion render <entry.tsx> SvgShortHost <output.mp4> --props=<props.json> --codec=h264 --pixel-format=yuv420p --crf=20` (adding `--audio-codec=aac` when `audio_path` is provided).

#### `svg_short_renderer` Input Schema Summary
```json
{
  "mode": "still_sheet | render",
  "episode_dir": "projects/<project>/svg_episode",
  "timeline": [
    {
      "id": "s01",
      "start_sec": 0.0,
      "duration_sec": 4.2,
      "backdrop_svg": "traced/bg_01.svg",
      "backdrop_zoom": [1.0, 1.06],
      "backdrop_pan": [0, 0],
      "backdrop_opacity": 1.0
    }
  ],
  "output_path": "projects/<project>/renders/svg_contact_sheet.png (or svg_video.mp4)",
  "words": [],
  "audio_path": null,
  "captions_enabled": true,
  "fps": 30,
  "extra_sample_seconds": [],
  "stills_dir": null,
  "work_dir": null
}
```
*(If `timeline` is omitted, `svg_short_renderer` loads `episode_dir/timeline.json`.)*

---

### 5.3 Level-2 Image Vectorizer (`tools/graphics/image_to_svg.py`)

`ImageToSvg` (`name = "image_to_svg"`, `capability = "graphics"`, `provider = "local"`, `runtime = ToolRuntime.LOCAL`, `agent_skills = ["svg-video-studio"]`) converts raster inputs (user photos, diagrams, `blueprints/<slug>/keyframes/*.jpg`, or `muse2api_image` stills) into clean, lightweight layered SVGs for Level-2 backdrops and props.

- **Dependency:** `vtracer>=0.6.11` (prebuilt Rust wheel for Python 3.12 Windows x64, ~1.5 MB, zero external system binary) + existing `Pillow`.
- **Pipeline:**
  1. **Preprocess (`Pillow`):** Load image, flatten/preserve alpha per preset, downscale longest side to `max_dimension` (default `960`, range `256..1920`) with `LANCZOS` to prevent micro-speckle explosion.
  2. **Trace (`vtracer`):**
     - `preset="flat_illustration"` *(default)*: `colormode="color"`, `hierarchical="stacked"`, `mode="spline"`, `filter_speckle=8`, `color_precision=6`, `layer_difference=24`, `corner_threshold=60`, `length_threshold=4.0`, `splice_threshold=45`.
     - `preset="detailed_backdrop"`: `colormode="color"`, `hierarchical="stacked"`, `mode="spline"`, `filter_speckle=6`, `color_precision=7`, `layer_difference=16`.
     - `preset="silhouette"`: `colormode="binary"`, `mode="spline"`, `filter_speckle=10` (ideal for historical woodcut/true-story silhouette props).
  3. **Sanitize & Budget Guardrail:**
     - Ensures root `<svg>` carries explicit `viewBox="0 0 <w> <h>"` and `xmlns="http://www.w3.org/2000/svg"`, strips any `<script>` / external refs.
     - Counts `<path` elements and UTF-8 byte size. If `svg_bytes > max_svg_bytes` (default `400_000`) or `path_count > max_paths` (default `1_500`), automatically retries once with coarser parameters (`max_dimension * 0.75`, `filter_speckle * 2`, `layer_difference + 12`, `color_precision = max(4, color_precision - 1)`). If still above budget, fails fast with actionable message rather than poisoning Remotion render speed.

#### `image_to_svg` Input Schema Summary
```json
{
  "image_path": "projects/<project>/assets/ref_01.png",
  "output_path": "projects/<project>/svg_episode/traced/bg_01.svg",
  "preset": "flat_illustration | detailed_backdrop | silhouette",
  "max_dimension": 960,
  "max_svg_bytes": 400000,
  "max_paths": 1500
}
```

---

### 5.4 PR #3 Selective Port, Font Loading, & Skill Normalization

1. **Ported from `origin/svg-uplift`:**
   - `remotion-composer/src/fonts/BeVietnamPro-{500,700,800}-{latin,vi}.woff2` + `BeVietnamPro-OFL.txt`
   - `remotion-composer/src/lib/localFonts.ts` (`loadBeVietnamPro()` addition)
   - `remotion-composer/src/svg/{assets.d.ts,core.tsx,fonts.ts,theme.ts,captions.tsx,cooking.tsx,science.tsx,story.tsx,rig.tsx,effects.tsx}` and `remotion-composer/src/svg/demos/*`
   - `remotion-composer/src/CookingShort916Svg.tsx` + registrations in `remotion-composer/src/Root.tsx` (preserving `StoryShort916` and all existing compositions on `HEAD`)
   - `remotion-composer/src/components/ProgressBar.tsx` (1-line CSS transition removal)
   - `tools/video/remotion_overlay.py` v0.2.0 (`overlay_style: "card" | "svg"`, `dish_title`, `steam`) + unit tests in `tests/test_remotion_overlay.py`
   - *[Proposed Builder Call]* Also invoke `loadBeVietnamPro()` inside `StoryShort916.tsx` (which already names `'Be Vietnam Pro'` first in `VIETNAMESE_FONT_STACK` without loading it), while leaving `CookingShort916.tsx` untouched so existing `"card"` smoke tests remain pixel-identical.
2. **Dropped / Replaced from `origin/svg-uplift`:**
   - **Drop `.claude/skills/svg-video-studio/templates/starter/**`** (~3,900 lines of duplicate `package-lock.json`, duplicate `.woff2` fonts, and duplicate kit code already in `remotion-composer/src/svg/`).
   - **Replace ElevenLabs audio lock-in** (`references/audio-elevenlabs.md`, `voice_check.py`, `timings_from_audio.py`) with OpenMontage's zero-cost local audio-first contract (`voicestudio_tts` + `faster-whisper` + `vi_alignment` + `short_audio_mixer` / `cooking_audio_mixer` at `48kHz` stereo). Retain `make_sfx.py` (pure Python + `numpy` procedural SFX synthesizer for cartoon footsteps/whooshes/impacts when a cue is absent from `assets/sfx/`) and `finalize.py` (two-pass FFmpeg `-14 LUFS` loudness helper) under `.agents/skills/svg-video-studio/scripts/` as optional local zero-cost helpers.
3. **3-Layer Skill Layout:**
   - **Layer 3 (`.agents/skills/` mirrored to `.claude/skills/`):**
     - `.agents/skills/svg-video-studio/` (`SKILL.md`, `references/{characters,layout-text-render,science-shorts,true-stories}.md`, `examples/*`, `scripts/{make_sfx.py,finalize.py}`)
     - `.agents/skills/svg-cooking-animation/` (`SKILL.md`, `examples/*`)
   - **Layer 2 (`skills/`):**
     - `skills/svg-2d/SKILL.md` — OpenMontage Layer 2 entry guide for `svg-2d` mode, covering:
       - **Pure Text → SVG authoring rules** distilled from the Qwen-SVG research doc (`CodeImage` semantic grouping `<g id="g-..." data-role="object|part">`, `<linearGradient id="r-...">`, `<use>` instancing, `<path>` stroke-dashoffset write-on, and genre beat templates: storytelling/fables, history, comedy skit, science/"what if", tactical sports board, infographic/process cycle, AI UI simulation, exploded-view tech),
       - `SvgShortHost` & `@svg-kit/*` contract,
       - Level 1 (pure code SVG) + Level 2 (`image_to_svg`) decision table,
       - 3-Gate `still_sheet` visual QA rubric, Shorts safe-zone, and original-character / sourced-facts hard rules.
     - Registered in `skills/INDEX.md`.
   - **Developer Guide:**
     - `svg-guide.md` under `docs/` — updated for Windows PowerShell 5.1, `SvgShortHost`, `svg_short_renderer`, `image_to_svg`, and `CookingShort916Svg`.

---

### 5.5 Pipeline & Reference-Video Routing Updates

#### 1. `pipeline_defs/storytelling-shorts.yaml` & Stage Directors
- Add `svg-2d` to `production_modes`:
  - `required_tools`: `[voicestudio_tts, svg_short_renderer, short_audio_mixer]`
  - `optional_tools`: `[image_to_svg, muse2api_image, hook_scorer, title_scorer, thumbnail_compositor]`
- Add `svg-2d/SKILL` to `required_skills`.
- Add `image_to_svg` and `svg_short_renderer` to `stages[assets].optional_tools` / `tools_available`; add `svg_short_renderer` to `stages[edit].optional_tools` / `tools_available` and `stages[compose].optional_tools` / `tools_available`.
- Update stage directors (preserving every existing contract token for `cartoon-3d` and `hybrid-2d`):
  - **`idea-director.md`:** Present all 3 `visual_mode` choices (`cartoon-3d` default for 3D diorama/courtroom/painted stories, `svg-2d` recommended for 2D science/"what if"/infographics/true-story silhouettes/2D rigged cartoon skits or vector reference videos, `hybrid-2d` for AI-illustrated stills/clips). Log all 3 in `visual_mode_selection.options_considered`.
  - **`script-director.md`:** When `visual_mode == "svg-2d"`, enforce sourced-fact verification (`sources` table in `script.metadata.sources` for every number, date, or historical/scientific claim; `"GIẢ ĐỊNH"` marker for `"Nếu như"` hypotheses) and Vietnamese TTS number normalization.
  - **`scene-plan-director.md`:** After `voicestudio_tts` (`flush-memory`) + `faster-whisper` + `vi_alignment`, map the 10–16 aligned beats into `svg-2d` scene plans specifying per-scene kit family (`science` | `story` | `rig` | `custom`), whether Level-2 `image_to_svg` tracing is used (from user image, reference keyframe, or optional `muse2api_image`), and `sfx_cues`.
  - **`assets-director.md` (`Mode C: svg-2d`):**
    1. Read `skills/svg-2d/SKILL.md` and `.agents/skills/svg-video-studio/SKILL.md`.
    2. Run `image_to_svg` on any planned Level-2 backdrops/props → `projects/<project>/svg_episode/traced/*.svg`.
    3. Author `projects/<project>/svg_episode/timeline.json` + `scenes.tsx` (splitting into `scenes/s01.tsx`..`sNN.tsx` when `>= 6` scenes so each file stays concise and easy to debug).
    4. Run `svg_short_renderer` with `mode="still_sheet"` (executes Gate 1 static scan + Gate 2 `tsc --noEmit` + Gate 3 `guides=True` stills → `projects/<project>/renders/svg_contact_sheet.png`).
    5. Visually inspect `svg_contact_sheet.png` (no text/face in red/amber bands, no overlap with `y >= 1335..1500` caption area, Vietnamese diacritics intact, character joints attached). Fix and re-run `still_sheet` if any issue is visible, then checkpoint `awaiting_human`.
  - **`edit-director.md` (`Mode C: svg-2d`):** Run `svg_short_renderer` with `mode="render"` (`guides=False`) to produce video-only `projects/<project>/renders/svg_video.mp4` (`1080x1920 @ 30fps`, `yuv420p`) matching total TTS duration.
  - **`compose-director.md` (`Mode C: svg-2d`):** Mix `voice.wav` + BGM + SFX at `48kHz` stereo via `short_audio_mixer` → `projects/<project>/audio/final_mix.m4a`, and FFmpeg-mux `svg_video.mp4` + `final_mix.m4a` (`-c:v copy -c:a copy -movflags +faststart`) → `output/<project>/final.mp4` (or render single-pass via `svg_short_renderer` with `audio_path="projects/<project>/audio/final_mix.m4a"` when word-caption burn inside `SvgShortHost` requires single-pass mux). *[Proposed Builder Call: render `SvgShortHost` with `words` burned visually in `edit` (`svg_video.mp4`), then `-c:v copy` mux `final_mix.m4a` in `compose` — identical to `StoryShort3D` in `cartoon-3d`, avoiding double video encoding while keeping frame-exact captions!]*
  - **`review-director.md`:** Verify `1080x1920 @ 30fps`, `48kHz` stereo, Vietnamese diacritics, Shorts safe-zone compliance, and `metadata.json`.

#### 2. `cooking-asmr` Overlay Style Wiring
- **`idea-director.md`:** Alongside `text_overlay_mode` (`vi` | `en` | `none`), allow optional `overlay_style` (`"card"` default | `"svg"` animated write-on dish title, drawn step badge, staggered ingredient ticks, optional pan steam) recorded in `brief.metadata.overlay_style`.
- **`scene-plan-director.md` & `compose-director.md`:** Pass `overlay_style`, `dish_title`, and optional `steam` (verified on a single still frame when `steam` is enabled) to `remotion_overlay`.

#### 3. `skills/meta/video-reference-analyst.md` (Reference Video & Image Routing)
- In **Phase 2 Continuation Workflow → Step 2 (Vision Enrichment)**, inspect `blueprints/<ref-slug>/keyframes/` and record `metadata.visual_style_hint`:
  - `"svg-2d"`: Reference uses 2D flat-vector art, animated infographics/charts/maps, kinetic diagrams, silhouettes, or 2D cutout/rigged cartoon characters.
  - `"cartoon-3d"`: Reference uses 3D stylized diorama, stickman-3D, cel-3D, or PBR stages.
  - `"hybrid-2d"`: Reference uses detailed AI-illustrated anime/painterly stills or cinematic 2D video clips.
  - `"cooking-svg-overlay"`: Cooking ASMR reference uses animated hand-drawn/write-on titles, badges, or vector stickers over real food footage.
- Carry `metadata.visual_style_hint` into Step 5 routing so entering `storytelling-shorts` or `cooking-asmr` pre-populates the recommended `visual_mode` / `overlay_style` (with 100% original characters and Vietnamese scripts — zero visual cloning of copyrighted casts).

---

## 6. What Is Left to the Builder & Verification Criteria

### Left to the Builder
- Exact grid layout styling of `svg_contact_sheet.png` (e.g., 3 or 4 columns, header label bar height/font) in `svg_short_renderer.py`.
- Exact regex vs lightweight tokenization details in `validate_episode_static` (provided all banned clock/timer/network tokens and missing `SCENES` IDs are caught with clear line numbers and zero false positives on comment text).
- Exact tuning of `image_to_svg` coarse-retry thresholds as long as output SVGs reliably stay `<= 400 KB` and `<= 1,500` paths.

### Required Verification Before Completion
1. `npx tsc --noEmit` inside `remotion-composer/` passes cleanly with `@svg-kit/*`, `SvgShortHost`, `CookingShort916Svg`, and the 3 reference demos.
2. Unit + contract tests pass on Windows (`.venv\Scripts\python.exe -m pytest`):
   - `tests/test_image_to_svg.py` (real `vtracer` trace on synthetic/fixture PNG across all 3 presets + budget-retry test)
   - `tests/test_svg_short_renderer.py` (Gate 1 static rejection of `@keyframes`/`Math.random()`, Gate 2 `tsc` error reporting on bad prop, Gate 3 Windows `still_sheet` producing real `svg_contact_sheet.png` combining Level-2 traced SVG backdrop + Level-1 `rig`/`science` scene + Vietnamese diacritics)
   - `tests/test_remotion_overlay.py`, `tests/test_cooking_pipeline_schema.py`, `tests/test_storytelling_pipeline_schema.py`, `tests/contracts/`
3. Windows smoke render verification: real 3–5 second `1080x1920 @ 30fps` MP4 render of `SvgShortHost` (with Vietnamese `Be Vietnam Pro` captions + Level 1 + Level 2 SVG layers) verified by `ffprobe` and frame inspection.
