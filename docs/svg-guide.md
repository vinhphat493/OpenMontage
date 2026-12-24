# SVG 2D Short Developer Guide (Windows PowerShell 5.1)

Command reference for "Hoạt hình 2D" (`svg-2d`) and the cooking overlays: `SvgShortHost`, `svg_short_renderer`, `image_to_svg`, and `CookingShort916Svg` on this repo's Windows setup. Agent-facing workflow lives in [`skills/svg-2d/SKILL.md`](../skills/svg-2d/SKILL.md); this page is the command reference.

## One-time setup

Already covered by the repo's main setup: Node.js `>= 22`, Python `3.12` (`.venv`), `ffmpeg`/`ffprobe` on PATH. `vtracer` is installed via `requirements.txt`.

## Author an episode

```text
projects/<project>/svg_episode/
├── timeline.json
├── scenes.tsx          # export const SCENES: SvgSceneMap = { s01, s02, ... }
├── scenes/              # optional, for >= 6 scenes
├── cast/  sets/         # characters and sets drawn for this episode
└── traced/              # optional .svg files from image_to_svg
```

Scenes import via the `@svg-kit/*` alias: the characters, sets and motion in `@svg-kit/tv/*`, plus `@svg-kit/core` and `@svg-kit/host`. What is in the library and how to act with it: [`skills/svg-2d/SKILL.md`](../skills/svg-2d/SKILL.md).

## Trace a reference image (optional)

```powershell
.\.venv\Scripts\python.exe -c "from tools.graphics.image_to_svg import convert_image_to_svg; convert_image_to_svg('projects/<project>/assets/ref.png', 'projects/<project>/svg_episode/traced/bg_01.svg', preset='flat_illustration')"
```

Presets: `flat_illustration` (default), `detailed_backdrop`, `silhouette`. For a real person use the kit's `Silhouette` instead of tracing a photo.

## Gate 3: still-sheet QA (mandatory before any full render)

```powershell
.\.venv\Scripts\python.exe -c "
from tools.video.svg_short_renderer import SvgShortRenderer
import json
timeline = json.load(open('projects/<project>/svg_episode/timeline.json', encoding='utf-8'))
words = json.load(open('projects/<project>/audio/words.json', encoding='utf-8'))
result = SvgShortRenderer().execute({
    'mode': 'still_sheet',
    'episode_dir': 'projects/<project>/svg_episode',
    'timeline': timeline,
    'words': words,
    'output_path': 'projects/<project>/renders/svg_contact_sheet.png',
})
print(result.success, result.error)
"
```

`words` (from `projects/<project>/audio/words.json`, produced by `faster-whisper` + `vi_alignment` at `scene_plan`) is what drives both the burned captions and each scene's lip-sync `wordTuples` — pass it here and at every full render, or the contact sheet (and the final video) will have no captions and characters whose mouths never move.

Open `svg_contact_sheet.png`. Every still has red/amber `SafeZones` bands drawn — no text, face, or key action may sit inside them. Fix the scene and re-run before rendering.

## Full render

The `edit` stage renders video-only (no `audio_path`); `compose` mixes and muxes the final audio separately with `-c:v copy`, so passing `audio_path` here would be wasted:

```powershell
.\.venv\Scripts\python.exe -c "
from tools.video.svg_short_renderer import SvgShortRenderer
import json
timeline = json.load(open('projects/<project>/svg_episode/timeline.json', encoding='utf-8'))
words = json.load(open('projects/<project>/audio/words.json', encoding='utf-8'))
result = SvgShortRenderer().execute({
    'mode': 'render',
    'episode_dir': 'projects/<project>/svg_episode',
    'timeline': timeline,
    'words': words,
    'output_path': 'projects/<project>/renders/svg_video.mp4',
})
print(result.success, result.error)
"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,pix_fmt,r_frame_rate -of compact projects/<project>/renders/svg_video.mp4
```

Expect `1080x1920`, `yuv420p`, `30/1` fps, h264.

## Cooking SVG overlay (`cooking-asmr`, `overlay_style="svg"`)

`CookingShort916Svg` (same props as `CookingShort916` plus `dishTitle`, `steam`, `guides`) is rendered via `remotion_overlay`:

```powershell
.\.venv\Scripts\python.exe -c "
from tools.video.remotion_overlay import render_cooking_overlay
render_cooking_overlay('projects/<project>/raw.mp4', [], 'vi', 'projects/<project>/renders/overlay.mp4', overlay_style='svg', dish_title='Trứng ốp la')
"
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| `tsc --noEmit` fails on a staged episode with a kit prop error | Gate 2 caught it before any render — fix the exact line it names in `scenes.tsx` (or the split scene file). |
| Gate 1 rejects a URL or clock call you didn't write | Check for `@keyframes`/`transition`/`Math.random()` pulled in from a pasted snippet; only `http://www.w3.org/2000/svg` and `http://www.w3.org/1999/xlink` are allowlisted. |
| `npx` not found | Install Node.js `>= 22` and open a new terminal. |
| Leftover `_svg_stage_*` or `_staging/*` folders under `remotion-composer/` | A prior run crashed before cleanup; safe to delete manually — `svg_short_renderer` always cleans up in `finally:` on a normal (even failing) run. |
