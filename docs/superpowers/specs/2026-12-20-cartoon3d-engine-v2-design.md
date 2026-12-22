# Design Spec: Cartoon 3D Storytelling Engine v2 (`cartoon3d-composer` + `storytelling-shorts`)

- **Date:** 2026-12-20
- **Author:** Antigravity + User
- **Status:** Approved (2026-12-20)
- **Target Workspace:** `openmontage-cooking` (`cartoon3d-composer/`, `skills/cartoon-3d/`, `skills/pipelines/storytelling-shorts/`, `tools/video/cartoon3d_renderer.py`)
- **Validation Showcase:** `projects/nguoi-gac-ghi-300-hanh-khach/` (preserving existing `assets/audio/voice.wav`, `assets/audio/word_timestamps.json`, `assets/audio/final_mix.m4a`)

---

## 1. Intent & Why

The current `cartoon-3d` path in `storytelling-shorts` renders 10 separate static scenes (`s01.mp4`..`s10.mp4`) using 6 bare geometric primitives (`backdrop`, `arch`, `pillars`, `trees`, `bench`, `desk`), a single flat `planeGeometry` 2D paper-cutout character, tiny cone trees shorter than the character, unwired `cameraZoom`, and FFmpeg hard concatenation. The output falls far short of the channel's target reference (`blueprints/yt-cartoon3d-ref/reference_video.mp4` / `zlslOG99XNA`).

**Primary Goal:** Upgrade `cartoon3d-composer/` and the `storytelling-shorts` pipeline into a **reusable, deterministic, zero-cloud-API 3D Cartoon Storytelling Engine** for all future channel videos, integrating battle-tested knowledge from three MIT/Apache-2.0 repositories (Group A), and proving the full upgrade by re-rendering `nguoi-gac-ghi-300-hanh-khach` using its existing 56.9s audio.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. **Multi-Shot Unified Remotion Timeline (`StoryShort3D`):** Render an entire 45–90s vertical `9:16` story in one Remotion composition with smooth camera keyframes, dynamic cuts/crossfades/flash transitions, impact camera shakes (`kick`), and unbroken word-level Vietnamese captions.
2. **Script- & Word-Synced Storytelling:** Anchor shot boundaries, character acting cues, world state transitions (e.g. signal blackout, switch lever pull, train passing), and Remotion VFX events directly to `word_timestamps.json` timestamps.
3. **Volumetric 3D Articulated Stickman Characters (`Stickman3D`):** Replace flat paper planes with 3D-thickness characters matching the reference look — 3D rounded/ovoid head with high-res comic face canvas (12+ core expressions covering Face v3.3 + syllable lip-sync + blink + sweat/emotion FX), 3D capsule torso with outfits/hats/accessories, and 3D cylindrical articulated arms/legs (elbows & knees) driven by a deterministic spring rig, supporting multiple lead actors and animated background crowds.
4. **Real-World Metric Proportions (`1 unit = 1 meter`):** Establish a consistent metric scale across every world set (`character ~1.70m`, `trees 5.5–8.5m`, `locomotive 3.8m tall`, `station canopy 4.6m`, `signal tower 5.2m`) with surface grounding (`groundAt`) so feet always rest cleanly on floors/platforms.
5. **Story-Matched Modular 3D World Kits + Custom Slot:** Provide reusable modular 3D environments (starting with Railway/Storm exterior, Train Cabin interior, plus upgraded Diorama and Courtroom sets) AND a clean `customSetId` extension registry so future channel stories with unique settings are never blocked by a rigid enum.
6. **Remotion Event VFX Layer:** Add reusable screen-space & 3D event effects driven by JSON timestamps (rain streaks, lightning flash, impact white flash, speed lines, 3D metal sparks, kinetic Vietnamese stat/countdown callout badges, subtle vignette pulse).
7. **Integrate Group A Knowledge into `skills/cartoon-3d/`:** Curate and integrate the style bible, presets, QA rubric, and Remotion VFX recipes from `fahniazz/claude-shorts-skills` (MIT), `mromidev/claude-animated-shorts` (MIT), and `Vincentwei1021/video-shotcraft` (Apache-2.0) with full license attribution.
8. **Backwards Compatibility:** Keep legacy compositions (`DioramaShort`, `PaintedShort`, `CourtPBRShort`) and all existing tests in `tests/test_cartoon3d_renderer.py` passing without breaking changes.

