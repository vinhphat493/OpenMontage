# Cartoon 3D Engine v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade `cartoon3d-composer/`, `skills/cartoon-3d/`, and `tools/video/cartoon3d_renderer.py` into a reusable, multi-shot, real-scale 3D Cartoon Storytelling Engine (with volumetric articulated 3D stickmen, comic ink outlines, modular 3D worlds + custom set slot, and Remotion event VFX) and re-render `output/nguoi-gac-ghi-300-hanh-khach/final.mp4` using its existing 56.9s audio.

**Architecture:** A single `<ThreeCanvas>` Remotion composition (`StoryShort3D`) driven by a multi-shot `C3DStorySpec` JSON contract renders real-scale (`1 unit = 1 meter`) modular Three.js worlds, volumetric articulated `Stickman3D` actors/crowds with lightweight geometry ink outlines (`painted` mode), and a gliding/shaking `CameraRig`, layered under a screen-space `RemotionVfxLayer` (rain, flashes, speed lines, atmospheric shot dissolves, Vietnamese kinetic callouts) and unbroken `CaptionOverlay`. Legacy compositions (`DioramaShort`, `PaintedShort`, `CourtPBRShort`) and `cartoon3d_renderer.py` legacy modes remain 100% backwards-compatible.

**Tech Stack:** React 19, Three.js `0.174`, `@react-three/fiber` v9, Remotion 4 (`@remotion/three`, `@remotion/renderer`), Zod `3.24`, TypeScript `5.7`, Node.js `v24.22.1` (`node --test` native TS), Python 3.12 (`.venv\Scripts\python.exe -m pytest`), FFmpeg/ffprobe.

**Spec:** [`docs/superpowers/specs/2026-12-20-cartoon3d-engine-v2-design.md`](../specs/2026-12-20-cartoon3d-engine-v2-design.md)

## Global Constraints

- Platform: Windows + PowerShell 5.1, Node.js `>= 22`, FFmpeg/ffprobe on PATH, GTX 1660 SUPER (`6,144 MiB` VRAM ceiling; single `<ThreeCanvas>` only — never mount dual WebGL contexts).
- Isolated workspace: `cartoon3d-composer/` stays React 19 + Three.js `0.174` + R3F v9 + Remotion 4; NEVER touch `remotion-composer/` (React 18).
- Determinism: 100% deterministic from `useCurrentFrame()` and explicit seeds — zero `Math.random()` anywhere in `cartoon3d-composer/src/`.
- Output contract: `1080x1920 @ 30fps`, `yuv420p`, H.264 High@4.1, muxed with `48kHz` stereo AAC; Shorts safe-zone `x in [0.04, 0.84]`, `y in [0.08, 0.75]`, captions at `bottomOffset = 340`.
- GPU / Mốc 0 No-Go policy: `mode="render_story"` MUST run a 1-frame `--gl angle` preflight probe and fail fast on black/broken GPU output — NEVER fall back to `--gl swangle` for full-length production video renders. Keep `angle -> swangle` fallback only for stills (`still_preview`, `story_still_sheet`) and legacy short `render_scene`.
- Temp isolation: `REMOTION_TMP`, `TMP`, `TEMP` set to `work_dir/_remotion_tmp` and cleaned up in `finally`.
- Audio preservation: `projects/nguoi-gac-ghi-300-hanh-khach/assets/audio/{voice.wav, word_timestamps.json, final_mix.m4a}` are read-only inputs.
- Licensing: Preserve verbatim MIT (`fahniazz/claude-shorts-skills`, `mromidev/claude-animated-shorts`) and Apache-2.0 (`Vincentwei1021/video-shotcraft`) notices in `skills/cartoon-3d/references/ATTRIBUTIONS.md`; NEVER vendor private reference frames (`mromidev/references/frames/`).

## Review Focus

1. **Unordered, overlapping, or gapped `shots[]` timestamps** (e.g. `sh02.start_sec < sh01.end_sec` or a gap > 0.05s) — `validate_story_spec_static` must reject with offending shot IDs (Task 7), and `resolveActiveShot()` must clamp cleanly without returning `undefined` or a blank frame (Task 6).
2. **Dangling `castId` or unregistered `customSetId`** — `validate_story_spec_static` catches missing `castId` before launching Chromium (Task 7), and `resolveWorldComponent()` throws an explicit error for unknown `customSetId` instead of rendering an empty void (Task 5).
3. **Silent pauses or punctuation-only Vietnamese tokens in `captions.words`** (`"..."`, `"11:00"`) — `evaluateStickmanPose` returns `mouthOpen === 0` while keeping continuous idle breathing/blinking (Task 3), and `words_to_rig_tuples` produces valid finite lengths >= 1 frame (Task 7).
4. **Shot/transition boundary frames (`frame === shotStartFrame`, single-frame shots, `frame === durationInFrames - 1`)** — `computeCameraState` and `computeTransitionOverlay` clamp `t in [0, 1]` with zero `NaN`/divide-by-zero and never leave an opaque flash/black screen stuck at shot end (Tasks 4 & 6).
5. **GPU preflight failure on `render_story`** — when `--gl angle` renders a black preflight frame, `render_story` fails fast with a clear GPU blocker error, makes zero `--gl swangle` calls, and still deletes `work_dir/_remotion_tmp` in `finally` (Task 7).

---

## File Structure

### Knowledge & Pipeline Skills (Task 1)
- Create: `skills/cartoon-3d/bible/{characters,camera,environment,style}.md` — distilled rules from `fahniazz` + metric scale + Stickman3D rules
- Create: `skills/cartoon-3d/presets/{acting_presets,camera_recipes,vfx_recipes}.json`, `skills/cartoon-3d/presets/REVIEW_RUBRIC.md`
- Create: `skills/cartoon-3d/references/{STYLE_BIBLE,ATTRIBUTIONS}.md`
- Modify: `skills/cartoon-3d/SKILL.md`, `skills/INDEX.md`, `skills/pipelines/storytelling-shorts/{scene-plan,assets,edit,compose}-director.md`
- Test: `tests/test_cartoon3d_skills.py`

### Cartoon 3D Engine (`cartoon3d-composer/src/`) (Tasks 2–6)
- Modify: `cartoon3d-composer/src/lib/schema.ts` — append `C3DStorySpecSchema`, `StickmanCastSchema`, `StoryShotSchema`, `VfxEventSchema` (keep `C3DSceneSpecSchema` untouched)
- Create: `cartoon3d-composer/src/engine/scale.ts` — `METRIC_SCALE` constants (`1u = 1m`) + `SolidsRegistry` + `groundAt()`
- Create: `cartoon3d-composer/src/engine/springRig.ts` — deterministic articulated pose solver (12+ actions, continuous idle/blink, lip-sync)
- Create: `cartoon3d-composer/src/engine/faceCanvas.ts` — cached 512×512 comic face `CanvasTexture` generator (12+ Face v3.3 expressions, eyes, blink, mustache, sweat drops, lip-sync)
- Create: `cartoon3d-composer/src/engine/Stickman3D.tsx` — volumetric 3D stickman mesh + inverted-hull ink outlines + handheld props
- Create: `cartoon3d-composer/src/engine/cameraMath.ts` — pure deterministic `computeCameraState()` (gliding ease, `cameraZoom`, roll, kick-shake, safe-zone)
- Create: `cartoon3d-composer/src/engine/CameraRig.tsx` — R3F camera controller consuming `computeCameraState()`
- Create: `cartoon3d-composer/src/engine/LightingRig.tsx` — 6 named lighting/sky/fog presets
- Create: `cartoon3d-composer/src/engine/worldMath.ts` — pure `getWorldGroundY()`, `computeTrainWheelAngle()`, and generic `createWorldRegistry()`
- Create: `cartoon3d-composer/src/engine/worlds/RailwayParts.tsx` — real-scale 3D parts with `EdgesGeometry` ink outlines (TrackBed, Locomotive, Carriage, SignalTower, SwitchLeverBox, PineTree, StationCanopy, LandslideMound, Sparks3D)
- Create: `cartoon3d-composer/src/engine/worlds/RailwayWorld.tsx` — composes `railway_station`, `railway_track`, `railway_switch`, `railway_landslide`
- Create: `cartoon3d-composer/src/engine/worlds/TrainCabinWorld.tsx` — `train_cabin` interior with seated animated `Stickman3D` passenger crowd
- Create: `cartoon3d-composer/src/engine/worlds/StandardWorlds.tsx` — real-scale baseline `diorama_stage` & `courtroom` sets
- Create: `cartoon3d-composer/src/engine/worlds/index.ts` — world router wiring built-in `.tsx` worlds + `registerCustomSet()` hybrid extension slot
- Create: `cartoon3d-composer/src/engine/vfxMath.ts` — pure `resolveActiveShot()`, `computeTransitionOverlay()`, `computeLightningBoost()`
- Create: `cartoon3d-composer/src/engine/RemotionVfxLayer.tsx` — rain streaks, flashes, speed lines, safe-zone Vietnamese stat/countdown callouts, atmospheric shot transitions
- Create: `cartoon3d-composer/src/compositions/StoryShort3D.tsx` — unified single-`<ThreeCanvas>` multi-shot composition
- Modify: `cartoon3d-composer/src/Root.tsx` — register `StoryShort3D` alongside legacy compositions
- Tests: `cartoon3d-composer/src/engine/__tests__/{schema_scale,rig_face,camera_rig,worlds_registry,vfx_timeline}.test.ts`

