# Scene Plan Director — Storytelling Shorts Pipeline

## When To Use

You have an approved `script` (`45–90s`, `10–16` narrative beats). This pipeline is **audio-first**: you MUST generate the VoiceStudio narration audio and extract word-level timestamps BEFORE finalizing scene durations and visual plans.

## Process

### 1. Audio-First TTS Generation (`voicestudio_tts`)

Generate the full narration in `brief.metadata.language` via local VoiceStudio (`http://127.0.0.1:3900`, `clone`-only) and free VRAM immediately with `flush_after=True` (`/api/flush-memory`):

```python
voicestudio_tts.execute({
    "text": spoken_text(full_narration_text, say),  # say = script.metadata.get("say", {})
    "output_path": "projects/<project>/audio/voice.wav",
    "voice": locked_voice_id,
    "language": language,  # brief.metadata.language
    "flush_after": True,
})
```

`spoken_text` comes from `tools/audio/caption_words.py`: the voice reads "San Hô-xê" while captions show "San José".

### 2. Word-Level Alignment (`faster-whisper` + `vi_alignment`)

Run `words, duration = transcribe_wav_words("projects/<project>/audio/voice.wav", language=language)` (`faster-whisper`) and validate word-level timestamps against the `normalized_text` returned by `voicestudio_tts` using `vi_alignment` (`tools/audio/vi_alignment.py` / `skills/core/subtitle-sync.md`).
- Vietnamese: Whisper writes "33" where the voice read "ba mươi ba", so spell the digits out first, then align, then put the timing back onto the shown text:

```python
words, duration = transcribe_wav_words("projects/<project>/audio/voice.wav", language=language)
words = expand_numbers(words)  # Vietnamese only
aligned = align_whisper_to_ground_truth(normalized_text, words, duration)
words = caption_words(full_narration_text, aligned["words"], compounds)  # compounds = script.metadata.get("compounds", [])
```

- `aligned["alignment_mode"]` must be `whisper_mapped`. `syllable_proportional_fallback` means the timing is only a guess and captions will drift: listen to the take and fix it before going on.
- Confirm every beat's exact `start_sec` and `end_sec` from the aligned word timestamps.
- Save the `caption_words` result, `page_break_after` included, to `projects/<project>/audio/words.json`.

### 3. Plan `10–16` Beat-Synced Scenes

Map the aligned beats into `10–16` scenes whose durations sum to the exact `voice.wav` duration (plus optional `0.5–1.5s` tail pad):
- **`cartoon-3d` mode:** First inspect `cartoon3d-composer/src/engine/library/catalog.json` (Lookup-First Asset Library) to reuse existing `.glb` or procedural `assetId`s. Specify per-shot `StoryShort3D` plan (`story_spec.json` with `worldPreset` / `customSetId`, `lightingPreset`, `shots[].props[]`, camera recipe, `Stickman3D` action/expression, `vfxEvents`, and `sfx_cues`; legacy `DioramaShort` / `PaintedShort` / `CourtPBRShort` remains available for single-scene tests).
- **`hybrid-2d` mode:** Specify per-scene `asset_type` (`image` or `video`), `duration_sec`, `sfx_cues`, and **100% English visual prompts** (Dual-Language Rule: every prompt sent to `muse2api_image` / `muse2api_video` MUST be written in English, whatever the narration language).
- **`svg-2d` mode:** Read `skills/svg-2d/SKILL.md`, and `skills/svg-2d/LIBRARY.md` for what is already drawn. Put each scene's staging in `scene_plan.metadata.svg_2d`, keyed by scene id (the schema allows no extra fields inside a scene):

  - `set`: a file name in `remotion-composer/src/svg/tv/sets/`, or `"world"` when the background is built from `world/scene`.
  - `light`: `day` | `sunset` | `night-rain`.
  - `size`: `wide` | `medium` | `close`.
  - `cast`: file names in `tv/cast/`, or `man` | `woman` | `child` for a faceless silhouette of a real person. Use `[]` for a close-up of a prop with nobody in it. Names from `PEOPLE` in `world/person/presets.ts` (`miner`, `pilot`...) are allowed too, but never next to `tv` people in one scene.
  - Real people: with `brief.metadata.batch` set, use generic people with faces, no likeness, no logo or flag, no "minh hoạ" label; a scene about someone who died uses `Silhouette` or `MemorialCard` and shows no injuries. Without `batch`, a real person is a `Silhouette` with the label.
  - `speaker`: the one member of `cast` whose lips move, or `null` when only the narrator talks. One voice dubs everyone, so pick the speaker from the story, not by gender or age. A new speaker means a new scene.

```json
{
  "version": "1.0",
  "scenes": [
    {
      "id": "s01",
      "type": "character_scene",
      "description": "Bà cụ và cậu học sinh ngồi trên ghế, ngoài trời mưa. Bà hỏi cháu có lạnh không.",
      "start_seconds": 0,
      "end_seconds": 4.2
    },
    {
      "id": "s02",
      "type": "character_scene",
      "description": "Sáng hôm sau, cậu học sinh đi dọc con phố. Chỉ có giọng kể.",
      "start_seconds": 4.2,
      "end_seconds": 9
    }
  ],
  "metadata": {
    "svg_2d": {
      "s01": { "set": "LivingRoom", "light": "night-rain", "size": "medium", "cast": ["granny", "pupil"], "speaker": "granny" },
      "s02": { "set": "Street", "light": "day", "size": "wide", "cast": ["pupil"], "speaker": null }
    }
  }
}
```

  A name that is not in the library has to be drawn first: list those characters and sets when asking for approval. Each scene must later pass `svg_short_renderer`'s 3-Gate QA.

### 4. Quality Gate

- `voicestudio_tts` ran with `flush-memory` (`flush_after=True`) and `voice.wav` exists on disk.
- `faster-whisper` + `vi_alignment` produced verified word timestamps.
- `10–16` scenes align to TTS beat boundaries; all `hybrid-2d` prompts are in English.

---

## Gate Reminder (Binding)

This stage gates on human approval (`human_approval_default: true`). Write the `scene_plan` checkpoint with `status="awaiting_human"`, present the audio duration + scene timeline to the user, and **END YOUR TURN**.