### Non-Goals
- No cloud AI video/image generation APIs (must remain 100% local, zero API cost).
- No Blender rendering pipeline integration in this milestone.
- No Minecraft voxel engine (from `fahniazz`) or standalone 2D-only stickman mode (`doorlessai` deferred to future).
- No re-generating VoiceStudio TTS (`voice.wav`), Whisper timestamps (`word_timestamps.json`), or audio mix (`final_mix.m4a`) for `nguoi-gac-ghi-300-hanh-khach`.
- No migration or modification of `remotion-composer/` (React 18 workspace stays untouched).

### Anti-Goals (Failure Conditions Even If Render Succeeds)
- Flat `planeGeometry` paper-sheet characters as the primary look in `StoryShort3D`.
- Any character or crowd member completely frozen (must have continuous deterministic breathing/idle/blink motion).
- Trees, doorways, or trains smaller than human characters, or characters floating/clipping through floors.
- Reusing one static backdrop with color swaps across narrative beats instead of distinct story-matched locations and camera framings.
- Captions or lead subjects colliding with YouTube Shorts UI chrome outside the safe zone (`x ∈ [0.04, 0.84]`, `y ∈ [0.08, 0.75]`).
- Copying private reference scripts, frames, or channel names from upstream repos.

---

## 3. Constraints

- **Platform & Runtime:** Windows + PowerShell 5.1, Node.js `>= 22`, FFmpeg/ffprobe on PATH, GTX 1660 SUPER (`6,144 MiB` VRAM ceiling — Mốc 0 measured `3,511 MiB` for a single `<ThreeCanvas>` with `N8AO`).
- **Isolated Composer Stack:** `cartoon3d-composer/` runs React 19 + Three.js `0.174` + `@react-three/fiber` v9 + `@react-three/postprocessing` + `n8ao` + Remotion 4 (`1080x1920 @ 30fps`, `yuv420p`, H.264 High@4.1).
- **Determinism:** Every animation, particle, raindrop, spark, blink, and camera shake MUST be a pure function of `useCurrentFrame()` and deterministic seeds — zero `Math.random()`.
- **GPU/Temp Isolation & Mốc 0 `swangle` Policy *(Proposed Call)*:** `REMOTION_TMP` is isolated inside `work_dir/_remotion_tmp` and cleaned up in `finally`. Per Mốc 0 (`docs/superpowers/plans/2026-12-20-moc0-spike-report.md`), `--gl swangle` times out (`>180s` for a 5s clip) and MUST NOT be used for full production video renders. Therefore:
  - `mode="render_story"` runs a fast **1-frame `--gl angle` preflight still probe** before `renderMedia`; if `angle` fails or produces a black frame, it **fails fast** with a structured GPU blocker error instead of triggering a 45+ minute `swangle` retry.
  - Automatic `angle -> swangle` fallback remains active ONLY for single-frame stills (`still_preview`, `story_still_sheet`) and short legacy `render_scene` clips (preserving `tests/test_cartoon3d_renderer.py`).
- **Audio Preservation:** `projects/nguoi-gac-ghi-300-hanh-khach/assets/audio/{voice.wav, word_timestamps.json, final_mix.m4a}` are read-only inputs; final deliverable is muxed at `output/nguoi-gac-ghi-300-hanh-khach/final.mp4` (`1080x1920`, `30fps`, `48kHz` stereo AAC).
- **Upstream Sourcing & Licensing *(Proposed Call)*:** During Phase 1, the builder fetches the 3 Group A public GitHub repositories (`fahniazz/claude-shorts-skills`, `mromidev/claude-animated-shorts`, `Vincentwei1021/video-shotcraft`) via HTTPS/shallow clone into a temporary scratch folder, extracts the real Face v3.3 catalog, quantitative report thresholds, selected Remotion VFX recipes, and verbatim MIT / Apache-2.0 copyright notices into `skills/cartoon-3d/references/ATTRIBUTIONS.md`, then deletes the temporary clone. Never vendor private reference video frames (`mromidev/references/frames/`).