### Python Renderer & Showcase Render (Tasks 7–9)
- Modify: `tools/video/cartoon3d_renderer.py` — add `validate_story_spec_static()`, `mode="story_still_sheet"`, `mode="render_story"` (with 1-frame ANGLE preflight fail-fast, 3-point pixel QA, optional FFmpeg audio mux)
- Modify: `tests/test_cartoon3d_renderer.py` — add story-mode unit tests alongside existing tests
- Create: `projects/nguoi-gac-ghi-300-hanh-khach/story_spec.json` — 12-shot spec aligned to existing `word_timestamps.json`
- Produce: `output/nguoi-gac-ghi-300-hanh-khach/final.mp4` (verified with `ffprobe` + visual frame inspection)

---

### Task 1: Ingest Group A Upstream Knowledge into `skills/cartoon-3d/` & Update Pipeline Skills

**Files:**
- Create: `skills/cartoon-3d/bible/characters.md`
- Create: `skills/cartoon-3d/bible/camera.md`
- Create: `skills/cartoon-3d/bible/environment.md`
- Create: `skills/cartoon-3d/bible/style.md`
- Create: `skills/cartoon-3d/presets/acting_presets.json`
- Create: `skills/cartoon-3d/presets/camera_recipes.json`
- Create: `skills/cartoon-3d/presets/vfx_recipes.json`
- Create: `skills/cartoon-3d/presets/REVIEW_RUBRIC.md`
- Create: `skills/cartoon-3d/references/STYLE_BIBLE.md`
- Create: `skills/cartoon-3d/references/ATTRIBUTIONS.md`
- Modify: `skills/cartoon-3d/SKILL.md`
- Modify: `skills/INDEX.md`
- Modify: `skills/pipelines/storytelling-shorts/scene-plan-director.md`
- Modify: `skills/pipelines/storytelling-shorts/assets-director.md`
- Modify: `skills/pipelines/storytelling-shorts/edit-director.md`
- Modify: `skills/pipelines/storytelling-shorts/compose-director.md`
- Test: `tests/test_cartoon3d_skills.py`

**Interfaces:**
- Consumes: Public GitHub repos `fahniazz/claude-shorts-skills` (MIT), `mromidev/claude-animated-shorts` (MIT), `Vincentwei1021/video-shotcraft` (Apache-2.0) fetched into a temporary scratch dir and deleted after extraction.
- Produces: Curated `skills/cartoon-3d/` knowledge pack (bible, JSON presets, quantitative `STYLE_BIBLE.md`, `REVIEW_RUBRIC.md`, `ATTRIBUTIONS.md`) and updated `storytelling-shorts` director skills referencing `StoryShort3D` + `story_spec.json`.

- [ ] **Step 1: Write the failing contract test `tests/test_cartoon3d_skills.py`**

```python
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parent.parent
C3D = ROOT / "skills" / "cartoon-3d"

def test_cartoon3d_knowledge_pack_complete():
    required = [
        "SKILL.md",
        "bible/characters.md",
        "bible/camera.md",
        "bible/environment.md",
        "bible/style.md",
        "presets/acting_presets.json",
        "presets/camera_recipes.json",
        "presets/vfx_recipes.json",
        "presets/REVIEW_RUBRIC.md",
        "references/STYLE_BIBLE.md",
        "references/ATTRIBUTIONS.md",
    ]
    for rel in required:
        p = C3D / rel
        assert p.is_file() and p.stat().st_size > 100, f"Missing or empty: {rel}"

def test_presets_valid_json_and_attributions_present():
    for name in ("acting_presets.json", "camera_recipes.json", "vfx_recipes.json"):
        data = json.loads((C3D / "presets" / name).read_text(encoding="utf-8"))
        assert isinstance(data, dict) and len(data) >= 4
    attr = (C3D / "references" / "ATTRIBUTIONS.md").read_text(encoding="utf-8")
    for token in ("fahniazz/claude-shorts-skills", "mromidev/claude-animated-shorts", "Vincentwei1021/video-shotcraft", "MIT", "Apache-2.0"):
        assert token in attr
    # Ensure zero private reference images were copied into skills/cartoon-3d
    images = [p for p in C3D.rglob("*") if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}]
    assert images == [], f"Unexpected vendored images: {images}"

def test_storytelling_directors_reference_storyshort3d():
    for name in ("scene-plan-director.md", "assets-director.md", "edit-director.md", "compose-director.md"):
        text = (ROOT / "skills" / "pipelines" / "storytelling-shorts" / name).read_text(encoding="utf-8")
        assert "StoryShort3D" in text or "story_spec.json" in text, f"{name} missing StoryShort3D guidance"
```

