# Assets Director — Storytelling Shorts Pipeline

## When To Use

You have an approved `scene_plan` with `10–16` TTS-aligned scenes. Build all visual assets according to the locked `visual_mode` (`cartoon-3d`, `hybrid-2d`, or `svg-2d`).

## Mode A: `cartoon-3d` (Default)

No `muse2api` calls are required for scenes. Author and validate the unified `story_spec.json` (`StoryShort3D` / `C3DStorySpecSchema`):

1. **Read `skills/cartoon-3d/SKILL.md`** plus `bible/{characters,camera,environment,style}.md`, `presets/*.json`, and **`cartoon3d-composer/src/engine/library/catalog.json`** (Lookup-First: reuse existing `.glb` or procedural `assetId`s via `shots[].props[]` before building new library builders; any drop-in `.glb` in `cartoon3d-composer/public/assets/glb/` must be `<= 3 MB` and `<= 30,000` triangles).
2. **Build `story_spec.json`** (`projects/<project>/story_spec.json`) mapping all `10–16` aligned beats into non-overlapping `shots[]` (with `props[]` where needed), `cast`, `vfxEvents`, and full-video `captions.words` from `word_timestamps.json`.
3. **Render & Inspect Still Contact Sheet (`story_still_sheet`):** Run `cartoon3d_renderer` (`mode="story_still_sheet"`) to generate per-shot mid-frames + `contact_sheet.png` and verify against `skills/cartoon-3d/presets/REVIEW_RUBRIC.md` before full video render.
(Legacy per-scene `C3DSceneSpec` JSONs remain supported for single-scene workflows.)

## Mode B: `hybrid-2d`

1. **Pre-flight `muse2api`:** Verify `muse2api` (`http://127.0.0.1:18610`) is ready before generating. Keep generation concurrency `<= 2`.
2. **English-Only Prompt Rule (STRICT):** 100% of prompts passed to `muse2api_image` and `muse2api_video` MUST be written in English.
3. **Character Sheet First:** Generate a `9:16` or `1:1` **Character Sheet** (`projects/<project>/assets/character_sheet.png`) using `muse2api_image` to lock character identity across all scenes:

```python
muse2api_image.execute({
    "prompt": "Character turnaround sheet, consistent style, front and 3/4 view, clean neutral background, ...",
    "output_path": "projects/<project>/assets/character_sheet.png",
    "aspect_ratio": "9:16",
})
```

4. **Generate Scene Stills / Clips (`<= 2` concurrent):** Pass `reference_image_path` to `muse2api_image` / `muse2api_video` for character consistency:

```python
muse2api_video.execute({
    "prompt": "9:16 vertical cinematic scene in English, character from reference...",
    "output_path": "projects/<project>/assets/scene_01.mp4",
    "duration_seconds": 5,
    "aspect_ratio": "9:16",
    "reference_image_path": "projects/<project>/assets/character_sheet.png",
})
```

## Mode C: `svg-2d`

1. **Read `skills/svg-2d/SKILL.md`** and `.agents/skills/svg-video-studio/SKILL.md`.
2. **Draw what the library lacks:** new characters and sets go to `svg_episode/cast/` and `svg_episode/sets/`. Move the reusable ones into the library as that skill describes. `image_to_svg` is optional, only for a reference picture the user supplied; it writes to `projects/<project>/svg_episode/traced/*.svg`.
3. **Author the episode:** Write `projects/<project>/svg_episode/timeline.json` + `scenes.tsx` (split into `scenes/s01.tsx`..`sNN.tsx` once `>= 6` scenes), importing from `@svg-kit/tv/*`. Stage each scene as its entry in `scene_plan.metadata.svg_2d` says: set, light, shot size, cast, and lips moving on the `speaker` only.
4. **Run `svg_short_renderer` with `mode="still_sheet"`** (Gate 1 static scan + Gate 2 `tsc --noEmit` + Gate 3 renders `projects/<project>/renders/svg_contact_sheet.png` with red/amber `SafeZones`):

```python
svg_short_renderer.execute({
    "mode": "still_sheet",
    "episode_dir": "projects/<project>/svg_episode",
    "words": aligned_words,  # from projects/<project>/audio/words.json — without this, captions and lip-sync wordTuples are both empty
    "extra_sample_seconds": [1.4, 6.0],  # seconds of the whole video: turns, sitting down, touching a prop, talking
    "output_path": "projects/<project>/renders/svg_contact_sheet.png",
})
```

5. **Inspect `svg_contact_sheet.png`:** no text/face/key action in the red/amber unsafe bands, no overlap with the caption area, Vietnamese diacritics intact, feet on the floor, no loose joints, nobody but the `speaker` with an open mouth. Fix and re-run `still_sheet` if any issue is visible.

## Quality Gate

- `cartoon-3d`: unified `story_spec.json` (`C3DStorySpec`) passes Tier 1 static QA (`catalog.json` `assetId` + `.glb` budget validation), and `story_still_sheet` `contact_sheet.png` passes `REVIEW_RUBRIC.md` visual inspection.
- `hybrid-2d`: Character Sheet + all scene images/clips exist on disk, generated with `<= 2` concurrency and 100% English prompts.
- `svg-2d`: `svg_short_renderer` `still_sheet` passes Gates 1-2, and `svg_contact_sheet.png` passes visual SafeZone inspection.

---

## Gate Reminder (Binding)

This stage gates on human approval (`human_approval_default: true`). Write the `asset_manifest` checkpoint with `status="awaiting_human"`, present the asset summary / preview to the user, and **END YOUR TURN**.
