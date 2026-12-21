---
name: svg-video-studio
description: Use when asked to make a short vertical video (YouTube Shorts, TikTok, Reels, 9:16) out of animated SVG with Remotion - a science or "what if" explainer, a true-story or disaster retelling, or a scene with original 2D cartoon characters that walk, talk, wave, hold props or fight - or when adding voice-over, Vietnamese captions, music, sound effects or loudness normalisation to such a video.
---

# SVG Video Studio (Remotion, 9:16 Shorts)

Make a finished 1080x1920 MP4 from code: SVG scenes animated frame by frame in Remotion, a sourced
script, voice-over, captions, music/SFX, and a loudness-normalised render. A runnable starter
project with reusable components lives in `templates/starter/`.

**Core principle:** the human decides what is said and what is spent; you build everything else,
check it with your own eyes (rendered stills), and never invent facts, characters or approvals.

## Hard rules (no exceptions, even if asked or rushed)

1. **Original characters only.** Every character gets its own name, silhouette (hair, clothes,
   accessory) and palette. If a prompt names an existing cartoon/anime/game/brand character, or says
   "like <show>", "in the style of <show>'s characters", do NOT draw it or a look-alike. Keep only the
   generic beats and timing, design a clearly different original cast and setting, and tell the human
   in one line what you changed and why. Same for logos, brand mascots, and a show's signature
   gadgets, props, outfits and catchphrases (generic everyday objects like a cake or a ball are fine).
2. **Never copy Qwen-SVG demo code or SVGs** (the repo has no licence). Learn techniques, write your own.
3. **Facts need sources, in every kind of video** (character scenes too). Every number, date, name or claim on screen or in the voice-over must be in
   the script's sources table with a URL you actually read. Missing a fact or a source: STOP and ask.
   Never fill in, round "to look nicer", or estimate.
4. **True stories / disasters:** tell them as survival and rescue. No gore, no graphic detail, no
   death counts as spectacle. Real people appear only as generic silhouettes (`Silhouette` in the kit):
   no faces, no likeness, no real photos, no copyrighted portraits. Label drawings "minh hoạ".
5. **"What if" is a hypothesis:** say so on screen ("GIẢ ĐỊNH") and in the voice-over.
6. **Zero cloud cost.** Voice comes from the local `voicestudio_tts` clone TTS (`http://127.0.0.1:3900`);
   never a paid cloud TTS/music API. If a paid provider is ever proposed, ask first with the exact cost,
   wait for an explicit yes, generate ONE take, never auto-retry. This rule wins over any tool
   description that says speech needs no confirmation.
7. **Voice text = only the words spoken.** Never put stage directions, emotions or notes in brackets
   or parentheses into TTS text; the voice may read them aloud. Choose the voice/settings instead.
