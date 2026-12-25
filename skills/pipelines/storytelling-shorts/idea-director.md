# Idea Director — Storytelling Shorts Pipeline

## When To Use

You are starting an audio-first vertical `9:16` Vietnamese storytelling short (`storytelling-shorts`). This pipeline produces `45–90s` (`1080x1920 @ 30fps`, `48kHz` stereo) narrated shorts with local VoiceStudio clone TTS (`voicestudio_tts`, the free default) or ElevenLabs (`elevenlabs_tts`, paid, only when the user picks it), word-level timing, and one of three visual modes: deterministic 3D stages (`cartoon-3d`, default), Character Sheet 2D scenes (`hybrid-2d`), or a 2D TV-cartoon look drawn in code (`svg-2d`).

Your job in this stage is to lock the story concept, present and log `visual_mode_selection`, lock the voice and `bgm_mood`, and present both composition runtimes and authoring modes before any script or generation begins.

## Visual Mode Selection (MANDATORY — `cartoon-3d` default vs `hybrid-2d` vs `svg-2d`)

Present all three `production_modes` to the user. Recommend **`svg-2d`** when the story is carried by characters who meet, talk and react to each other; otherwise recommend **`cartoon-3d` (default, `--gl angle`)**:

- **`cartoon-3d` (Default, `--gl angle`):** Renders stylized 3D diorama (`DioramaShort`), cel/toon (`PaintedShort`), or PBR courtroom (`CourtPBRShort`) stages with 2D paper-cutout characters and built-in Vietnamese `CaptionOverlay` in `cartoon3d-composer/`. Zero `muse2api` image/video latency, deterministic frame-exact rendering, and verified GPU-accelerated `--gl angle` render path.
- **`hybrid-2d`:** Generates an English-only Character Sheet + scene stills/clips via `muse2api_image` / `muse2api_video` and composites them in Remotion `StoryShort916`. Best when the story demands illustrated 2D anime/cinematic art rather than stylized 3D stages.
- **`svg-2d` (tell the user "Hoạt hình 2D"):** A TV-cartoon look with outlined, flat-coloured characters who walk, sit, act and talk in fully drawn sets, plus faceless silhouettes for true stories. Reuses a library of characters and sets, rendered locally by `svg_short_renderer` with mandatory 3-Gate QA. It has one look, so do not ask for a style. See `skills/svg-2d/SKILL.md`.

Record a `visual_mode_selection` entry in `decision_log` with `cartoon-3d`, `hybrid-2d`, and `svg-2d` all in `options_considered`.

## Runtime Selection & Composition Mode (MANDATORY)

Per `AGENT_GUIDE.md` → "Present Both Composition Runtimes (HARD RULE)": do NOT silently pick `render_runtime`. Present both runtimes to the user:

> "For composition, both `remotion` (`cartoon3d-composer` / `StoryShort916`) and `hyperframes` are available on this machine. For `storytelling-shorts`, `remotion` is recommended because our Vietnamese `CaptionOverlay`, `DioramaShort`/`PaintedShort`/`CourtPBRShort` 3D stages, and `StoryShort916` 2D compositing run natively on Remotion with zero parity gaps — OK to proceed with `remotion` (or would you prefer `hyperframes`)?"

Record a `render_runtime_selection` entry in `decision_log` listing both `remotion` and `hyperframes` in `options_considered` (when `remotion` is chosen, note why `hyperframes` was not selected in `rejected_because`).

Also present and log `composition_mode` in `decision_log` (`category: "composition_mode"`):
- **`templated` (Default):** Uses the pipeline's battle-tested `DioramaShort`/`PaintedShort`/`CourtPBRShort` (`cartoon-3d`), `StoryShort916` (`hybrid-2d`) or `SvgShortHost` with the character library (`svg-2d`) templates with Shorts safe-zone captions.
- **`atelier`:** Hand-authored one-off composition (higher token/iteration cost; only when explicitly requested).

## Prerequisites

| Layer | Resource | Purpose |
|---|---|---|
| Schema | `schemas/artifacts/brief.schema.json` | Validate `brief` artifact |
| Schema | `schemas/artifacts/decision_log.schema.json` | Record `visual_mode_selection`, `render_runtime_selection`, `composition_mode` |
| Local Voices | `assets/voices/voice_catalog.json` | Available VoiceStudio `clone` voice presets |
| Local Audio | `assets/bgm/` | Available `bgm_mood` folders |
| Optional Input | `blueprints/<ref-slug>/` (`video_analysis_brief`, `ideas.json`) | Reference blueprint & selected Vietnamese concept from Video A |

## Process

### 1. Lock Concept & Reference Blueprint (if any)

- If `blueprints/<ref-slug>/ideas.json` or `video_analysis_brief` exists, carry forward the user-selected concept, hook, and pacing profile.
- Otherwise, confirm the topic, target audience, emotional arc, and target duration (`45`, `60`, or `90` seconds).
- **Ask for the narration language:** `"vi"` (default) or `"en"`. Script, hooks, narration, captions, on-screen text, titles, and description all use it. Where a later stage director says "Vietnamese", read it as this language.

### 2. Lock Voice & `bgm_mood`

- Inspect `assets/voices/voice_catalog.json` and select a local VoiceStudio `clone` voice for `voicestudio_tts` (the default, free). Default to `VoiceStudioTTS().default_voice` for `"vi"` (the voice set in `VOICESTUDIO_VOICE_VI`) and `Ziboo English Voice 2` for `"en"`.
- When `VoiceStudioTTS().check_ready()` returns `False`, say so and offer two choices: start VoiceStudio, or use ElevenLabs. Never switch on your own. For ElevenLabs, ask for the `voice_id` (the user copies it from their ElevenLabs voice library) and say that it costs credits, which you will ask about again before the call.
- `bgm_mood` defaults to `"none"` (narration only); do not ask about music. Only when the user asks for music, ask them for a track, place it in `assets/bgm/<mood>/`, and lock that `bgm_mood`. Never use the `temp_*` files in `assets/bgm/` or `assets/sfx/`; they are test tones.

### 3. Build `brief` & `decision_log`

Store in `brief.metadata`:
- `visual_mode` (`"cartoon-3d"` | `"hybrid-2d"` | `"svg-2d"`, default `"cartoon-3d"`)
- `style_card` (for `cartoon-3d`: `"diorama"` | `"painted"` | `"pbr"`)
- `voice_provider`: `"voicestudio"` (default, also when the field is missing) | `"elevenlabs"`
- `voice`: VoiceStudio clone voice name, or the ElevenLabs `voice_id`
- `bgm_mood`
- `aspect_ratio`: `"9:16"`
- `target_duration_range`: `"45-90s"`
- `target_duration_sec`: `45` | `60` | `90` (user's choice)
- `language`: `"vi"` | `"en"` (user's choice)
- `render_runtime`: `"remotion"` | `"hyperframes"`
- `composition_mode`: `"templated"` | `"atelier"`

### 4. Quality Gate

- `visual_mode_selection`, `render_runtime_selection`, and `composition_mode` are all logged in `decision_log`.
- Voice and `bgm_mood` are locked. VoiceStudio keeps the budget at `budget_default_usd: 0.0`; ElevenLabs only after the user picked it.

---

## Gate Reminder (Binding)

This stage gates on human approval (`human_approval_default: true`). After self-review passes, write the checkpoint with `status="awaiting_human"`, present the brief summary to the user, and **END YOUR TURN**. Do not start `script` until the user approves.