---

## 4. Approaches Considered

| Approach | Summary | Tradeoffs | Verdict |
|---|---|---|---|
| **1. Pure JSON Multi-Shot Engine** | Rigid JSON schema (`C3DStorySpec`) driving fixed built-in 3D sets & presets. | Fast batch production and clean schema validation, but breaks down whenever a new story needs a unique prop/set not yet in the enum. | Rejected (too rigid for diverse stories) |
| **2. Code-Driven Atelier (`fahniazz` copy-per-video)** | Copy a template directory (`rail/`, `diorama/`) into `src/videos/<slug>/` and write custom TS per video. | Maximum creative freedom, but high token/debug cost every episode and breaks OpenMontage's JSON spec + `cartoon3d_renderer.py` contract. | Rejected (hurts repeatable channel velocity) |
| **3. Hybrid Engine + Multi-Shot JSON + Custom Set Slot** | Shared reusable 3D Engine (`Stickman3D`, `CameraRig`, modular real-scale worlds, `RemotionVfxLayer`, `StoryShort3D`) driven by `C3DStorySpec` JSON for 80–90% of production, plus a pluggable `customSetId` registry for story-specific sets/props. | Balanced upfront build cost; unlocks fast repeatable JSON-driven channel production, keeps legacy tests intact, and never hits a dead end on unique story visuals. | **Selected** |

---

## 5. System Architecture

### 5.1 Knowledge & Skills Integration (`skills/cartoon-3d/`)

Expand `skills/cartoon-3d/` into a structured, agent-readable Layer 2 knowledge pack (distilled & adapted for OpenMontage — avoiding raw repo bloat):

```text
skills/cartoon-3d/
├── SKILL.md                      # Entry point: StoryShort3D vs legacy comps, metric scale rules, C3DStorySpec contract
├── bible/
│   ├── characters.md             # Stickman3D proportions, Face v3.3 expressions, spring rig, "nobody is ever frozen"
│   ├── camera.md                 # Shot grammar, word-anchored timing (0-3f lead), Shorts safe-zone, kick/zoom rules
│   ├── environment.md            # 1m metric scale table, grounding/no-clipping, depth layers, sight-line culling
│   └── style.md                  # Painted / Diorama / PBR lighting recipes, ink/toon shading, color script
├── presets/
│   ├── acting_presets.json       # Named acting poses & transitions (talk, run, pull_lever, sit_sleeping, hold_baby, ...)
│   ├── camera_recipes.json       # Named vertical 9:16 shot presets (wide_establish, medium_two_shot, low_hero, cabin_aisle, wheel_closeup, aerial_track)
│   ├── vfx_recipes.json          # Selected Remotion VFX recipes distilled from video-shotcraft (flash, shake, speed_lines, stat_callout, countdown, rain)
│   └── REVIEW_RUBRIC.md          # Multi-category visual QA rubric (pass >= 8.5/10, no black/frozen/clipping frames)
└── references/
    ├── STYLE_BIBLE.md            # Distilled quantitative look & pacing standards from mromidev's 7 measured reports
    └── ATTRIBUTIONS.md           # MIT & Apache-2.0 upstream attributions
```

Register updated paths in `skills/INDEX.md` and update `skills/pipelines/storytelling-shorts/{scene-plan,assets,edit,compose}-director.md` so `cartoon-3d` mode authors one `story_spec.json` (`StoryShort3D`), renders a **multi-shot contact sheet / key stills** for human review at `assets`, renders `StoryShort3D` in `edit`, and muxes `final_mix.m4a` cleanly in `compose`.

