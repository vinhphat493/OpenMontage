---
name: svg-video-studio
description: Use when asked to make a short vertical video (YouTube Shorts, TikTok, Reels, 9:16) as a 2D TV-style cartoon drawn in code with Remotion - a story with original characters that walk, sit, turn, talk and hold props, or a true-story or disaster retelling with faceless silhouettes - or when adding voice-over, Vietnamese captions, music, sound effects or loudness normalisation to such a video.
---

# SVG Video Studio (Remotion, 9:16 Shorts)

Make a finished 1080x1920 MP4 from code: cartoon characters in drawn sets, animated frame by frame in
Remotion, with a sourced script, voice-over, captions, music/SFX, and a loudness-normalised render.
Characters, sets, light and motion come from the library in `remotion-composer/src/svg/tv/`, imported
as `@svg-kit/tv/*`; people by job, vehicles, maps and machines from `@svg-kit/world/*`.
**How to use it: `skills/svg-2d/SKILL.md`. What is in it: `skills/svg-2d/LIBRARY.md`.** This skill is the production workflow
around it.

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
   no faces, no likeness, no real photos, no copyrighted portraits. Label drawings "minh hoạ" (`IllustrationTag`).
   Exception: an episode of a monthly batch (`brief.metadata.batch` is set) shows real people as generic
   people with faces: still no likeness, no logos or flags, and no label. Anyone who died stays a
   `Silhouette` or a `MemorialCard`, without injuries.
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
   `voicestudio_tts` (local clone TTS) and align it word by word with `faster-whisper` (+ `vi_alignment`
   for Vietnamese). `SvgShortHost` hands each scene its own words as `wordTuples` for lip-sync. Scene
   lengths follow the real voice, not the plan. One voice dubs every character: choose who speaks from
   the story, not by gender or age.
5. **Author the episode** under `projects/<project>/svg_episode/` (`timeline.json` + `scenes.tsx`,
   split into `scenes/s01.tsx`..`sNN.tsx` once there are 6 or more), importing from `@svg-kit/tv/*`.
   Look in the library first; draw a missing character or set in `svg_episode/cast/` or `sets/`
   (`references/characters.md`). Scenes render inside the fixed host shell `SvgShortHost`: never
   hand-roll `<Sequence>`, `<Audio>` or captions.
6. **Check stills** before any full render: run `svg_short_renderer` with `mode="still_sheet"`
   (Gate 1 static scan, Gate 2 `tsc --noEmit`, Gate 3 renders `svg_contact_sheet.png` with
   `SafeZones` on). Add `extra_sample_seconds` for turns, sitting down, touching a prop and talking.
   Open the sheet and look: overlaps, clipped text, missing Vietnamese diacritics, feet off the floor,
   loose joints, hands over faces. Fix and re-run `still_sheet`.
7. **Sound**: SFX by code (`scripts/make_sfx.py` + a cue JSON whose times match the timeline), music
   from the local library or generation, mixed at 48kHz stereo with `short_audio_mixer` /
   `cooking_audio_mixer`.
8. **Render**: run `svg_short_renderer` with `mode="render"` (`1080x1920 @ 30fps`, `h264`, `yuv420p`).
9. **Loudness**: `python scripts/finalize.py out/<name>.mp4 out/<name>-final.mp4` (two-pass, -14 LUFS,
   true peak under -1 dBTP). Check 3-4 frames of the final MP4 with ffmpeg.
10. **Deliver**: final MP4, `script.md` with sources, `timeline.md`, the voice/music files, and the
    source folder. Report what was spent (credits) and anything you could not check (e.g. you could
    not listen to the audio: ask the human to listen for extra words, vocals in music, cut-offs).

## The kit

- `skills/svg-2d/LIBRARY.md`: every character, set, person, vehicle, map, machine and card already drawn.
- `skills/svg-2d/SKILL.md`: light, moods, shot sizes, worked examples, and how to add to the library.
- `remotion-composer/src/svg/core.tsx` (`@svg-kit/core`): `SAFE_BOX`, `fadeIn/fadeOut/pop/seg/lerp`,
  `txt()` for outlined SVG text, `shakeAt`.
- `scripts/` (Python 3 + numpy + ffmpeg): `make_sfx.py`, `finalize.py`.

## Frame, safe zones, text

- 1080x1920, 30 fps. The Shorts UI covers the top 220 px, bottom 420 px and right 160 px. Keep faces,
  text and key action inside x 60-920, y 220-1335; `SvgShortHost` puts captions at about y 1335-1500.
- A fact or title over a character scene goes high in that box (y ~300), never over a face.
- Main text >= 64 px, labels >= 40 px, max ~7 words per label, dark outline (`txt()`), one idea at a time.
- Vietnamese: use the bundled Be Vietnam Pro (vi + latin subsets). Numbers in vi-VN style on screen:
  `1.670 km/h`, `1,7 ms` (`toLocaleString('vi-VN')`); in TTS text, spell them out.
- Details and Windows commands: `references/layout-text-render.md`.

## When to read which reference

- True story, disaster, history: `references/true-stories.md`
- Script template and sources table for any sourced video: `references/science-shorts.md`
- Drawing a new character or set: `references/characters.md`
- Install, render, still checks, troubleshooting (incl. offline/blocked-network workarounds):
  `references/layout-text-render.md`

If the repo also has the skills `ziboo-science-svg` (Ziboo Lab overlay style) or
`svg-cooking-animation` (cooking overlays), follow them for channel style; this skill is the
production pipeline they plug into.

## Common mistakes

- Animating `x` by hand while a character walks: the feet slide. Use `walkAt` + `walkPose`.
- Giving a mouth to someone who only listens, or to anyone in a narration-only scene.
- Passing the scene's `t` to `Shot` and `Actor` instead of `globalSec`: breathing and rain jump at cuts.
- Drawing `IllustrationTag` inside `Shot`: the camera moves it. Put it after.
- Sharing one `seed` between two characters: they blink together.
- Checking only the middle of each scene: turns, sitting down and hands on props break elsewhere.
- Duplicate SVG ids (`clipPath`, gradients) in shapes you draw yourself: use `useId()`, or `Shape`.
- TTS take with extra syllables or a loud tail: listen before mixing it in, tell the human.
- Music "no vocals" in the prompt is not enough: set instrumental where the tool offers it, then ask
  the human to listen.

## Inside the OpenMontage repo

- An `svg-2d` episode lives in `projects/<project>/svg_episode/`. It touches `remotion-composer/` only to
  move a reusable character or set into the library.
- `svg_short_renderer` stages the episode and runs the 3-Gate QA (`still_sheet`) and full render (`render`).
- Cooking reels: `CookingShort916Svg` (same props as `CookingShort916` plus `dishTitle`, `steam`, `guides`),
  rendered by `remotion_overlay` with `overlay_style="svg"`.
- Repo guide with Windows PowerShell commands: `docs/svg-guide.md`.
