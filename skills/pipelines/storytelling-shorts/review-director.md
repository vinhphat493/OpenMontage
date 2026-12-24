# Review Director — Storytelling Shorts Pipeline

## When To Use

You have `render_report` and `output/<project>/final.mp4`. Verify all technical, audio, caption, and safe-zone quality bars, then emit `final_review` and `video_metadata` (`output/<project>/metadata.json`) for the `publish` stage.

## Process

### 1. Technical Inspection (`ffprobe`)

Run `ffprobe` on `output/<project>/final.mp4` and verify:
- Resolution: `1080x1920` (`9:16` vertical)
- Frame rate: `30fps` (`yuv420p`)
- Audio: `48kHz` stereo, non-clipped, clear voiceover (over ducked BGM when music is used)
- Duration: `45–90` seconds (matching `voice.wav` + tail pad, and close to `brief.metadata.target_duration_sec`)

### 2. Visual & Caption QA

Sample key frames and inspect:
- `CaptionOverlay` legibility (diacritics intact, no clipping, inside the Shorts safe-zone above `bottomOffset = 340` for `cartoon-3d`/`hybrid-2d`, or `bottomOffset = 420` for `svg-2d` — `SvgShortHost`'s `SAFE.bottom`, per `skills/svg-2d/SKILL.md`)
- Word-level caption sync against `voice.wav`
- Smooth scene transitions with zero black frames or audio pops
- `svg-2d` only, on frames taken while people walk, turn, sit down and talk: the standing foot does not slide, joints stay together, only the scene's `speaker` moves their lips and shuts them in pauses, nobody lip-syncs in a narration-only scene, and real people follow the rule for this kind of video: silhouettes with the "minh hoạ" label in a single video; generic people with faces, no likeness, no logo or flag and no label when `brief.metadata.batch` is set (`Silhouette` or `MemorialCard` for someone who died, never injuries)

### 3. Emit `final_review` & `video_metadata` (`output/<project>/metadata.json`)

Write `output/<project>/metadata.json` (UTF-8, matching `schemas/artifacts/video_metadata.schema.json`) containing:
- `project`, `pipeline`: `"storytelling-shorts"`, `visual_mode`
- `title_candidates`, `hook_text`, `duration_sec`, `scenes`, `bgm_mood`, `language` (from `brief.metadata.language`)

Record both `final_review` (`status="pass"`) and `video_metadata` artifacts at the `review` checkpoint (`human_approval_default: false`).