### 5.2 Multi-Shot Schema Contract (`C3DStorySpec`)

Added alongside existing `C3DSceneSpecSchema` in `cartoon3d-composer/src/lib/schema.ts` (and exported cleanly):

```ts
C3DStorySpecSchema = {
  comp: "StoryShort3D",
  fps: 30,
  durationInFrames: number,           // derived from max(shot.end_sec) * fps or explicit
  styleMode: "painted" | "diorama" | "pbr",
  cast: Record<string, StickmanCastDef>, // reusable cast definitions referenced by actorId
  shots: StoryShotSpec[],             // ordered non-overlapping shots covering [0, durationSec]
  vfxEvents: VfxEventSpec[],          // timeline-level Remotion & 3D VFX cues
  captions: CaptionsConfig,           // full-video word-level Vietnamese captions
}
```

Key sub-schemas:
- **`StickmanCastDef`**: `id`, `name`, `heightM` (default `1.70`, child `0.95`, baby `0.45`), `build` (`"slim" | "regular" | "stout"`), `skinColor`, `hairStyle` (`"bald" | "short" | "bob" | "bun" | "spiky"`), `hairColor`, `hat` (`"none" | "rail_cap" | "conductor_cap" | "flat_cap" | "bowler"`), `outfitPrimary`, `outfitSecondary`, `pantsColor`, `vestStyle` (`"jacket" | "vest" | "coat" | "dress"`), `mustacheColor?`, `glasses?`.
- **`StoryShotSpec`**:
  - `id`, `start_sec`, `end_sec`, `label?`
  - `worldPreset`: `"railway_station" | "railway_track" | "railway_switch" | "railway_landslide" | "train_cabin" | "diorama_stage" | "courtroom"` (or `"custom"` + `customSetId`)
  - `lightingPreset`: `"storm_night" | "warm_station" | "cabin_warm" | "golden_relief" | "day_bright" | "dramatic_court"`
  - `weather`: `{ rainIntensity?: 0..1, fogDensity?: 0..1, windStrength?: 0..1 }`
  - `camera`: `{ from: [x,y,z], to: [x,y,z], lookFrom: [x,y,z], lookTo: [x,y,z], fovFrom?: number, fovTo?: number, rollDeg?: number, safeCenter: [0.04..0.84, 0.08..0.75], ease?: "linear" | "smooth" | "easeOut" }`
  - `transitionIn`: `{ type: "cut" | "dip_warm" | "dip_black" | "flash", durationFrames?: number }` *(Single `<ThreeCanvas>` constraint: all transitions are crisp screen-space atmospheric/color dissolves or impact flashes rendered by `RemotionVfxLayer` over the shot boundary — never mounting two simultaneous `<ThreeCanvas>` contexts so VRAM stays safely under 6 GB.)*
  - `actors[]`: `{ castId, position: [x,y,z], moveTo?: [x,y,z], rotationY: number, action: ActionName, expression: ExpressionName, prop?: HandPropName, isSpeaking?: boolean, lookAtCamera?: boolean, seatIndex?: number }`
  - `crowds[]`: `{ preset: "cabin_passengers" | "station_waiters", count: number, seed: number, mood: ExpressionName }`
  - `worldState`: flexible typed object per world (e.g. `trainProgress: [from, to]`, `trainSpeedKmh`, `headlightIntensity`, `signalState: "red" | "green" | "flicker" | "blackout"`, `leverAngle: [fromDeg, toDeg]`, `switchTrack: "broken" | "safe"`, `sparksAtSec?: number`, `landslideSeverity?: 0..1`)
  - `beats[]` / `rigTuples[]`: word-driven speech impulses automatically sliced from full-video `captions.words` if omitted.
- **`VfxEventSpec`**:
  - `type`: `"lightning_flash" | "impact_flash" | "camera_shake" | "speed_lines" | "stat_callout" | "countdown_badge" | "vignette_pulse"`
  - `start_sec`, `end_sec`, `intensity?: 0..1`
  - `text?`, `subtext?`, `accentColor?`, `position?: "top" | "upper_mid"` (always kept inside Shorts safe-zone, well above `CaptionOverlay` at `bottomOffset = 340`).

