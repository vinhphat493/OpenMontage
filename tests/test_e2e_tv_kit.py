"""Real renders of the TV cartoon 2D kit (`@svg-kit/tv/*`) through svg_short_renderer."""

from __future__ import annotations

from pathlib import Path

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


def test_model_sheet_passes_all_three_gates(tmp_path: Path) -> None:
    assert _sheet("tv_model_sheet", tmp_path).is_file()