- [ ] **Step 2: Run test to verify it fails**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_cartoon3d_skills.py -v`
Expected: FAIL with missing `bible/characters.md` etc.

- [ ] **Step 3: Fetch Group A upstream docs to a temporary scratch folder, extract curated knowledge, and delete the temp clone**

Fetch raw Markdown/JSON/LICENSE files from GitHub (`fahniazz/claude-shorts-skills`: `skills/cartoon-3d-short/{bible/*,presets/*,gold/LESSONS.md,LICENSE}`; `mromidev/claude-animated-shorts`: `references/STYLE_BIBLE.md`, `references/reports/*.md`, `LICENSE`; `Vincentwei1021/video-shotcraft`: `references/{aesthetic-rules.md,music-beat-sync.md,sound-design.md,final-review.md}`, `LICENSE`) into a temporary directory under `%TEMP%`, then distill and author:
1. `skills/cartoon-3d/bible/{characters,camera,environment,style}.md` — incorporating Face v3.3 expressions, volumetric `Stickman3D` rules, `1u = 1m` metric scale table, Shorts safe-zone (`x ∈ [0.04, 0.84]`, `y ∈ [0.08, 0.75]`), word-anchored timing (`0–3` frame lead), and `painted` comic ink outline style.
2. `skills/cartoon-3d/presets/{acting_presets,camera_recipes,vfx_recipes}.json` and `REVIEW_RUBRIC.md` (pass threshold `>= 8.5/10`, never-frozen rule, grounding check).
3. `skills/cartoon-3d/references/STYLE_BIBLE.md` (distilled quantitative thresholds from `mromidev`'s 7 reports) and `ATTRIBUTIONS.md` (verbatim MIT & Apache-2.0 notices).
4. Update `skills/cartoon-3d/SKILL.md`, `skills/INDEX.md`, and `skills/pipelines/storytelling-shorts/{scene-plan,assets,edit,compose}-director.md` to document `StoryShort3D`, `story_spec.json`, `story_still_sheet` QA gate, and `render_story` ANGLE preflight policy.
5. Remove the temporary fetched folder cleanly.

- [ ] **Step 4: Run test to verify it passes**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_cartoon3d_skills.py -v`
Expected: PASS (3 passed)

- [ ] **Step 5: Commit**

```powershell
git add skills/cartoon-3d skills/INDEX.md skills/pipelines/storytelling-shorts tests/test_cartoon3d_skills.py
git commit -m "docs(cartoon-3d): integrate Group A bible, presets, attributions, and StoryShort3D director skills"
```

---

### Task 2: Multi-Shot Schema (`C3DStorySpec`) & Metric Scale / Grounding Engine (`scale.ts`)

**Files:**
- Modify: `cartoon3d-composer/src/lib/schema.ts`
- Create: `cartoon3d-composer/src/engine/scale.ts`
- Test: `cartoon3d-composer/src/engine/__tests__/schema_scale.test.ts`

**Interfaces:**
- Consumes: Existing `CaptionsConfigSchema`, `WordCaptionSchema`, `RigTupleSchema`, `SHORTS_SAFE_ZONE` in `cartoon3d-composer/src/lib/schema.ts`.
- Produces:
  - In `src/lib/schema.ts`: `StoryExpressionSchema`, `StoryActionSchema`, `HandPropSchema`, `WorldPresetSchema`, `LightingPresetSchema`, `TransitionTypeSchema`, `StickmanCastSchema`, `ShotActorSchema`, `ShotCrowdSchema`, `ShotCameraSchema`, `StoryShotSchema`, `VfxEventSchema`, `C3DStorySpecSchema` (and TypeScript types `C3DStorySpec`, `StoryShot`, `StickmanCast`, `ShotActor`, `VfxEvent`, `StoryExpression`, `StoryAction`, `WorldPreset`, `LightingPreset`, `TransitionType`).
  - In `src/engine/scale.ts`: `METRIC_SCALE` (exact constants: `CHARACTER_HEIGHT = 1.70`, `BABY_HEIGHT = 0.45`, `LEVER_HEIGHT = 1.35`, `PLATFORM_HEIGHT = 1.05`, `TRAIN_HEIGHT = 3.85`, `TRAIN_WIDTH = 2.90`, `TRAIN_CAR_LENGTH = 11.0`, `CANOPY_HEIGHT = 4.60`, `SIGNAL_HEIGHT = 5.20`, `TREE_HEIGHT_MIN = 5.5`, `TREE_HEIGHT_MAX = 8.5`, `LANDSLIDE_HEIGHT = 3.5`), `SurfacePlate`, `SolidsRegistry`, `createSolidsRegistry()`, `groundAt(plates, x, z, fallbackY)`.

- [ ] **Step 1: Write the failing test `cartoon3d-composer/src/engine/__tests__/schema_scale.test.ts`**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { C3DSceneSpecSchema, C3DStorySpecSchema } from "../../lib/schema.ts";
import { METRIC_SCALE, createSolidsRegistry } from "../scale.ts";

test("legacy C3DSceneSpecSchema remains backwards-compatible", () => {
  const parsed = C3DSceneSpecSchema.parse({ comp: "DioramaShort", durationInFrames: 150 });
  assert.equal(parsed.comp, "DioramaShort");
  assert.equal(parsed.fps, 30);
});

test("C3DStorySpecSchema parses multi-shot story with cast, shots, vfxEvents, captions", () => {
  const spec = C3DStorySpecSchema.parse({
    comp: "StoryShort3D",
    durationInFrames: 300,
    fps: 30,
    styleMode: "painted",
    cast: {
      minh: { id: "minh", name: "Ông Minh", hat: "rail_cap", outfitPrimary: "#1d4ed8" },
    },
    shots: [
      {
        id: "sh01",
        start_sec: 0,
        end_sec: 5,
        worldPreset: "railway_station",
        lightingPreset: "storm_night",
        camera: {
          from: [0, 1.8, 6.2],
          to: [0, 1.7, 5.0],
          lookFrom: [0, 1.2, 0],
          lookTo: [0, 1.2, 0],
          safeCenter: [0.44, 0.44],
        },
        actors: [{ castId: "minh", position: [0, 0, 0], rotationY: 0, action: "talk", expression: "serious" }],
      },
    ],
    vfxEvents: [{ type: "stat_callout", start_sec: 0.5, end_sec: 3.0, text: "300 MẠNG NGƯỜI" }],
  });
  assert.equal(spec.comp, "StoryShort3D");
  assert.equal(spec.shots[0].transitionIn.type, "cut");
  assert.equal(spec.cast.minh.heightM, 1.7);
});

test("metric scale enforces real-world ratios and groundAt resolves elevated platforms", () => {
  assert.ok(METRIC_SCALE.TREE_HEIGHT_MIN >= METRIC_SCALE.CHARACTER_HEIGHT * 3.0);
  assert.ok(METRIC_SCALE.TRAIN_HEIGHT >= METRIC_SCALE.CHARACTER_HEIGHT * 2.1);
  assert.ok(METRIC_SCALE.SIGNAL_HEIGHT >= METRIC_SCALE.CHARACTER_HEIGHT * 3.0);

  const reg = createSolidsRegistry();
  reg.addPlate({ name: "ballast", y: 0.0, x0: -20, x1: 20, z0: -20, z1: 20 });
  reg.addPlate({ name: "platform", y: METRIC_SCALE.PLATFORM_HEIGHT, x0: -6, x1: 6, z0: 2.0, z1: 7.0 });
  assert.equal(reg.groundAt(0, 0), 0.0);
  assert.equal(reg.groundAt(0, 4.0), METRIC_SCALE.PLATFORM_HEIGHT);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `Push-Location cartoon3d-composer; node --test src/engine/__tests__/schema_scale.test.ts; Pop-Location`
Expected: FAIL with missing `C3DStorySpecSchema` / `../scale.ts`

- [ ] **Step 3: Implement `C3DStorySpecSchema` in `cartoon3d-composer/src/lib/schema.ts` and `cartoon3d-composer/src/engine/scale.ts`**

- Append the multi-shot Zod schemas to `src/lib/schema.ts` (do not alter any existing `C3DSceneSpecSchema` fields or defaults). Include `StoryExpressionSchema` (`neutral`, `happy`, `surprised`, `serious`, `worried`, `panicked`, `straining`, `relieved`, `sleeping`, `angry`, `proud`, `thinking`), `StoryActionSchema` (`idle`, `talk`, `point`, `walk`, `run`, `pull_lever`, `wave`, `sit_calm`, `sit_sleeping`, `hold_baby`, `panicked`, `relieved`, `look_up`), `TransitionTypeSchema` (`cut`, `dip_warm`, `dip_black`, `flash`), `WorldPresetSchema` (`railway_station`, `railway_track`, `railway_switch`, `railway_landslide`, `train_cabin`, `diorama_stage`, `courtroom`, `custom`), `LightingPresetSchema` (`storm_night`, `warm_station`, `cabin_warm`, `golden_relief`, `day_bright`, `dramatic_court`), and `VfxEventSchema`.
- Create `src/engine/scale.ts` exporting `METRIC_SCALE`, `SurfacePlate`, `SolidBox`, `SolidsRegistry`, and `createSolidsRegistry()` with `addPlate()`, `addSolid()`, `groundAt(x, z, maxY?)` (returns highest plate `y <= maxY` covering `(x, z)` or `0`).

- [ ] **Step 4: Run tests and typecheck to verify**

Run: `Push-Location cartoon3d-composer; node --test src/engine/__tests__/schema_scale.test.ts; npm run typecheck; Pop-Location`
Expected: PASS (3/3 tests, `tsc --noEmit` exits 0)

- [ ] **Step 5: Commit**

```powershell
git add cartoon3d-composer/src/lib/schema.ts cartoon3d-composer/src/engine/scale.ts cartoon3d-composer/src/engine/__tests__/schema_scale.test.ts
git commit -m "feat(cartoon3d): add C3DStorySpec multi-shot schema and metric scale/grounding engine"
```

---

### Task 3: Articulated Spring Rig (`springRig.ts`) & Comic Face Canvas (`faceCanvas.ts`)

**Files:**
- Create: `cartoon3d-composer/src/engine/springRig.ts`
- Create: `cartoon3d-composer/src/engine/faceCanvas.ts`
- Test: `cartoon3d-composer/src/engine/__tests__/rig_face.test.ts`

**Interfaces:**
- Consumes: `StoryAction`, `StoryExpression`, `RigTuple` from `cartoon3d-composer/src/lib/schema.ts`.
- Produces:
  - In `src/engine/springRig.ts`: `ArticulatedPose` (head `bobY`/`pitchX`/`yawY`/`tiltZ`, torso `leanX`/`swayZ`/`breathScaleY`, `leftArm`/`rightArm` `{ shoulderX, shoulderZ, elbowX }`, `leftLeg`/`rightLeg` `{ hipX, kneeX }`, `mouthOpen`, `isBlinking`, `sweatActive`, `groundedOffsetY`), `evaluateStickmanPose(params: { frame: number; fps: number; action: StoryAction; expression: StoryExpression; seed: number; rigTuples?: RigTuple[]; isSpeaking?: boolean; leverProgress?: number }): ArticulatedPose`.
  - In `src/engine/faceCanvas.ts`: `FaceDrawOptions`, `SUPPORTED_EXPRESSIONS`, `drawComicFace(ctx: CanvasRenderingContext2D, opts: FaceDrawOptions): void`, `getStickmanFaceTexture(opts: FaceDrawOptions): THREE.CanvasTexture`.

- [ ] **Step 1: Write the failing test `cartoon3d-composer/src/engine/__tests__/rig_face.test.ts`**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { evaluateStickmanPose } from "../springRig.ts";
import { SUPPORTED_EXPRESSIONS } from "../faceCanvas.ts";

test("evaluateStickmanPose is 100% deterministic and never frozen during idle", () => {
  const p1 = evaluateStickmanPose({ frame: 15, fps: 30, action: "idle", expression: "neutral", seed: 7 });
  const p2 = evaluateStickmanPose({ frame: 15, fps: 30, action: "idle", expression: "neutral", seed: 7 });
  assert.deepEqual(p1, p2);

  const p3 = evaluateStickmanPose({ frame: 35, fps: 30, action: "idle", expression: "neutral", seed: 7 });
  assert.notEqual(p1.torsoBreathScaleY, p3.torsoBreathScaleY, "idle character must breathe continuously");
});

test("silent pauses keep mouthOpen === 0 while active rigTuple opens mouth", () => {
  const silent = evaluateStickmanPose({
    frame: 50,
    fps: 30,
    action: "talk",
    expression: "serious",
    seed: 1,
    isSpeaking: true,
    rigTuples: [[0, 10, 1.0]],
  });
  assert.equal(silent.mouthOpen, 0);

  const speaking = evaluateStickmanPose({
    frame: 5,
    fps: 30,
    action: "talk",
    expression: "serious",
    seed: 1,
    isSpeaking: true,
    rigTuples: [[0, 10, 1.2]],
  });
  assert.ok(speaking.mouthOpen > 0.15);
});

test("run and pull_lever produce distinct articulated limb angles and sweat drops when straining", () => {
  const runA = evaluateStickmanPose({ frame: 0, fps: 30, action: "run", expression: "panicked", seed: 2 });
  const runB = evaluateStickmanPose({ frame: 7, fps: 30, action: "run", expression: "panicked", seed: 2 });
  assert.notEqual(runA.leftLeg.hipX, runB.leftLeg.hipX);
  assert.ok(Math.abs(runA.leftArm.elbowX) > 0.4);

  const pull = evaluateStickmanPose({
    frame: 20,
    fps: 30,
    action: "pull_lever",
    expression: "straining",
    seed: 2,
    leverProgress: 0.6,
  });
  assert.ok(pull.torsoLeanX < -0.15, "pull_lever should lean torso back under strain");
  assert.equal(pull.sweatActive, true);
});

test("SUPPORTED_EXPRESSIONS covers all 12 core Face v3.3 expressions and zero Math.random in engine files", () => {
  for (const expr of ["neutral", "happy", "surprised", "serious", "worried", "panicked", "straining", "relieved", "sleeping", "angry", "proud", "thinking"]) {
    assert.ok(SUPPORTED_EXPRESSIONS.includes(expr as never), `Missing expression: ${expr}`);
  }
  for (const rel of ["../springRig.ts", "../faceCanvas.ts"]) {
    const src = fs.readFileSync(path.resolve(import.meta.dirname, rel), "utf8");
    assert.equal(src.includes("Math.random"), false, `${rel} must not use Math.random`);
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `Push-Location cartoon3d-composer; node --test src/engine/__tests__/rig_face.test.ts; Pop-Location`
Expected: FAIL with missing `../springRig.ts` and `../faceCanvas.ts`

- [ ] **Step 3: Implement `springRig.ts` and `faceCanvas.ts`**

- Implement `evaluateStickmanPose()` in `cartoon3d-composer/src/engine/springRig.ts`:
  - Continuous sinusoidal breathing (`torsoBreathScaleY`, subtle shoulder lift) + deterministic periodic blink (`((frame + seed * 37) % 108) < 4`, or always closed for `sleeping`).
  - Distinct articulated joint choreography for all 13 `StoryAction` values (`idle`, `talk`, `point`, `walk`, `run`, `pull_lever`, `wave`, `sit_calm`, `sit_sleeping`, `hold_baby`, `panicked`, `relieved`, `look_up`), keeping planted feet (`groundedOffsetY`) grounded except during run stride lift.
  - Raised-cosine speech envelope from `rigTuples` driving `mouthOpen` (`0` when `!isSpeaking` or outside active tuple), plus `sweatActive = (expression === "straining" || expression === "panicked")`.
- Implement `drawComicFace()` and cached `getStickmanFaceTexture()` in `cartoon3d-composer/src/engine/faceCanvas.ts`:
  - 512×512 Canvas2D face painted over `skinColor` background (no alpha halo) with thick ink brows (`#0f172a`), expressive cartoon eyes (open with white sclera + dark pupils + specular dot, squinted `> <` for `straining`, curved closed `u u` for `sleeping`/`relieved`, wide panicked rings for `panicked`), optional mustache & glasses, comic sweat drop when `sweatActive`, and quantized 4-step lip-sync mouth (`mouthStep 0..3`) matching each of the 12 expressions.

- [ ] **Step 4: Run tests and typecheck to verify**

Run: `Push-Location cartoon3d-composer; node --test src/engine/__tests__/rig_face.test.ts; npm run typecheck; Pop-Location`
Expected: PASS (4/4 tests, `tsc --noEmit` exits 0)

- [ ] **Step 5: Commit**

```powershell
git add cartoon3d-composer/src/engine/springRig.ts cartoon3d-composer/src/engine/faceCanvas.ts cartoon3d-composer/src/engine/__tests__/rig_face.test.ts
git commit -m "feat(cartoon3d): add deterministic articulated springRig and comic faceCanvas generator"
```

---

### Task 4: Volumetric `Stickman3D.tsx`, `cameraMath.ts` / `CameraRig.tsx`, and `LightingRig.tsx`

**Files:**
- Create: `cartoon3d-composer/src/engine/Stickman3D.tsx`
- Create: `cartoon3d-composer/src/engine/cameraMath.ts`
- Create: `cartoon3d-composer/src/engine/CameraRig.tsx`
- Create: `cartoon3d-composer/src/engine/LightingRig.tsx`
- Test: `cartoon3d-composer/src/engine/__tests__/camera_rig.test.ts`

**Interfaces:**
- Consumes: `StickmanCast`, `ShotActor`, `ShotCamera`, `LightingPreset`, `VfxEvent`, `RigTuple` from `src/lib/schema.ts`; `METRIC_SCALE` from `src/engine/scale.ts`; `evaluateStickmanPose` from `src/engine/springRig.ts`; `getStickmanFaceTexture` from `src/engine/faceCanvas.ts`; `createToonGradientTexture` from `src/lib/toon.ts`.
- Produces:
  - `Stickman3D: React.FC<{ cast: StickmanCast; actor: ShotActor; frame: number; fps: number; styleMode: "painted" | "diorama" | "pbr"; rigTuples?: RigTuple[]; leverProgress?: number; groundY?: number }>`
  - In `cameraMath.ts`: `computeCameraState(camera: ShotCamera, shotLocalFrame: number, shotDurationFrames: number, fps: number, vfxEvents: VfxEvent[], globalSec: number): { position: [number, number, number]; lookAt: [number, number, number]; fov: number; rollRad: number }`
  - `CameraRig: React.FC<{ camera: ShotCamera; shotLocalFrame: number; shotDurationFrames: number; fps: number; vfxEvents: VfxEvent[]; globalSec: number }>`
  - `LightingRig: React.FC<{ preset: LightingPreset; frame: number; fps: number; lightningIntensity?: number }>`

- [ ] **Step 1: Write the failing test `cartoon3d-composer/src/engine/__tests__/camera_rig.test.ts`**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import { computeCameraState } from "../cameraMath.ts";

const BASE_CAM = {
  from: [0, 1.8, 6.0] as [number, number, number],
  to: [0, 1.8, 4.0] as [number, number, number],
  lookFrom: [0, 1.2, 0] as [number, number, number],
  lookTo: [0, 1.2, 0] as [number, number, number],
  fovFrom: 42,
  fovTo: 38,
  rollDeg: -4,
  zoom: 1.0,
  safeCenter: [0.44, 0.44] as [number, number],
  ease: "smooth" as const,
};

test("computeCameraState glides smoothly and handles 1-frame shot without NaN", () => {
  const single = computeCameraState(BASE_CAM, 0, 1, 30, [], 0);
  assert.ok(single.position.every(Number.isFinite));
  assert.ok(Number.isFinite(single.fov));

  const start = computeCameraState(BASE_CAM, 0, 60, 30, [], 0);
  const mid = computeCameraState(BASE_CAM, 30, 60, 30, [], 1.0);
  const end = computeCameraState(BASE_CAM, 59, 60, 30, [], 1.97);
  assert.ok(start.position[2] > mid.position[2] && mid.position[2] > end.position[2]);
  assert.ok(mid.fov < start.fov && end.fov <= mid.fov);
});

test("cameraZoom narrows effective FOV and camera_shake applies deterministic kick offset", () => {
  const normal = computeCameraState({ ...BASE_CAM, zoom: 1.0 }, 15, 60, 30, [], 0.5);
  const zoomed = computeCameraState({ ...BASE_CAM, zoom: 1.25 }, 15, 60, 30, [], 0.5);
  assert.ok(zoomed.fov < normal.fov, "cameraZoom > 1 must tighten FOV");

  const shakenA = computeCameraState(
    BASE_CAM,
    15,
    60,
    30,
    [{ type: "camera_shake", start_sec: 0.4, end_sec: 1.0, intensity: 0.9 }],
    0.55
  );
  const shakenB = computeCameraState(
    BASE_CAM,
    15,
    60,
    30,
    [{ type: "camera_shake", start_sec: 0.4, end_sec: 1.0, intensity: 0.9 }],
    0.55
  );
  assert.deepEqual(shakenA, shakenB);
  assert.notEqual(shakenA.position[0], normal.position[0]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `Push-Location cartoon3d-composer; node --test src/engine/__tests__/camera_rig.test.ts; Pop-Location`
Expected: FAIL with missing `../cameraMath.ts`

- [ ] **Step 3: Implement `Stickman3D.tsx`, `CameraRig.tsx`, and `LightingRig.tsx`**

- `Stickman3D.tsx`:
  - Root `<group position={[x, groundY + pose.groundedOffsetY, z]} rotation={[0, actor.rotationY, 0]} scale={cast.heightM / METRIC_SCALE.CHARACTER_HEIGHT}>`. Feet sit at local `y = 0`.
  - Volumetric parts:
    - Legs (`y = 0.0..0.72`): articulated hip→thigh→knee→shin (`cylinderGeometry` radius `0.032`) + rounded 3D boot mesh (`capsuleGeometry` / `boxGeometry`).
    - Torso (`y = 0.72..1.28`): 3D rounded capsule/extruded coat/vest (`scale [0.22, 0.29, 0.14]`) with collar/scarf, gold buttons, vest lapels, and lightweight inverted-hull ink outline (`THREE.BackSide`, `#0f172a`, scale `1.055`) when `styleMode === "painted"`.
    - Arms (`y = 1.20` shoulders): articulated shoulder→upperArm→elbow→forearm (`cylinderGeometry` radius `0.028`) + spherical hands + optional 3D handheld props (`lantern` with warm emissive core + handle, `paper_notice`, `whistle`, `baby_bundle`, `flag`, `wrench`, `gavel`, `mic`, `book`).
    - Head (`y = 1.48`): 3D ovoid sphere (`radius = 0.24`, `scale = [1.06, 0.98, 0.92]`) with inverted-hull ink outline (`painted` mode), curved front face plane/cap mapped to `getStickmanFaceTexture(...)`, plus 3D hair/hat geometry (`rail_cap` with visor + brass badge, `conductor_cap`, `flat_cap`, `bowler`, `hair_bun`, `hair_bob`, `hair_short`).
  - Smooth position interpolation when `actor.moveTo` is provided (from `actor.position` to `actor.moveTo` across shot progress).
- `CameraRig.tsx`:
  - Pure `computeCameraState(...)` computing eased `position`, `lookAt`, `fov` (applying `zoom` cleanly as `fov / Math.max(0.5, zoom)`), `rollRad`, Shorts safe-zone horizontal/vertical lookAt bias, and deterministic damped high-frequency kick-shake from active `camera_shake` VFX events.
  - `CameraRig` React component applies the computed state directly to `useThree().camera` synchronously every frame (`camera.position.set(...)`, `camera.lookAt(...)`, `camera.fov = ...`, `camera.updateProjectionMatrix()`, `camera.rotateZ(rollRad)`).
- `LightingRig.tsx`:
  - Renders `<color attach="background">`, `<fog>`, ambient + hemisphere + shadow-casting directional key light (`2048x2048` shadow map) + rim directional light for all 6 presets (`storm_night`, `warm_station`, `cabin_warm`, `golden_relief`, `day_bright`, `dramatic_court`), with optional lightning ambient/key boost when `lightningIntensity > 0`.

- [ ] **Step 4: Run tests and typecheck to verify**

Run: `Push-Location cartoon3d-composer; node --test src/engine/__tests__/camera_rig.test.ts; npm run typecheck; Pop-Location`
Expected: PASS (2/2 tests, `tsc --noEmit` exits 0)

- [ ] **Step 5: Commit**

```powershell
git add cartoon3d-composer/src/engine/Stickman3D.tsx cartoon3d-composer/src/engine/cameraMath.ts cartoon3d-composer/src/engine/CameraRig.tsx cartoon3d-composer/src/engine/LightingRig.tsx cartoon3d-composer/src/engine/__tests__/camera_rig.test.ts
git commit -m "feat(cartoon3d): add volumetric Stickman3D, cameraMath/CameraRig with zoom/shake, and LightingRig"
```

---

### Task 5: Real-Scale 3D World Kits (`worldMath.ts`, `RailwayParts`, `RailwayWorld`, `TrainCabinWorld`, `StandardWorlds`, `worlds/index.ts`)

**Files:**
- Create: `cartoon3d-composer/src/engine/worldMath.ts`
- Create: `cartoon3d-composer/src/engine/worlds/RailwayParts.tsx`
- Create: `cartoon3d-composer/src/engine/worlds/RailwayWorld.tsx`
- Create: `cartoon3d-composer/src/engine/worlds/TrainCabinWorld.tsx`
- Create: `cartoon3d-composer/src/engine/worlds/StandardWorlds.tsx`
- Create: `cartoon3d-composer/src/engine/worlds/index.ts`
- Test: `cartoon3d-composer/src/engine/__tests__/worlds_registry.test.ts`

**Interfaces:**
- Consumes: `WorldPreset`, `StoryShot`, `StickmanCast` from `src/lib/schema.ts`; `METRIC_SCALE`, `createSolidsRegistry` from `src/engine/scale.ts`; `Stickman3D` from `src/engine/Stickman3D.tsx`.
- Produces:
  - In `worldMath.ts`: `getWorldGroundY(preset: WorldPreset, x: number, z: number): number`, `computeTrainWheelAngle(distanceM: number, wheelRadiusM?: number): number`, `createWorldRegistry<T>(builtins: Record<Exclude<WorldPreset, "custom">, T>)` returning `{ registerCustomSet(id, item), resolve(preset, customSetId?) }`.
  - In `worlds/index.ts`: `WorldRenderProps = { shot: StoryShot; shotLocalFrame: number; shotDurationFrames: number; globalFrame: number; fps: number; styleMode: "painted" | "diorama" | "pbr" }`, `registerCustomSet(id: string, component: React.FC<WorldRenderProps>): void`, `resolveWorldComponent(preset: WorldPreset, customSetId?: string): React.FC<WorldRenderProps>`, re-export `getWorldGroundY`.

- [ ] **Step 1: Write the failing test `cartoon3d-composer/src/engine/__tests__/worlds_registry.test.ts`**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import {
  createWorldRegistry,
  getWorldGroundY,
  computeTrainWheelAngle,
} from "../worldMath.ts";
import { METRIC_SCALE } from "../scale.ts";

test("world registry resolves built-ins, registers custom sets, and throws on unknown customSetId", () => {
  const reg = createWorldRegistry({
    railway_station: "station",
    railway_track: "track",
    railway_switch: "switch",
    railway_landslide: "landslide",
    train_cabin: "cabin",
    diorama_stage: "diorama",
    courtroom: "court",
  });
  assert.equal(reg.resolve("railway_station"), "station");
  assert.throws(() => reg.resolve("custom", "nonexistent_set"), /nonexistent_set/);
  reg.registerCustomSet("test_volcano", "volcano");
  assert.equal(reg.resolve("custom", "test_volcano"), "volcano");
});

test("getWorldGroundY returns platform elevation at station and 0 on tracks, and wheel rotation is deterministic", () => {
  assert.equal(getWorldGroundY("railway_station", 0, 3.2), METRIC_SCALE.PLATFORM_HEIGHT);
  assert.equal(getWorldGroundY("railway_station", 0, 0), 0);
  assert.equal(getWorldGroundY("train_cabin", 0, 0), 0);

  const a1 = computeTrainWheelAngle(10, 0.55);
  const a2 = computeTrainWheelAngle(10, 0.55);
  assert.equal(a1, a2);
  assert.ok(Math.abs(a1 - 10 / 0.55) < 1e-6);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `Push-Location cartoon3d-composer; node --test src/engine/__tests__/worlds_registry.test.ts; Pop-Location`
Expected: FAIL with missing `../worldMath.ts`

- [ ] **Step 3: Implement `RailwayParts.tsx`, `RailwayWorld.tsx`, `TrainCabinWorld.tsx`, `StandardWorlds.tsx`, and `worlds/index.ts`**

- `RailwayParts.tsx`:
  - Helper `InkOutlinedBox` / `InkOutlinedCylinder` attaching crisp dark `EdgesGeometry` (`thresholdAngle = 28`) `<lineSegments>` when `styleMode === "painted"`.
  - Real-scale 3D assemblies (`1u = 1m`):
    - `TrackBed`: gravel ballast embankment + repeated wooden sleepers + twin parallel steel rails + animated turnout/switch blades rotating between Track 2 (`broken`) and Track 1 (`safe`).
    - `ExpressTrain`: `3.85m` tall red-and-cream locomotive + 3 coupled passenger carriages (`11m` each), spoked rotating steel wheels (`computeTrainWheelAngle`), glowing front headlight + volumetric translucent light cone, warm lit cabin windows with silhouette passengers, brass bell/chimney.
    - `SignalTower`: `5.2m` lattice/steel post with dual signal lamp hoods supporting `red`, `green`, `flicker`, and `blackout` states.
    - `SwitchLeverBox`: `1.35m` rusted iron base box + rotating steel lever arm + red counterweight ball driven by `worldState.leverAngle`.
    - `PineTreeCluster`: multi-tiered `5.5m–8.5m` storm pine trees swaying deterministically with `weather.windStrength`.
    - `StationCanopy`: `1.05m` stone/brick platform, `4.6m` pitched roof canopy with steel posts, warm hanging globe lamps, station nameboard (`GA ĐÈO 1998`), wooden benches.
    - `LandslideMound`: `3.5m` tall jagged mud & boulder mass burying Track 2 with broken red-white warning barricade and uprooted sleepers.
    - `Sparks3D`: deterministic burst of 24 bright orange/yellow emissive spark streaks radiating from the switch blades or signal box around `worldState.sparksAtSec`.
- `RailwayWorld.tsx`: composes `railway_station`, `railway_track`, `railway_switch`, and `railway_landslide` from `RailwayParts`, using `worldState` to animate train position/speed, signal blackout, lever rotation, switch blade snap, and sparks.
- `TrainCabinWorld.tsx`: enclosed `2.9m × 2.8m × 11m` warm wooden passenger coach interior with plank floor, ceiling warm globe lamps, side windows with deterministically scrolling dark night forest outside, two rows of upholstered seats, and deterministic animated `Stickman3D` crowd passengers (sleeping commuter nodding gently, mother holding bundled baby, chatting travelers swaying subtly with train motion).
- `StandardWorlds.tsx`: real-scale `diorama_stage` (grounded tabletop wooden floor, warm arch wall, 6m trees/bookshelf props) and `courtroom` (grounded marble/wood floor, 4.5m fluted pillars, 1.1m judge bench + wooden gavel, spectator rail) ready for non-railway stories.
- `worlds/index.ts`: exports `resolveWorldComponent`, `registerCustomSet`, and `getWorldGroundY`.

- [ ] **Step 4: Run tests and typecheck to verify**

Run: `Push-Location cartoon3d-composer; node --test src/engine/__tests__/worlds_registry.test.ts; npm run typecheck; Pop-Location`
Expected: PASS (2/2 tests, `tsc --noEmit` exits 0)

- [ ] **Step 5: Commit**

```powershell
git add cartoon3d-composer/src/engine/worldMath.ts cartoon3d-composer/src/engine/worlds cartoon3d-composer/src/engine/__tests__/worlds_registry.test.ts
git commit -m "feat(cartoon3d): add real-scale Railway, TrainCabin, Standard worlds and customSet registry"
```

---

### Task 6: Remotion Event VFX Layer (`vfxMath.ts` / `RemotionVfxLayer.tsx`) & Unified `StoryShort3D.tsx`

**Files:**
- Create: `cartoon3d-composer/src/engine/vfxMath.ts`
- Create: `cartoon3d-composer/src/engine/RemotionVfxLayer.tsx`
- Create: `cartoon3d-composer/src/compositions/StoryShort3D.tsx`
- Modify: `cartoon3d-composer/src/Root.tsx`
- Test: `cartoon3d-composer/src/engine/__tests__/vfx_timeline.test.ts`

**Interfaces:**
- Consumes: `C3DStorySpec`, `StoryShot`, `VfxEvent`, `TransitionType` from `src/lib/schema.ts`; `Stickman3D`, `CameraRig`, `LightingRig`, `resolveWorldComponent`, `getWorldGroundY` from `src/engine/*`; `CaptionOverlay` from `src/components/CaptionOverlay.tsx`.
- Produces:
  - In `vfxMath.ts`: `resolveActiveShot(shots: StoryShot[], globalSec: number): { shot: StoryShot; index: number; localSec: number }`, `computeTransitionOverlay(transitionType: TransitionType, localFrame: number, durationFrames: number): { color: string; opacity: number }`, `computeLightningBoost(vfxEvents: VfxEvent[], globalSec: number): number`.
  - In `RemotionVfxLayer.tsx`: `RemotionVfxLayer: React.FC<{ activeShot: StoryShot; shotLocalFrame: number; globalFrame: number; fps: number; vfxEvents: VfxEvent[] }>`.
  - In `StoryShort3D.tsx`: `StoryShort3D: React.FC<C3DStorySpec>`.
  - Registered `<Composition id="StoryShort3D" ... />` in `cartoon3d-composer/src/Root.tsx`.

- [ ] **Step 1: Write the failing test `cartoon3d-composer/src/engine/__tests__/vfx_timeline.test.ts`**

```ts
import test from "node:test";
import assert from "node:assert/strict";
import {
  computeTransitionOverlay,
  computeLightningBoost,
  resolveActiveShot,
} from "../vfxMath.ts";
import { C3DStorySpecSchema } from "../../lib/schema.ts";

const SAMPLE = C3DStorySpecSchema.parse({
  comp: "StoryShort3D",
  durationInFrames: 300,
  fps: 30,
  cast: { m: { id: "m", name: "Minh" } },
  shots: [
    {
      id: "sh01",
      start_sec: 0,
      end_sec: 5,
      worldPreset: "railway_station",
      camera: { from: [0, 2, 6], to: [0, 2, 5], lookFrom: [0, 1, 0], lookTo: [0, 1, 0], safeCenter: [0.44, 0.44] },
      actors: [],
    },
    {
      id: "sh02",
      start_sec: 5,
      end_sec: 10,
      worldPreset: "train_cabin",
      transitionIn: { type: "flash", durationFrames: 8 },
      camera: { from: [0, 1.5, 4], to: [0, 1.5, 3], lookFrom: [0, 1.2, 0], lookTo: [0, 1.2, 0], safeCenter: [0.44, 0.44] },
      actors: [],
    },
  ],
});

test("resolveActiveShot clamps cleanly at boundaries and gaps without returning undefined", () => {
  assert.equal(resolveActiveShot(SAMPLE.shots, 0).shot.id, "sh01");
  assert.equal(resolveActiveShot(SAMPLE.shots, 5.0).shot.id, "sh02");
  assert.equal(resolveActiveShot(SAMPLE.shots, 12.0).shot.id, "sh02");
});

test("computeTransitionOverlay peaks at cut start and decays to 0 by durationFrames", () => {
  const f0 = computeTransitionOverlay("flash", 0, 8);
  const f4 = computeTransitionOverlay("flash", 4, 8);
  const f8 = computeTransitionOverlay("flash", 8, 8);
  assert.ok(f0.opacity > 0.7);
  assert.ok(f4.opacity > 0 && f4.opacity < f0.opacity);
  assert.equal(f8.opacity, 0);
  assert.equal(computeTransitionOverlay("cut", 0, 8).opacity, 0);
});

test("computeLightningBoost spikes inside event window and returns 0 outside", () => {
  const events = [{ type: "lightning_flash" as const, start_sec: 1.0, end_sec: 1.4, intensity: 1.0 }];
  assert.equal(computeLightningBoost(events, 0.5), 0);
  assert.ok(computeLightningBoost(events, 1.1) > 0.2);
  assert.equal(computeLightningBoost(events, 1.5), 0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `Push-Location cartoon3d-composer; node --test src/engine/__tests__/vfx_timeline.test.ts; Pop-Location`
Expected: FAIL with missing `../vfxMath.ts`

- [ ] **Step 3: Implement `RemotionVfxLayer.tsx`, `StoryShort3D.tsx`, and register in `Root.tsx`**

- `RemotionVfxLayer.tsx`:
  - Deterministic SVG slanted rain streaks driven by `activeShot.weather.rainIntensity` and `globalFrame` (zero `Math.random()`).
  - Screen flashes (`lightning_flash`, `impact_flash`) with crisp double-flicker envelope.
  - Comic radial edge `speed_lines` SVG overlay rotating/pulsing deterministically during high-speed train shots.
  - Kinetic Vietnamese `stat_callout` & `countdown_badge` pills rendered with spring entrance (`Be Vietnam Pro`), positioned strictly in Shorts safe-zone (`top: 150px` or `top: 260px`, `left: 56px`, `maxWidth: 74%` — clear of top 8%, right 16%, and `CaptionOverlay` at bottom 340px).
  - Atmospheric shot transitions (`flash`, `dip_black`, `dip_warm`) fading smoothly from peak opacity at `shotLocalFrame === 0` down to `0` by `transitionIn.durationFrames`.
  - Subtle `vignette_pulse` radial gradient for suspense beats.
- `StoryShort3D.tsx`:
  - Resolves `activeShot` for `globalSec = frame / fps`, slices `rigTuples` automatically from `captions.words` if `activeShot.rigTuples` is empty.
  - Renders ONE `<ThreeCanvas width={width} height={height} shadows>` containing `LightingRig`, `CameraRig`, active `World` (`resolveWorldComponent`), and every `activeShot.actors` as `<Stickman3D>` grounded via `getWorldGroundY`.
  - Layers `<RemotionVfxLayer>` and `<CaptionOverlay captions={props.captions} />` cleanly on top.
- `Root.tsx`: Add `<Composition id="StoryShort3D" component={StoryShort3D} durationInFrames={150} fps={30} width={1080} height={1920} schema={C3DStorySpecSchema} defaultProps={STORY_DEFAULT_PROPS} calculateMetadata={...} />` while keeping `DioramaShort`, `PaintedShort`, `CourtPBRShort` untouched.

- [ ] **Step 4: Run tests and typecheck to verify**

Run:
```powershell
Push-Location cartoon3d-composer
node --test src/engine/__tests__/*.test.ts
npm run typecheck
Pop-Location
```
Expected: All Node unit tests PASS, `tsc --noEmit` exits 0.

- [ ] **Step 5: Commit**

```powershell
git add cartoon3d-composer/src/engine/vfxMath.ts cartoon3d-composer/src/engine/RemotionVfxLayer.tsx cartoon3d-composer/src/compositions/StoryShort3D.tsx cartoon3d-composer/src/Root.tsx cartoon3d-composer/src/engine/__tests__/vfx_timeline.test.ts
git commit -m "feat(cartoon3d): add vfxMath, RemotionVfxLayer, and unified multi-shot StoryShort3D composition"
```

---

### Task 7: Extend `tools/video/cartoon3d_renderer.py` with `story_still_sheet` & `render_story`

**Files:**
- Modify: `tools/video/cartoon3d_renderer.py`
- Modify: `tests/test_cartoon3d_renderer.py`

**Interfaces:**
- Consumes: `C3DStorySpec` JSON dict, `cartoon3d-composer/scripts/render.mjs`, `ffmpeg`, `ffprobe`, PIL (`Image`), existing `evaluate_still_image_qa()` and `words_to_rig_tuples()`.
- Produces:
  - `validate_story_spec_static(spec: dict[str, Any]) -> list[str]` (checks `comp == "StoryShort3D"`, non-empty `shots[]`, monotonic non-overlapping/non-gapped timestamps within `0.05s` tolerance, valid `cast` references for every `actor.castId`, valid Shorts `safeCenter` per shot).
  - `Cartoon3DRenderer.execute()` extended `mode` enum: `["still_preview", "render_scene", "concat_scenes", "story_still_sheet", "render_story"]`:
    - `story_still_sheet`: renders 1 mid-shot PNG per shot via `render.mjs --comp StoryShort3D --still-frame <mid>`, builds a labeled contact-sheet PNG at `output_path`, runs Tier 2 pixel QA on every shot still (stills may use `angle -> swangle` fallback).
    - `render_story`: validates with `validate_story_spec_static`, runs a **1-frame `--gl angle` preflight still probe** (fails fast with explicit GPU blocker error if black/broken — NEVER retries full video on `--gl swangle`), renders full `StoryShort3D` via `--gl angle`, extracts 3 probe frames (15%, 50%, 85%) for Tier 2 pixel QA, and if `audio_path` is provided, muxes audio via FFmpeg `-map 0:v:0 -map 1:a:0 -c:v copy -c:a copy -shortest -movflags +faststart`.

- [ ] **Step 1: Write failing tests in `tests/test_cartoon3d_renderer.py`**

Add `TestStoryStaticQA`, `TestRenderStoryPreflightNoSwangle`, and `TestStoryStillSheet` to `tests/test_cartoon3d_renderer.py`:
- `test_validate_story_spec_passes_valid_multi_shot`
- `test_validate_story_spec_catches_overlap_gap_and_missing_cast_id` (Review Focus #1 & #2)
- `test_words_to_rig_tuples_handles_punctuation_and_zero_duration_tokens` (Review Focus #3)
- `test_render_story_fails_fast_on_angle_black_preflight_without_swangle_and_cleans_tmp` (Review Focus #5)
- `test_render_story_succeeds_with_3point_qa_and_audio_mux`
- `test_story_still_sheet_renders_per_shot_stills_and_builds_contact_sheet`

- [ ] **Step 2: Run test to verify new tests fail (while legacy tests still pass)**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_cartoon3d_renderer.py -v`
Expected: Existing tests PASS; new `TestStory*` tests FAIL with `ImportError` / unsupported mode.

- [ ] **Step 3: Implement `validate_story_spec_static`, `story_still_sheet`, and `render_story` in `tools/video/cartoon3d_renderer.py`**

Keep all legacy functions (`validate_scene_spec_static`, `evaluate_still_image_qa`, `words_to_rig_tuples`, `concat_scenes_safe`) and legacy modes untouched; update `input_schema` enum and add optional `story_spec` and `audio_path` properties. Ensure `REMOTION_TMP` cleanup runs in `finally` on every code path.

- [ ] **Step 4: Run full Python test suite for `cartoon3d_renderer`**

Run: `.\.venv\Scripts\python.exe -m pytest tests/test_cartoon3d_renderer.py tests/test_cartoon3d_skills.py -v`
Expected: PASS (100% of legacy + new tests green)

- [ ] **Step 5: Commit**

```powershell
git add tools/video/cartoon3d_renderer.py tests/test_cartoon3d_renderer.py
git commit -m "feat(cartoon3d_renderer): add story_still_sheet, render_story with ANGLE preflight fail-fast, and static story QA"
```

---

### Task 8: Author `nguoi-gac-ghi-300-hanh-khach` 12-Shot `story_spec.json` & Verify Multi-Shot Still Sheet

**Files:**
- Create: `projects/nguoi-gac-ghi-300-hanh-khach/story_spec.json`
- Produce: `projects/nguoi-gac-ghi-300-hanh-khach/renders/stills_v2/contact_sheet.png` (and per-shot stills `sh01.png..sh12.png`, plus `baseline_diorama.png`, `baseline_courtroom.png`)

**Interfaces:**
- Consumes: Read-only `projects/nguoi-gac-ghi-300-hanh-khach/assets/audio/word_timestamps.json` and `checkpoint_script.json`; `Cartoon3DRenderer` (`mode="story_still_sheet"`).
- Produces: Validated `projects/nguoi-gac-ghi-300-hanh-khach/story_spec.json` (`1707` frames @ `30fps`, `56.90s`, `styleMode: "painted"`) and visually verified still frames across all 12 shots + 2 standard world baselines.

- [ ] **Step 1: Author `projects/nguoi-gac-ghi-300-hanh-khach/story_spec.json` from `word_timestamps.json` and Spec Section 6**

Build `story_spec.json` cleanly using a deterministic helper script (or direct JSON write) that loads `projects/nguoi-gac-ghi-300-hanh-khach/assets/audio/word_timestamps.json` verbatim into `captions.words` (`wordsPerPage: 4`, `bottomOffset: 340`, `highlightColor: "#FACC15"`) and authors all 12 shots (`sh01`–`sh12`) matching Spec Section 6:
- Cast: `ong_minh` (blue rail coat, orange scarf, rail cap, mustache, lantern), `lai_tau` (conductor cap, dark uniform), plus animated `cabin_passengers` crowd (including sleeping man & mother holding baby).
- Shot boundaries (`0.00–56.90s`), world presets (`railway_station`, `railway_track`, `train_cabin`, `railway_landslide`, `railway_switch`), lighting presets (`storm_night`, `warm_station`, `cabin_warm`, `golden_relief`), camera moves, `worldState` (signal blackout at `17.2s`, train speeding at `80 km/h`, landslide on Track 2, lever pull `0° -> 75°`, track switch sparks at `47.2s`), and Vietnamese Remotion VFX callouts (`300 MẠNG NGƯỜI`, `15 GIÂY DO DỰ`, `11:00 ĐÊM · MẤT ĐIỆN`, `80 KM/H`, `300 HÀNH KHÁCH`, `20 GIÂY`, `300 SINH MẠNG AN TOÀN`).

- [ ] **Step 2: Validate `story_spec.json` against both Zod (`C3DStorySpecSchema`) and Python (`validate_story_spec_static`)**

Run:
```powershell
.\.venv\Scripts\python.exe -c "import json; from pathlib import Path; from tools.video.cartoon3d_renderer import validate_story_spec_static; spec = json.loads(Path('projects/nguoi-gac-ghi-300-hanh-khach/story_spec.json').read_text(encoding='utf-8')); issues = validate_story_spec_static(spec); assert issues == [], issues; print('Static QA OK:', len(spec['shots']), 'shots')"
```
Expected: `Static QA OK: 12 shots`

- [ ] **Step 3: Render multi-shot still sheet (`sh01..sh12` + contact sheet) and 2 baseline stills (`diorama_stage`, `courtroom`)**

Run `Cartoon3DRenderer().execute({"mode": "story_still_sheet", ...})` for `story_spec.json` -> `projects/nguoi-gac-ghi-300-hanh-khach/renders/stills_v2/contact_sheet.png`, plus 2 single-frame still previews for `diorama_stage` and `courtroom` -> `projects/nguoi-gac-ghi-300-hanh-khach/renders/stills_v2/baseline_{diorama,courtroom}.png`.
Expected: All 14 stills pass Tier 2 pixel QA (`mean_luma >= 5.0`, `luma_contrast >= 20.0`, `flat_area_ratio <= 0.95`).

- [ ] **Step 4: Visually inspect contact sheet + key shot stills + baseline stills**

Inspect `contact_sheet.png`, `sh01.png`, `sh05.png` (speeding train), `sh06.png` (passengers inside cabin), `sh07.png` (landslide), `sh10.png` (lever pull), `sh11.png` (sparks/switch), `baseline_diorama.png`, and `baseline_courtroom.png` via `read_file`. Fix any framing, scale, ink outline, safe-zone, or caption overlap defects before moving to full render.

- [ ] **Step 5: Commit any engine refinements from still inspection**

```powershell
git status --short
# Commit any tweaks to cartoon3d-composer/src/ if made during visual QA (projects/ is gitignored)
```

---

### Task 9: Full End-to-End Render, Audio Mux & Final QA for `output/nguoi-gac-ghi-300-hanh-khach/final.mp4`

**Files:**
- Produce: `output/nguoi-gac-ghi-300-hanh-khach/final.mp4`
- Update: `projects/nguoi-gac-ghi-300-hanh-khach/checkpoint_compose.json` & `checkpoint_review.json` (preserving history)

**Interfaces:**
- Consumes: Validated `projects/nguoi-gac-ghi-300-hanh-khach/story_spec.json` and read-only `projects/nguoi-gac-ghi-300-hanh-khach/assets/audio/final_mix.m4a`; `Cartoon3DRenderer` (`mode="render_story"`).
- Produces: Final muxed `output/nguoi-gac-ghi-300-hanh-khach/final.mp4` verified by `ffprobe` and visual frame checks.

- [ ] **Step 1: Render full `StoryShort3D` and mux existing `final_mix.m4a`**

Run `Cartoon3DRenderer().execute(...)` with:
- `mode="render_story"`
- `story_spec` loaded from `projects/nguoi-gac-ghi-300-hanh-khach/story_spec.json`
- `audio_path="projects/nguoi-gac-ghi-300-hanh-khach/assets/audio/final_mix.m4a"`
- `output_path="output/nguoi-gac-ghi-300-hanh-khach/final.mp4"`
- `work_dir="projects/nguoi-gac-ghi-300-hanh-khach/work/story_v2"`
- `gl="angle"`, `scale=1`
Expected: `result.success is True`, `gl_backend_used == "angle"`, 3-point Tier 2 QA passes.

- [ ] **Step 2: Verify technical stream properties with `ffprobe`**

Run:
```powershell
ffprobe -v error -show_entries format=duration -show_entries stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,sample_rate,channels -of json "output\nguoi-gac-ghi-300-hanh-khach\final.mp4"
```
Expected: Video `h264`, `1080x1920`, `yuv420p`, `30/1`; Audio `aac`, `48000`, `2` channels; duration `~56.9s`.

- [ ] **Step 3: Extract & visually inspect 6 spot frames across the rendered `final.mp4`**

Extract frames at `2s`, `17s`, `25s`, `39s`, `48s`, `54s` into `projects/nguoi-gac-ghi-300-hanh-khach/renders/final_v2_qa/` via FFmpeg and inspect all 6 images with `read_file` to confirm smooth animation, story-to-caption sync, realistic scale, volumetric 3D stickmen, and zero visual glitches.

- [ ] **Step 4: Run complete verification test suite across TypeScript and Python**

Run:
```powershell
Push-Location cartoon3d-composer
node --test src/engine/__tests__/*.test.ts
npm run typecheck
Pop-Location
.\.venv\Scripts\python.exe -m pytest tests/test_cartoon3d_renderer.py tests/test_cartoon3d_skills.py -v
```
Expected: 100% PASS, zero errors.