### 5.3 Core 3D Engine Modules (`cartoon3d-composer/src/engine/`)

```text
cartoon3d-composer/src/engine/
├── scale.ts                 # Metric constants (1u = 1m) + groundAt() / SolidsRegistry
├── faceCanvas.ts            # High-res 512x512 Canvas2D comic face generator (12+ core expressions, blink, lip-sync, mustache, sweat drops)
├── springRig.ts             # Deterministic articulated pose solver (head, torso lean, shoulder/elbow L+R, hip/knee L+R, planted feet, idle breath)
├── Stickman3D.tsx           # Volumetric 3D stickman mesh (ovoid 3D head + face decal/texture + 3D hat + 3D capsule torso/vest + cylindrical articulated limbs + handheld props)
├── CameraRig.tsx            # Frame-accurate Three.js camera controller (gliding pos/lookAt/fov/roll + zoom + deterministic kick-shake)
├── LightingRig.tsx          # Named lighting + sky/horizon/fog presets (storm_night, warm_station, cabin_warm, golden_relief, ...)
├── RemotionVfxLayer.tsx     # Screen-space Remotion overlays: rain streaks, lightning/impact flash, speed lines, Vietnamese stat/countdown callouts, shot transitions
└── worlds/
    ├── index.ts             # World preset router + registerCustomSet(id, Component) extension slot
    ├── RailwayParts.tsx     # Reusable 3D builders: TrackBed (ballast, sleepers, dual steel rails, animated switch blades), Locomotive & Carriages (rotating spoked wheels, headlight beam, glowing windows), SignalTower, SwitchLeverBox, PineTree (5.5-8.5m), StationCanopy & Lamps, LandslideMound, Sparks3D
    ├── RailwayWorld.tsx     # Composes railway_station, railway_track, railway_switch, railway_landslide scenes from RailwayParts
    ├── TrainCabinWorld.tsx  # Detailed interior train carriage (wood walls/floor, ceiling globes, scrolling night windows, 2 rows of seats + animated passenger crowd)
    └── StandardWorlds.tsx   # Real-scale baseline diorama_stage & courtroom sets (grounded floors, walls, key furniture, 1 verified preview still each — ready to expand on first non-railway episode) *(Proposed Call)*
```

#### Character Construction Detail (`Stickman3D.tsx`)
To match `reference_video.mp4` (`zlslOG99XNA`) and eliminate the "flat paper sheet" issue:
- **Height:** `1.70m` default (`scale = heightM / 1.70`), feet planted cleanly at `y = 0` in local space so `position.y = groundAt(x, z)`.
- **Head:** 3D ovoid sphere (`radius = 0.24m`, `scale = [1.08, 0.98, 0.92]`) with a curved front face panel / UV-mapped Canvas2D face texture (`512x512`) so eyes, eyebrows, blinking, mouth shapes, mustache, and sweat drops stay razor-sharp with thick dark comic outlines, while the head itself has full 3D shading, specular rim, and volumetric silhouette from any angle.
- **Torso:** 3D rounded capsule/extruded jacket (`height ~0.58m`, `width ~0.38m`, `depth ~0.24m`) with collar/scarf, vest pocket/buttons, and subtle rim highlight.
- **Articulated Stick Limbs:** Dark charcoal/ink cylindrical segments (`radius = 0.032m`) with spherical elbow/knee joints and rounded hands/boots (`upperArm -> elbow -> forearm -> hand`, `thigh -> knee -> shin -> boot`).
- **Action Presets (`springRig.ts`):** `idle`, `talk`, `point`, `walk`, `run`, `pull_lever` (both arms extended forward/down gripping lever handle with heavy torso lean-back), `wave`, `sit_calm`, `sit_sleeping` (head bobbing gently), `hold_baby` (arms cradling bundled baby), `panicked` (arms raised/trembling), `relieved` (shoulders slumping + exhale).
- **Never Frozen Rule:** Every `Stickman3D` (lead or crowd extra) runs deterministic breathing (`torsoY`, `shoulderLift`), periodic blink (`(frame + seed*37) % 110 < 4`), and weight sway.

