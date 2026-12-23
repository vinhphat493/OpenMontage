"""Real Windows E2E smoke tests: image_to_svg + SvgShortHost + CookingShort916Svg."""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

import pytest
from PIL import Image

from lib.paths import REPO_ROOT
from tools.graphics.image_to_svg import ImageToSvg
from tools.video.remotion_overlay import RemotionOverlay
from tools.video.svg_short_renderer import SvgShortRenderer

REMOTION_ROOT = REPO_ROOT / "remotion-composer"


def _ffprobe_json(path: Path) -> dict:
    proc = subprocess.run(
        [
            "ffprobe",
            "-v", "error",
            "-print_format", "json",
            "-show_format",
            "-show_streams",
            str(path),
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=True,
    )
    return json.loads(proc.stdout)


def test_e2e_svg_short_host_hybrid_level1_and_level2_render(tmp_path: Path) -> None:
    # --- Level 2: trace a synthetic sky/hill backdrop ---
    sky_img = Image.new("RGB", (800, 600), (135, 206, 235))
    for y in range(400, 600):
        for x in range(800):
            sky_img.putpixel((x, y), (34, 139, 34))
    sky_path = tmp_path / "sky_hill.png"
    sky_img.save(sky_path)

    episode_dir = tmp_path / "svg_episode"
    traced_dir = episode_dir / "traced"
    traced_dir.mkdir(parents=True, exist_ok=True)

    trace_result = ImageToSvg().execute(
        {
            "image_path": str(sky_path),
            "output_path": str(traced_dir / "bg.svg"),
            "preset": "flat_illustration",
        }
    )
    assert trace_result.success is True, trace_result.error
    assert (traced_dir / "bg.svg").is_file()

    # --- Level 1: hand-authored scenes using the TV kit ---
    scenes_tsx = episode_dir / "scenes.tsx"
    scenes_tsx.write_text(
        """
import React from "react";
import { Actor } from "@svg-kit/tv/Actor";
import { Shot } from "@svg-kit/tv/Shot";
import { guard } from "@svg-kit/tv/cast/guard";
import { Station } from "@svg-kit/tv/sets/Station";
import { mouthAt } from "@svg-kit/tv/talk";
import { TracedSvg } from "@svg-kit/host";
import type { SvgSceneMap, SvgSceneProps } from "@svg-kit/host";

export const s01: React.FC<SvgSceneProps> = ({ t, wordTuples }) => {
  const mouth = mouthAt(t, wordTuples);
  return (
    <svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
      <TracedSvg file="traced/bg.svg" x={0} y={0} width={1080} height={1920} />
      <text x={540} y={960} fontSize={60} fill="#ffffff" textAnchor="middle">
        {mouth}
      </text>
    </svg>
  );
};

export const s02: React.FC<SvgSceneProps> = ({ t }) => (
  <Shot size="wide" on={{ x: 540, y: 960 }} light="day" t={t} set={Station}>
    <Actor who={guard} x={540} y={1300} view="front" t={t} face={{ mood: "normal" }} />
    <text x={540} y={1050} fontSize={48} fill="#ffffff" textAnchor="middle">
      {"\\u1EA4n t\\u01B0\\u1EE3ng: 1.670 km/h \\u2014 \\u0110\\u1ED7 Ph\\u1EDF"}
    </text>
  </Shot>
);

export const SCENES: SvgSceneMap = { s01, s02 };
""",
        encoding="utf-8",
    )

    timeline = [
        {"id": "s01", "start_sec": 0.0, "duration_sec": 1.5, "backdrop_svg": "traced/bg.svg"},
        {"id": "s02", "start_sec": 1.5, "duration_sec": 1.5},
    ]
    words = [
        {"word": "An", "start_sec": 0.1, "end_sec": 0.4},
        {"word": "tuong", "start_sec": 0.4, "end_sec": 0.9},
    ]

    staged_before = list((REMOTION_ROOT / "projects").glob("_svg_stage_*"))

    still_sheet_path = tmp_path / "renders" / "svg_contact_sheet.png"
    still_result = SvgShortRenderer().execute(
        {
            "mode": "still_sheet",
            "episode_dir": str(episode_dir),
            "timeline": timeline,
            "words": words,
            "output_path": str(still_sheet_path),
            "work_dir": str(tmp_path / "work"),
        }
    )
    assert still_result.success is True, still_result.error
    assert still_sheet_path.is_file()

    with Image.open(still_sheet_path) as sheet:
        extrema = sheet.convert("L").getextrema()
        assert extrema != (0, 0), "contact sheet appears entirely black"

    render_output = tmp_path / "renders" / "svg_video.mp4"
    render_result = SvgShortRenderer().execute(
        {
            "mode": "render",
            "episode_dir": str(episode_dir),
            "timeline": timeline,
            "words": words,
            "output_path": str(render_output),
            "work_dir": str(tmp_path / "work"),
        }
    )
    assert render_result.success is True, render_result.error
    assert render_output.is_file()

    probe = _ffprobe_json(render_output)
    video_stream = next(s for s in probe["streams"] if s["codec_type"] == "video")
    assert video_stream["width"] == 1080
    assert video_stream["height"] == 1920
    assert video_stream["pix_fmt"] == "yuv420p"
    assert video_stream["r_frame_rate"] == "30/1"
    duration = float(probe["format"]["duration"])
    assert 2.8 <= duration <= 3.2

    staged_after = list((REMOTION_ROOT / "projects").glob("_svg_stage_*"))
    assert staged_after == staged_before


def test_e2e_cooking_short_916_svg_overlay_render(tmp_path: Path) -> None:
    if not shutil.which("ffmpeg"):
        pytest.skip("ffmpeg not on PATH")

    src = tmp_path / "raw.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-f", "lavfi", "-i", "testsrc2=size=1080x1920:rate=30:duration=2",
            "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=2",
            "-ac", "2",
            "-pix_fmt", "yuv420p",
            "-c:v", "libx264",
            "-c:a", "aac",
            str(src),
        ],
        check=True,
        capture_output=True,
        text=True,
    )

    out = tmp_path / "overlay.mp4"
    result = RemotionOverlay().execute(
        {
            "video_path": str(src),
            "scenes": [],
            "text_overlay_mode": "vi",
            "output_path": str(out),
            "overlay_style": "svg",
            "dish_title": "Ph\u1edf b\u00f2 t\u00e1i l\u0103n",
            "steam": {"x": 540, "y": 900},
        }
    )
    assert result.success is True, result.error
    assert out.is_file()

    probe = _ffprobe_json(out)
    video_stream = next(s for s in probe["streams"] if s["codec_type"] == "video")
    audio_stream = next(s for s in probe["streams"] if s["codec_type"] == "audio")
    assert video_stream["width"] == 1080
    assert video_stream["height"] == 1920
    assert video_stream["r_frame_rate"] == "30/1"
    assert audio_stream["sample_rate"] == "48000"
    assert audio_stream["channels"] == 2
