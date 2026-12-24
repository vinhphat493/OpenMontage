# Publish Director — Storytelling Shorts Pipeline

## When To Use

You have `render_report`, `final_review`, and `video_metadata` (`output/<project>/metadata.json`). This is a human-gated stage (`human_approval_default: true`).

## Process

Follow `skills/core/youtube-packaging.md` verbatim for the 2-phase YouTube packaging workflow:

1. **Phase 1 (Text Package + Approval Gate):**
   - Load `video_metadata` (`hook_text`, `duration_sec`, `scenes`, `title_candidates`, `visual_mode`).
   - Run `title_scorer` on 10 storytelling Shorts title candidates in `video_metadata.language`, present Top 3, and log `title_selection` in `decision_log`:

```python
title_scorer.execute({
    "titles": [
        "Title candidate 1",
        "Title candidate 2",
    ],
    "thumbnail_text": "3 TỪ HOOK",
    "language": language,  # video_metadata.language
})
```

   - Front-load the story hook and primary search keywords in the first `<= 120` chars of the description.
   - Separate `hashtags` (`<= 3`, e.g. `#storytelling #shorts #vietnam`) from YouTube Studio `tags` (`<= 500` chars total).
   - Propose a `9:16` Shorts Thumbnail Brief + `<= 3`-word `thumbnail_text`.
   - Write `publish` checkpoint (`status="awaiting_human"`, `publish_log`) and ask *"ship it, or change it?"*. Do NOT call `muse2api_image` before Phase 1 approval.

2. **Phase 2 (Thumbnail Render & Export — ONLY after approval):**
   - Translate the approved Thumbnail Brief to 100% English and call `muse2api_image` -> `output/<project>/thumbnail_bg.png` (`cost_usd: 0.0`).
   - **`svg-2d` does this instead, with no `muse2api_image` call:** the background is a frame of the episode, so the cast on the cover is the cast in the video. Render one scene without captions, then take the best frame. The words land in the middle, about y 470–620 of 1920: when a face is there in every frame, add a `cover` scene to `scenes.tsx` (not to `timeline.json`) with the camera looking above the head, and render that:

```python
svg_short_renderer.execute({
    "mode": "render",
    "episode_dir": "projects/<project>/svg_episode",
    "timeline": [{"id": "s03", "start_sec": 0, "duration_sec": 3}],  # the scene that sells the story
    "captions_enabled": False,
    "output_path": "projects/<project>/renders/thumbnail_scene.mp4",
})
```

```bash
ffmpeg -y -ss 1.5 -i projects/<project>/renders/thumbnail_scene.mp4 -frames:v 1 output/<project>/thumbnail_bg.png
```

   - Call `thumbnail_compositor` -> `output/<project>/thumbnail.png`:

```python
thumbnail_compositor.execute({
    "bg_image_path": "output/<project>/thumbnail_bg.png",
    "thumbnail_text": "3 TỪ HOOK",
    "output_path": "output/<project>/thumbnail.png",
    "aspect_ratio": "9:16",
})
```

   - Write `output/<project>/publish_package.json` & `publish_package.md` (UTF-8) and complete the `publish` checkpoint (`publish_log`, `status="completed"`, `human_approved=True`).