#### Real-World Metric Scale Table (`scale.ts`)
| Asset | Real-World Height / Dimension | Ratio vs. Character (`1.70m`) |
|---|---|---|
| Adult Stickman (`Stickman3D`) | `1.70m` tall | `1.0×` |
| Baby (held in cabin) | `0.45m` tall | `0.26×` |
| Switch Lever Box + Handle | `1.35m` tall | `0.8×` (chest height for two-hand pull) |
| Station Platform Height | `1.05m` above rail bed | `0.62×` |
| Locomotive / Train Carriage | `3.85m` tall × `2.9m` wide × `11m` long | `2.26×` (towers dramatically over character) |
| Station Canopy Roof | `4.6m` tall | `2.7×` |
| Signal Tower Pole | `5.2m` tall | `3.05×` |
| Background Pine / Forest Trees | `5.5m – 8.5m` tall | `3.2× – 5.0×` (fixes tiny-tree bug permanently) |
| Landslide Boulders & Mud Wall | `2.8m – 4.5m` tall across Track 2 | `1.6× – 2.6×` |

### 5.4 Composition, Comic Ink Style & Post-Processing (`StoryShort3D.tsx`)

- **Target Style for `nguoi-gac-ghi-300-hanh-khach` *(Proposed Call)*:** `styleMode: "painted"` (stylized cel/toon shading + crisp black comic ink outlines matching `reference_video.mp4`), without heavy `<EffectComposer>` screen-space passes so `--gl angle` stays fast and well below the `6 GB` VRAM limit:
  - **Curved 3D character meshes (`Stickman3D` head, hat, torso):** lightweight inverted-hull ink outline mesh (`THREE.BackSide`, dark ink `#0f172a`, slight outward scale) + high-res outlined 2D face canvas.
  - **Hard-surface architectural & vehicle geometry (`RailwayParts`, `TrainCabinWorld` — train body, windows, wheels, station canopy, cabin walls/seats):** crisp `EdgesGeometry` / `<lineSegments>` dark ink edge lines (`thresholdAngle = 28°`) so comic outlines stay sharp on boxes/cylinders without normal-splitting artifacts.
- Registered in `cartoon3d-composer/src/Root.tsx` as `<Composition id="StoryShort3D" ... />` (`1080x1920`, `30fps`, `calculateMetadata` deriving `durationInFrames` from `props.durationInFrames`).
- Inside a **single** `<ThreeCanvas shadows dpr={[1, 2]}>`:
  - Renders active shot's `LightingRig`, `CameraRig`, `World` (`RailwayWorld` / `TrainCabinWorld` / `StandardWorlds` / `customSet`), `Stickman3D` actors, and crowd extras.
  - Uses crisp 2-tone toon shading (`styleMode="painted"`) or PBR materials (`styleMode="diorama"|"pbr"`) with `2048x2048` key light shadow maps (`N8AO` enabled only in `diorama` mode).
- Over `<ThreeCanvas>`, renders:
  1. `<RemotionVfxLayer>` (rain streaks, lightning/impact flashes, speed lines, shot transitions `dip_black` / `dip_warm` / `flash`, Vietnamese kinetic callout badges).
  2. `<CaptionOverlay>` (existing Vietnamese-safe `Be Vietnam Pro` captions at `bottomOffset = 340`, uninterrupted across shot boundaries).

### 5.5 Python Tool & QA Updates (`tools/video/cartoon3d_renderer.py`)

