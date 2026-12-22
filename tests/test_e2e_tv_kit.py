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
@pytest.mark.parametrize("group", ["g_", "k_", "duo", "st_"])
def test_model_sheet_passes_all_three_gates(group: str, tmp_path: Path) -> None:
    timeline = json.loads((FIXTURES / "tv_model_sheet" / "timeline.json").read_text(encoding="utf-8"))
    scenes = [s for s in timeline if s["id"].startswith(group)]
    assert scenes
    assert _sheet("tv_model_sheet", tmp_path, timeline=scenes).is_file()
