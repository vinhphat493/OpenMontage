"""Render the station demo in one or more lightings and report the render time.

Usage: .venv/Scripts/python.exe tests/fixtures/tv_station/render.py [day] [sunset] [night-rain]
"""

from __future__ import annotations

import json
import shutil
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT))

from tools.video.svg_short_renderer import SvgShortRenderer  # noqa: E402

VOICE = ROOT / "projects" / "ga-may-demo" / "audio" / "voice.wav"
OUTPUTS = {"day": "ban-ngay", "sunset": "nang-chieu", "night-rain": "dem-mua"}


def render(light: str) -> None:
    timeline = json.loads((HERE / "timeline.json").read_text(encoding="utf-8"))
    seconds = timeline[-1]["start_sec"] + timeline[-1]["duration_sec"]
    out = ROOT / "output" / "ga-may-demo" / f"{OUTPUTS[light]}.mp4"
    with tempfile.TemporaryDirectory() as tmp:
        episode = Path(tmp) / "episode"
        shutil.copytree(HERE, episode)
        light_ts = episode / "light.ts"
        light_ts.write_text(light_ts.read_text(encoding="utf-8").replace('= "day"', f'= "{light}"'), encoding="utf-8")
        result = SvgShortRenderer().execute(
            {
                "mode": "render",
                "episode_dir": str(episode),
                "timeline": timeline,
                "words": json.loads((HERE / "words.json").read_text(encoding="utf-8")),
                "audio_path": str(VOICE),
                "output_path": str(out),
                "work_dir": str(Path(tmp) / "work"),
            }
        )
    if not result.success:
        raise SystemExit(result.error)
    took = result.duration_seconds
    print(f"{light}: {took:.0f} s for {seconds:.1f} s of video, {took / seconds:.1f} min per 60 s -> {out}", flush=True)


if __name__ == "__main__":
    for name in sys.argv[1:] or OUTPUTS:
        render(name)