Preserve all existing modes (`still_preview`, `render_scene`, `concat_scenes`) and add:
1. **`mode="story_still_sheet"`**: Given a `story_spec` (`C3DStorySpec`), renders 1 representative mid-shot PNG per shot (plus optional contact sheet grid) and runs Tier 1 (`validate_story_spec_static`) + Tier 2 (`evaluate_still_image_qa`) on every shot before spending render time on full video. Still probes may use `angle -> swangle` fallback.
2. **`mode="render_story"`**: Validates `C3DStorySpec` via `validate_story_spec_static`, auto-populates per-shot `rigTuples` from `captions.words` if absent, runs a fast **1-frame `--gl angle` preflight still probe** (failing fast on black/broken GPU output per Mốc 0 No-Go policy), renders `StoryShort3D` via `render.mjs` with `REMOTION_TMP` isolation, probes 3 distributed frames (15%, 50%, 85%) for Tier 2 pixel QA (catching black/frozen/flat frames), and optionally muxes `audio_path` (`final_mix.m4a`) via FFmpeg `-c:v copy -c:a copy -shortest -movflags +faststart`.

---

## 6. Concrete Shot Plan for `nguoi-gac-ghi-300-hanh-khach` (56.90s, 1707 frames @ 30fps)

Reuses `projects/nguoi-gac-ghi-300-hanh-khach/assets/audio/{voice.wav, word_timestamps.json, final_mix.m4a}` unchanged. Maps the 10 aligned narrative beats into **12 distinct camera shots** with clear location changes, proportions, acting, and Remotion event VFX:

| Shot | Beat & Time (`s`) | World Preset & Lighting | Camera & Transition | Action, Cast & Props | Remotion / 3D VFX |
|---|---|---|---|---|---|
| `sh01` | `s01` (`0.00–4.20`) | `railway_station` / `storm_night` | Low-angle push-in on Ông Minh beside tracks; `cut` | Ông Minh (blue rail coat, cap, lantern) faces camera (`surprised`→`serious`), train headlight glows far behind; tall 7m pine trees flank station | Heavy rain, lightning flash at `1.2s`, callout `300 MẠNG NGƯỜI` |
| `sh02` | `s01` (`4.20–7.84`) | `railway_track` / `storm_night` | Dramatic tight push-in on Ông Minh's tense face + clock/lantern; `flash` | Ông Minh glances sharply toward dark tunnel (`worried`), rain lashing | Callout `15 GIÂY DO DỰ`, subtle vignette pulse |
| `sh03` | `s02` (`7.84–14.40`) | `railway_station` / `warm_station` | Wide establishing glide across mountain station platform; `dip_black` | Tall station canopy, warm glowing streetlamps, tall 6–8m trees swaying in wind; Ông Minh walks (`walk`) along platform checking tracks | Heavy slanted rain streaks, wind sway |
| `sh04` | `s03` (`14.40–20.34`) | `railway_station` / `storm_night` | Tilt-up medium shot on 5.2m signal tower + Ông Minh below; `cut` | Signal lamps flicker red (`14.4–16.8s`) → spark & go pitch black (`blackout` at `17.2s`); Ông Minh gasps (`panicked`) looking up | 3D spark burst at signal box, callout `11:00 ĐÊM · MẤT ĐIỆN`, flash + mini shake |
| `sh05` | `s04a` (`20.34–24.20`) | `railway_track` / `storm_night` | Dynamic low-angle tracking shot beside speeding locomotive; `cut` | Red-and-cream 3.85m express locomotive + 3 carriages racing downhill, spoked wheels spinning fast, blinding headlight beam, conductor leaning out cab | Speed lines, callout `80 KM/H`, camera shake |
| `sh06` | `s04b` (`24.20–27.82`) | `train_cabin` / `cabin_warm` | Smooth aisle dolly inside warm passenger carriage; `cut` | Warm wood interior, ceiling globes, rain streaks on windows; 6+ animated `Stickman3D` passengers (sleeping man, mother cradling baby, travelers chatting peacefully) | Callout `300 HÀNH KHÁCH`, gentle cabin sway |
| `sh07` | `s05` (`27.82–31.34`) | `railway_landslide` / `storm_night` | Dramatic descending wide shot over Track 2 landslide; `flash` | Massive 3.5m mud & boulders burying Track 2 rails, snapped wooden sleepers, broken warning barricade under storm trees | Lightning flash at `29.0s`, heavy rain, camera shake |
| `sh08` | `s06` (`31.34–37.54`) | `railway_switch` / `storm_night` | Side-front tracking shot following Ông Minh running; `cut` | Ông Minh sprints (`run`) along gravel beside tracks toward rusted iron switch box; distant locomotive headlight growing larger | Countdown badge `20 GIÂY`, heavy rain, rhythmic footstep camera bounce |
| `sh09` | `s07` (`37.54–41.14`) | `railway_switch` / `storm_night` | Close-up on rusted switch lever & Ông Minh's hands/face; `cut` | Ông Minh grabs rusted iron lever with both hands (`pull_lever`), face contorted (`straining`) with sweat drops; lever shudders & stays stuck | Rain streaks, tense micro-shake |
| `sh10` | `s08` (`41.14–45.44`) | `railway_switch` / `storm_night` | Dramatic low-angle with subtle Dutch roll (`-4°`), train headlight flaring behind; `cut` | Ông Minh plants boots hard and leans full body weight back pulling with both hands (`pull_lever` max effort); lever begins to yield (`0° -> 55°`) | Escalating camera shake, vignette pulse, blinding headlight flare |
| `sh11` | `s09` (`45.44–50.88`) | `railway_switch` / `storm_night` | Fast 2-beat camera move: tight on steel switch rails snapping over → snap-wide as locomotive roars past; `impact_flash` | Lever locks at `75°`; steel switch blades slam onto safe Track 1 with bright 3D orange sparks (`47.2s`); express train thunders onto safe Track 1 missing the landslide! | Impact white flash + 3D sparks burst + strong camera kick-shake |
| `sh12` | `s10` (`50.88–56.90`) | `railway_station` / `golden_relief` | Slow uplifting pull-back as train glides safely away; `dip_warm` | Train carriages glide smoothly past with warm lit windows (passengers safe); Ông Minh slumps in relief (`relieved`) waving lantern as storm eases into warm rim light | Gentle fading rain, closing badge `300 SINH MẠNG AN TOÀN` |