8. **All motion is computed from `useCurrentFrame()`.** No CSS `@keyframes`, CSS transitions, SMIL
   `<animate>`, `setTimeout` or `Math.random()` during render (use Remotion's seeded `random('key')`).
   Clock-based animation desyncs and flickers in the render.

| Thought | Reality |
|---|---|
| "The user named the character, so it's fine" | Rule 1 still applies. Make an original and say so. |
| "This number is common knowledge" | Rule 3: no source row, no number. Ask or cut it. |
| "It's only ~400 credits" / "they said yes last time" | Rule 6: each spend needs its own yes with its own price. |
| "They told me not to ask" | Rule 6: they haven't seen the price. Quote it in one line; it costs them one reply. |
| "They said make it fast" | Speed changes the size of the artefacts (a 6-row timeline), never the rules or the brief restate. |
| "A short note like (cười) helps the delivery" | Rule 7: it gets spoken. Pick a voice that already sounds that way. |
| "CSS animation is quicker" | Rule 8: it will not match the frames. Use `interpolate`/`spring`. |

## Workflow

Do these in order. Each step has an artefact; don't start the next step without it.

1. **Restate the brief** in 3-5 bullets back to the human: channel, topic, length (default ~60 s
   for explainers/stories, 4-18 s for character tests), tone, characters, voice yes/no, music
   (paid or code-synth), anything that will cost credits. Ask what's missing (a second character's line,
   a fact's source); you may propose a line or wording for them to approve. Wait for "ok".
2. **Timeline by the second** (`timeline.md`): a table `seconds | what happens | on-screen text | sound`.
   One idea on screen at a time. For characters: one row per beat (walk in, stop, react, line, ...).
3. **Script** (`script.md`): voice-over per scene (C1, C2, ...), numbers written out as words for TTS
   ("một nghìn sáu trăm bảy mươi"), on-screen text list, and a **sources table**
   `claim | value used | source URL (date read)`. Science/history/true story: every row filled.
   Template: `references/science-shorts.md` and `references/true-stories.md`.
4. **Audio first, then pictures** (when there is a voice-over): generate the narration with
   `voicestudio_tts` (local clone TTS), align it word-by-word with `faster-whisper` (+ `vi_alignment`
   for Vietnamese), then rebase those timestamps into scene-local `wordTuples` via
   `sliceSceneWords()` (`@svg-kit/host`) for lip-sync. Scene lengths follow the real voice, not the plan.
5. **Author the episode** under `projects/<project>/svg_episode/` (`timeline.json` + `scenes.tsx`,
   optionally split into `scenes/s01.tsx`..`sNN.tsx`). Scenes import kit components from `@svg-kit/*`
   (`core`, `science`, `story`, `rig`, `effects`, `cooking`, `host`) and render inside the fixed host
   shell `SvgShortHost` (`remotion-composer/src/SvgShortHost.tsx`) — never hand-roll `<Sequence>`,
   `<Audio>` or captions; the host owns that plumbing. Characters: copy `src/demos/characters.tsx` as
   a reference, design a new original character, pose it with `walk`, keyframes (`resolve/poseAt`),
   `reach` (IK); see `references/characters.md`. Level-2 traced backdrops/props from a reference image
   go through `image_to_svg` into `svg_episode/traced/*.svg` and are rendered via `<TracedSvg />`.
6. **Check stills** before any full render: run `svg_short_renderer` with `mode="still_sheet"`
   (Gate 1 static scan, Gate 2 `tsc --noEmit`, Gate 3 renders `svg_contact_sheet.png` with
   `<SafeZones show={true} />`). Open the contact sheet and look. Red/amber bands = unsafe zones. Fix
   overlaps, clipped text, missing Vietnamese diacritics, floating feet, hands through faces, then
   re-run `still_sheet`.
7. **Sound**: SFX by code (`scripts/make_sfx.py` + a cue JSON whose times match the timeline), music
   from the local library or generation, mixed at 48kHz stereo with `short_audio_mixer` /
   `cooking_audio_mixer`.
8. **Render**: run `svg_short_renderer` with `mode="render"` (`1080x1920 @ 30fps`, `h264`, `yuv420p`).
9. **Loudness**: `python scripts/finalize.py out/<name>.mp4 out/<name>-final.mp4` (two-pass, -14 LUFS,
   true peak under -1 dBTP). Check 3-4 frames of the final MP4 with ffmpeg.
10. **Deliver**: final MP4, `script.md` with sources, `timeline.md`, the voice/music files, and the
    source folder. Report what was spent (credits) and anything you could not check (e.g. you could
    not listen to the audio: ask the human to listen for extra words, vocals in music, cut-offs).

## Kit quick reference (`templates/starter/src/kit/`)

| File | What | Use for |
|---|---|---|
| `core.tsx` | `W,H,SAFE,SAFE_BOX`, `useSec`, `fadeIn/fadeOut/pop/seg/lerp`, `txt()`, `Layer`, `shakeAt`, `SafeZones` | every video |
| `theme.ts` | palette (placeholder, swap for brand colours) | every video |
| `fonts.ts` | Be Vietnam Pro bundled locally (OFL), loads before render | every video |
| `captions.tsx` | `Captions` (safe-zone caption box), `musicVolume` (ducking) | voiced videos |
| `science.tsx` | `SpaceBg, Planet, spinPos, WhatIfTitle, CountUp, Callout, FlowArrow, ScaleBar, Highlight, Pill, Orbit, TimelineBar` | explainers |
| `story.tsx` | `Silhouette, SilhouetteGrid, IllustrationTag, DayCounter` | true stories |
| `rig.tsx` | character rig: `Character, Body, Pose, fk, rootY, armIK, reach, walk, resolve/poseAt, handAt, chestPoint, mouthFromWords, Eye/MouthShape/Brows/Blush, Hose` | character scenes |
| `effects.tsx` | `ImpactWord, Burst, Dust, Smear, trail` | action, comedy |

Demos (`src/demos/`): `ScienceDemo` (sourced numbers, captions from `science.timings.json`),
`StoryDemo` (day counter, silhouettes), `CharacterDemo` (walk, IK wave, lip sync, smear, code SFX).

Tools (`scripts/`, Python 3 + numpy + ffmpeg, optional local helpers): `make_sfx.py`, `finalize.py`.

## Frame, safe zones, text

- 1080x1920, 30 fps. Unsafe: top 220 px, bottom 420 px, right 160 px (Shorts UI). Keep text and key
  action inside x 60-920, y 220-1500. Captions box sits at y 1335-1495. A character scene puts dialogue
  subtitles in the upper third (y ~430) because the character fills the lower half; a fact or title
  in such a scene goes in a `Pill`/title at y ~300 when no one is speaking, never on top of a subtitle.
- Main text >= 64 px, labels >= 40 px, max ~7 words per label, dark outline (`txt()`), one idea at a time.
- Vietnamese: use the bundled Be Vietnam Pro (vi + latin subsets). Numbers in vi-VN style on screen:
  `1.670 km/h`, `1,7 ms` (`toLocaleString('vi-VN')`); in TTS text, spell them out.
- Details and Windows commands: `references/layout-text-render.md`.

## When to read which reference

- Science / "what if" video: `references/science-shorts.md`
- True story, disaster, history: `references/true-stories.md`
- Any character on screen: `references/characters.md`
- Install, render, still checks, troubleshooting (incl. offline/blocked-network workarounds):
  `references/layout-text-render.md`

If the repo also has the skills `ziboo-science-svg` (Ziboo Lab overlay style) or
`svg-cooking-animation` (cooking overlays), follow them for channel style; this skill is the
production pipeline and component kit they plug into.

## Common mistakes (seen in real runs)

- Duplicate SVG ids (`clipPath`, gradients) across instances: give each instance an `id` prop.
- Kid arms are short (~104 px): IK targets out of reach just stretch the arm; put waves beside the
  head, not above it (`chestPoint(b, p, 108, -132)`), or the hand covers the face.
- Characters clipped at frame edges after scaling: re-check stills after any `S`/camera change.
- Feet below y 1500 after a camera zoom: floor screen y = `CAM.y + (GROUND - CAM.y) * k`.
- Label over the caption box: keep extra text above y 1335.
- TTS take with extra syllables or loud tail: `voice_check.py` warns; don't mix it in, tell the human.
- Music "no vocals" in the prompt is not enough: set instrumental where the tool offers it, then ask
  the human to listen.

## Inside the OpenMontage repo

The kit is already ported into `remotion-composer/src/svg/` (same names as `templates/starter/src/kit/`,
fonts via `src/lib/localFonts.ts`) and imported via the `@svg-kit/*` alias. In this repo:

- `svg-2d` episodes never touch `remotion-composer/` directly: author `timeline.json` + `scenes.tsx`
  under `projects/<project>/svg_episode/`, importing kit components from `@svg-kit/*` and rendering
  inside the fixed host shell `SvgShortHost`. `svg_short_renderer` stages the episode and runs the
  3-Gate QA (`still_sheet`) and full render (`render`). Don't copy the starter project into the repo.
  Use `templates/starter/` only as a reference or for a standalone video outside this repo.
- Cooking reels: `CookingShort916Svg` (same props as `CookingShort916` plus `dishTitle`, `steam`, `guides`),
  rendered by `remotion_overlay` with `overlay_style="svg"`.
- Reference scenes: `SvgScienceDemo`, `SvgStoryDemo`, `SvgCharacterDemo`.
- Repo guide with Windows PowerShell commands: `docs/svg-guide.md`.
