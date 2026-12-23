"""Real renders of the TV cartoon 2D kit (`@svg-kit/tv/*`) through svg_short_renderer."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from lib.paths import REPO_ROOT
from tools.video.svg_short_renderer import SvgShortRenderer

FIXTURES = REPO_ROOT / "tests" / "fixtures"


def _sheet(name: str, tmp_path: Path, **extra) -> Path:
    out = tmp_path / f"{name}.png"
    result = SvgShortRenderer().execute(
        {
            "mode": "still_sheet",
            "episode_dir": str(FIXTURES / name),
            "output_path": str(out),
            "work_dir": str(tmp_path / "work"),
            **extra,
        }
    )
    assert result.success is True, result.error
    return out


# One group per character or place, so the groups can be run side by side with -k.
@pytest.mark.parametrize(
    ("fixture", "group"),
    [("tv_model_sheet", g) for g in ("g_", "k_", "duo", "st_")]
    + [("tv_library", g) for g in ("c_", "station_", "living_", "class_", "street_", "country_")],
)
def test_sheet_passes_all_three_gates(fixture: str, group: str, tmp_path: Path) -> None:
    timeline = json.loads((FIXTURES / fixture / "timeline.json").read_text(encoding="utf-8"))
    scenes = [s for s in timeline if s["id"].startswith(group)]
    assert scenes
    assert _sheet(fixture, tmp_path, timeline=scenes).is_file()


def _station(name: str) -> list[dict]:
    return json.loads((FIXTURES / "tv_station" / name).read_text(encoding="utf-8"))


def test_station_scenes_touch_and_the_line_stays_inside_its_scene() -> None:
    timeline, words = _station("timeline.json"), _station("words.json")
    ends = [round(s["start_sec"] + s["duration_sec"], 3) for s in timeline]
    assert ends[:-1] == [round(s["start_sec"], 3) for s in timeline[1:]]
    s02 = next(s for s in timeline if s["id"] == "s02")
    assert words
    assert all(s02["start_sec"] <= w["start_sec"] and w["end_sec"] <= s02["start_sec"] + s02["duration_sec"] for w in words)


@pytest.mark.parametrize(
    ("scenes", "extra"),
    [(["s01"], [0.8, 1.6, 2.7]), (["s02", "s03", "s04"], [3.5, 4.2, 6.0])],
    ids=["arrive", "talk"],
)
def test_station_episode_sheet(scenes: list[str], extra: list[float], tmp_path: Path) -> None:
    timeline = [s for s in _station("timeline.json") if s["id"] in scenes]
    sheet = _sheet("tv_station", tmp_path, timeline=timeline, words=_station("words.json"), extra_sample_seconds=extra)
    assert sheet.is_file()