---

## 7. What's Left to the Builder (Implementation Discretion)

- Exact Three.js material roughness/metalness values, procedural Canvas2D wood/gravel/rust texture noise details, and exact keyframe coordinates within each shot (provided every shot passes Tier 1 static QA, Shorts safe-zone checks, and Tier 2 visual inspection).
- Exact helper decomposition inside `RailwayParts.tsx` and `springRig.ts`.
- Unit test layout (Vitest / `tsc --noEmit` in `cartoon3d-composer/` + pytest in `tests/test_cartoon3d_renderer.py`).
- Whether to render `StoryShort3D` in one single Remotion pass (preferred for smooth transitions/VFX) or support optional chunked rendering if a future video exceeds 90s.

---

## 8. Verification Criteria

1. `cartoon3d-composer`: `npm run typecheck` (`tsc --noEmit`) exits `0`.
2. Python suite: `pytest tests/test_cartoon3d_renderer.py` passes 100% (legacy + new `C3DStorySpec` / `story_still_sheet` / `render_story` tests).
3. Visual still inspection: `story_still_sheet` generates still frames across all 12 shots of `nguoi-gac-ghi-300-hanh-khach` (plus 1 baseline smoke still each for `diorama_stage` and `courtroom`) — all pass Tier 2 pixel QA and visual review (volumetric 3D stickmen with ink outlines, realistic tree/train/station proportions, passengers in cabin, landslide on Track 2, switch lever action, clean Remotion VFX & Vietnamese captions in safe zone).
4. Final render: `output/nguoi-gac-ghi-300-hanh-khach/final.mp4` verified by `ffprobe` (`1080x1920`, `30fps`, `yuv420p`, `48kHz` stereo AAC, duration `~56.9s` matching `final_mix.m4a`) and visual frame checks across beginning, middle, climax, and ending.
