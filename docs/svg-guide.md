# Animated SVG scenes in OpenMontage (Remotion, 9:16)

> **Tóm tắt (VI):** Cảnh SVG động viết bằng React trong `remotion-composer/src/`, dùng bộ kit `src/svg/`.
> Mọi chuyển động tính theo frame. Kiểm tra bằng ảnh still có vạch vùng an toàn trước khi render cả video,
> rồi chuẩn hoá âm lượng về -14 LUFS. Lớp phủ nấu ăn động: `remotion_overlay` với `overlay_style="svg"`.

Read the skill first: `.claude/skills/svg-video-studio/SKILL.md` (workflow, hard rules) and, for cooking reels,
`.claude/skills/svg-cooking-animation/SKILL.md`.

## Hard rules

1. Original characters only: own name, silhouette and colours. Never existing cartoon / anime / game / brand
   characters or look-alikes, even if a prompt asks. Say in one line what you changed instead.
2. Never copy Qwen-SVG demo code or SVGs (no licence). Write your own.
3. Every number, date or name on screen or in a voice-over needs a source row (claim, value, URL). Missing: stop and ask.
4. All motion from `useCurrentFrame()` (`interpolate`, `spring`, Remotion `random("seed")`). No CSS `@keyframes`,
   CSS transitions, SMIL `<animate>`, timers or `Math.random()`.
5. No paid API (ElevenLabs, music, any credits) without asking the human first with the exact cost.
6. Text and key action inside the safe box: x 60-920, y 220-1500 (`SAFE`, `SAFE_BOX` in `src/svg/core.tsx`).

## Kit map (`remotion-composer/src/svg/`)

| File | Use for |
|---|---|
| `core.tsx` | `W`, `H`, `SAFE`, `SAFE_BOX`, `SafeZones` (red guide bands), `useSec`, `fadeIn/fadeOut/pop/seg/lerp`, `txt()` (outlined SVG text), `Layer`, `shakeAt` |
| `fonts.ts` | `FONT` = Be Vietnam Pro, bundled (`src/fonts`, latin + vietnamese subsets), loaded before the first frame |
| `theme.ts` | placeholder palette, replace with brand colours |
| `cooking.tsx` | `WriteOnTitle`, `Steam`, `StepBadge`, `DrawnCheck`, `DrawnUnderline` |
| `science.tsx` | `SpaceBg`, `Planet`, `WhatIfTitle`, `CountUp`, `Callout`, `FlowArrow`, `ScaleBar`, `Highlight`, `Pill`, `Orbit`, `TimelineBar` |
| `story.tsx` | `Silhouette`, `SilhouetteGrid`, `IllustrationTag`, `DayCounter` (real people only as silhouettes) |
| `rig.tsx` | original-character rig: `Character`, `walk`, `reach` (IK), keyframes `resolve/poseAt`, `mouthFromWords`, `Hose` limbs |
| `effects.tsx` | `ImpactWord`, `Burst`, `Dust`, `Smear`, `trail` |
| `captions.tsx` | phrase `Captions` in the safe box, `musicVolume` (ducking under speech) |

Reference compositions: `SvgScienceDemo`, `SvgStoryDemo`, `SvgCharacterDemo` (`src/svg/demos/`).

## Make a new scene

1. Write the timeline first (`seconds | what happens | on-screen text | sound`), one idea on screen at a time.
2. Create `remotion-composer/src/<YourScene>.tsx`; import from `./svg/core`, `./svg/science`, etc.
   Start from the closest demo in `src/svg/demos/`.
3. Register it in `src/Root.tsx`: `width={1080} height={1920} fps={30}`, `defaultProps={{ guides: false }}`,
   and render `<SafeZones show={guides} />` last.
4. Give every SVG `id` (gradients, clipPaths) an instance prefix so two copies don't collide.
5. Check stills at the start, middle and end of every beat with guides on (below). Fix overlaps, clipped
   text, missing diacritics, text in the red bands. Then render.

## Cooking reels with animated overlays

Pipeline (Python): `remotion_overlay` with `overlay_style="svg"`:

```python
from tools.video.remotion_overlay import render_cooking_overlay
render_cooking_overlay(
    "projects/<id>/renders/muxed_video.mp4",
    scenes,                      # [{start_sec, duration_sec, step_label, ingredients}]
    "vi",
    "output/<project>/final.mp4",
    overlay_style="svg",         # default "card" = old CookingShort916
    dish_title="Trứng ốp la",
    steam={"x": 540, "y": 860},  # optional, just above the pan in this footage
)
```

Direct props (Remotion): same as `CookingShort916` plus `dishTitle`, `titleSeconds` (default 3), `steam`, `guides`.

## Commands (Windows PowerShell)

Run inside `remotion-composer`:

```powershell
cd remotion-composer
npm ci
npx tsc --noEmit

# Still with the red safe-zone bands (frame 60 = 2 s)
New-Item -ItemType Directory -Force out | Out-Null
Set-Content -Encoding utf8 out\guides.json '{"guides":true}'
npx remotion still src/index.tsx SvgCharacterDemo out/check.png --frame=60 --props=out/guides.json

# Cooking overlay still from a props file (videoFile is relative to public/)
npx remotion still src/index.tsx CookingShort916Svg out/cook.png --frame=45 --props=out/cook-props.json

# Full render
npx remotion render src/index.tsx CookingShort916Svg out/cook.mp4 --props=out/cook-props.json --codec=h264 --crf=20

# Loudness to -14 LUFS, true peak under -1 dBTP (needs ffmpeg on PATH; video stream is copied)
python ..\.claude\skills\svg-video-studio\templates\starter\tools\finalize.py out\cook.mp4 out\cook-final.mp4
```

Pass props as a file: inline JSON quoting differs between PowerShell 5.1 and 7.

Other skill tools (`..\.claude\skills\svg-video-studio\templates\starter\tools\`, Python 3; `make_sfx.py` and
`voice_check.py` need `numpy`):

- `make_sfx.py cues.json out.wav`: sound effects synthesized in code, no credits.
- `voice_check.py voice.mp3 "<line>"`: flags a TTS take with extra syllables or a cut-off end.
- `timings_from_audio.py voice.mp3 voice.txt timings.json`: caption timings from the real voice-over.

If Remotion cannot download its Chrome (offline or blocked network), point it at a local Chrome/headless shell
for that run: `npx remotion render ... --browser-executable "C:\path\to\chrome-headless-shell.exe"`.
