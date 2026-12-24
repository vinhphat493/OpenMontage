from __future__ import annotations

import shutil
import subprocess
from pathlib import Path
from typing import Any
from unittest.mock import Mock

import pytest

from lib.paths import REPO_ROOT
from tools.tool_registry import ToolRegistry
from tools.video.svg_short_renderer import (
    SvgShortRenderer,
    build_svg_short_props,
    validate_episode_static,
)

REMOTION_ROOT = REPO_ROOT / "remotion-composer"


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_gate1_allows_svg_xmlns_and_comments_but_blocks_clocks_random_and_remote_urls(
    tmp_path: Path,
) -> None:
    episode_dir = tmp_path / "svg_episode"
    _write(
        episode_dir / "scenes.tsx",
        """
import React from "react";
import type { SvgSceneMap } from "@svg-kit/host";

// never use @keyframes or Math.random()
export const s01: React.FC<any> = () => (
  <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink">
    <rect width={10} height={10} />
  </svg>
);

export const SCENES: SvgSceneMap = { s01 };
""",
    )
    timeline = [{"id": "s01", "start_sec": 0.0, "duration_sec": 1.0}]
    violations = validate_episode_static(episode_dir, timeline)
    assert violations == []

    _write(
        episode_dir / "bad.tsx",
        """
export const Bad: React.FC<any> = () => {
  setTimeout(() => {}, 10);
  const x = Math.random();
  const url = "https://cdn.example.com/pic.png";
  return <div style={{ animation: "spin 1s", transition: "all 0.3s" }}><animateTransform /></div>;
};
""",
    )
    violations2 = validate_episode_static(episode_dir, timeline)
    assert any("bad.tsx" in v for v in violations2)
    assert any("setTimeout" in v for v in violations2)
    assert any("Math.random" in v for v in violations2)
    assert any("https://" in v or "cdn.example.com" in v for v in violations2)
    assert any("animateTransform" in v for v in violations2)
    assert any("animation" in v for v in violations2)
    assert any("transition" in v for v in violations2)


def test_gate1_supports_multifile_scene_reexports_and_catches_missing_timeline_scene_id(
    tmp_path: Path,
) -> None:
    episode_dir = tmp_path / "svg_episode"
    _write(
        episode_dir / "scenes" / "s01.tsx",
        """
import React from "react";
export const s01: React.FC<any> = () => <svg />;
""",
    )
    _write(
        episode_dir / "scenes" / "s02.tsx",
        """
import React from "react";
export const s02: React.FC<any> = () => <svg />;
""",
    )
    _write(
        episode_dir / "scenes.tsx",
        """
import { s01 } from "./scenes/s01";
import { s02 } from "./scenes/s02";
import type { SvgSceneMap } from "@svg-kit/host";

export const SCENES: SvgSceneMap = { s01, s02 };
""",
    )

    timeline_ok = [
        {"id": "s01", "start_sec": 0.0, "duration_sec": 1.0},
        {"id": "s02", "start_sec": 1.0, "duration_sec": 1.0},
    ]
    assert validate_episode_static(episode_dir, timeline_ok) == []

    timeline_missing = [{"id": "s03", "start_sec": 0.0, "duration_sec": 1.0}]
    violations = validate_episode_static(episode_dir, timeline_missing)
    assert any("s03" in v for v in violations)

    timeline_missing_backdrop = [
        {"id": "s01", "start_sec": 0.0, "duration_sec": 1.0, "backdrop_svg": "traced/missing.svg"}
    ]
    violations2 = validate_episode_static(episode_dir, timeline_missing_backdrop)
    assert any("missing.svg" in v for v in violations2)


def test_gate2_real_tsc_catches_bad_kit_prop_and_cleans_up_staging(tmp_path: Path) -> None:
    episode_dir = tmp_path / "svg_episode"
    _write(
        episode_dir / "scenes.tsx",
        """
import React from "react";
import { IllustrationTag } from "@svg-kit/tv/cast/Silhouette";
import type { SvgSceneMap, SvgSceneProps } from "@svg-kit/host";

export const s01: React.FC<SvgSceneProps> = () => (
  <IllustrationTag wrongProp={123} />
);

export const SCENES: SvgSceneMap = { s01 };
""",
    )
    timeline = [{"id": "s01", "start_sec": 0.0, "duration_sec": 1.0}]

    staged_before = list((REMOTION_ROOT / "projects").glob("_svg_stage_*")) if (
        REMOTION_ROOT / "projects"
    ).exists() else []
    staging_before = list((REMOTION_ROOT / "public" / "_staging").glob("*")) if (
        REMOTION_ROOT / "public" / "_staging"
    ).exists() else []

    tool = SvgShortRenderer()
    result = tool.execute(
        {
            "mode": "still_sheet",
            "episode_dir": str(episode_dir),
            "timeline": timeline,
            "output_path": str(tmp_path / "contact_sheet.png"),
            "work_dir": str(tmp_path / "work"),
        }
    )

    assert result.success is False
    assert "wrongProp" in result.error
    assert "scenes.tsx" in result.error
    # The error must point the agent at the real episode file it can edit,
    # not the deleted staging path (tsc prints a cwd-relative, forward-slash
    # path like "projects/_svg_stage_<hex>/episode/scenes.tsx", which must be
    # remapped back to episode_dir).
    assert str(episode_dir) in result.error or episode_dir.as_posix() in result.error
    assert "_svg_stage_" not in result.error

    staged_after = list((REMOTION_ROOT / "projects").glob("_svg_stage_*")) if (
        REMOTION_ROOT / "projects"
    ).exists() else []
    staging_after = list((REMOTION_ROOT / "public" / "_staging").glob("*")) if (
        REMOTION_ROOT / "public" / "_staging"
    ).exists() else []
    assert staged_after == staged_before
    assert staging_after == staging_before
    assert not (tmp_path / "work" / "_remotion_tmp").exists()


def test_gate2_real_tsc_passes_valid_multifile_episode_and_mocked_still_sheet_stitches_grid(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    episode_dir = tmp_path / "svg_episode"
    _write(
        episode_dir / "scenes" / "s01.tsx",
        """
import React from "react";
import { IllustrationTag } from "@svg-kit/tv/cast/Silhouette";
import { Layer } from "@svg-kit/core";
import type { SvgSceneProps } from "@svg-kit/host";

export const s01: React.FC<SvgSceneProps> = () => (
  <Layer>
    <IllustrationTag />
  </Layer>
);
""",
    )
    _write(
        episode_dir / "scenes" / "s02.tsx",
        """
import React from "react";
import { mouthAt } from "@svg-kit/tv/talk";
import { TracedSvg } from "@svg-kit/host";
import type { SvgSceneProps } from "@svg-kit/host";

export const s02: React.FC<SvgSceneProps> = ({ t, wordTuples }) => {
  const mouth = mouthAt(t, wordTuples);
  return (
    <svg viewBox="0 0 1080 1920">
      <TracedSvg file="traced/bg.svg" />
      <text x={540} y={960}>{mouth}</text>
    </svg>
  );
};
""",
    )
    _write(
        episode_dir / "scenes.tsx",
        """
import { s01 } from "./scenes/s01";
import { s02 } from "./scenes/s02";
import type { SvgSceneMap } from "@svg-kit/host";

export const SCENES: SvgSceneMap = { s01, s02 };
""",
    )
    (episode_dir / "traced").mkdir(parents=True, exist_ok=True)
    (episode_dir / "traced" / "bg.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"></svg>', encoding="utf-8"
    )

    timeline = [
        {"id": "s01", "start_sec": 0.0, "duration_sec": 1.0},
        {"id": "s02", "start_sec": 1.0, "duration_sec": 1.0, "backdrop_svg": "traced/bg.svg"},
    ]

    from PIL import Image

    real_run = subprocess.run

    def fake_run(cmd, cwd=None, env=None, check=None, capture_output=None, text=None, **kwargs):
        cmd_list = list(cmd)
        if "still" in cmd_list:
            out_idx = cmd_list.index("still") + 3
            out_path = Path(cmd_list[out_idx])
            out_path.parent.mkdir(parents=True, exist_ok=True)
            img = Image.new("RGB", (1080, 1920), (120, 60, 200))
            for y in range(0, 1920, 4):
                for x in range(0, 1080, 4):
                    img.putpixel((x, y), (255, 255, 255))
            img.save(out_path)
            return subprocess.CompletedProcess(cmd_list, 0, "", "")
        return real_run(
            cmd, cwd=cwd, env=env, check=check, capture_output=capture_output, text=text, **kwargs
        )

    monkeypatch.setattr("subprocess.run", fake_run)

    output_path = tmp_path / "contact_sheet.png"
    tool = SvgShortRenderer()
    result = tool.execute(
        {
            "mode": "still_sheet",
            "episode_dir": str(episode_dir),
            "timeline": timeline,
            "output_path": str(output_path),
            "work_dir": str(tmp_path / "work"),
        }
    )

    assert result.success is True, result.error
    assert output_path.is_file()

    staged_after = list((REMOTION_ROOT / "projects").glob("_svg_stage_*"))
    staging_after = list((REMOTION_ROOT / "public" / "_staging").glob("*"))
    assert staged_after == []
    assert staging_after == []
    assert not (tmp_path / "work" / "_remotion_tmp").exists()


def test_gate1_rejects_clock_driven_animation_and_foreignobject_inside_traced_svg(
    tmp_path: Path,
) -> None:
    episode_dir = tmp_path / "svg_episode"
    _write(
        episode_dir / "scenes.tsx",
        """
import React from "react";
import type { SvgSceneMap } from "@svg-kit/host";

export const s01: React.FC<any> = () => <svg />;

export const SCENES: SvgSceneMap = { s01 };
""",
    )
    _write(
        episode_dir / "traced" / "bad.svg",
        """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">
  <style>@keyframes spin { from { transform: rotate(0deg); } }</style>
  <rect width="10" height="10" style="animation: spin 1s infinite;" />
  <animate attributeName="x" from="0" to="10" dur="1s" repeatCount="indefinite" />
  <foreignObject width="10" height="10"><div>html</div></foreignObject>
</svg>
""",
    )
    timeline = [{"id": "s01", "start_sec": 0.0, "duration_sec": 1.0, "backdrop_svg": "traced/bad.svg"}]

    violations = validate_episode_static(episode_dir, timeline)
    assert any("bad.svg" in v and "keyframes" in v.lower() for v in violations)
    assert any("bad.svg" in v and "animation" in v.lower() for v in violations)
    assert any("bad.svg" in v and "animate" in v.lower() for v in violations)
    assert any("bad.svg" in v and "foreignobject" in v.lower() for v in violations)


def test_gate3_rejects_black_scene_even_with_safezone_guides_composited(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    episode_dir = tmp_path / "svg_episode"
    _write(
        episode_dir / "scenes.tsx",
        """
import React from "react";
import type { SvgSceneMap } from "@svg-kit/host";

export const s01: React.FC<any> = () => <svg />;

export const SCENES: SvgSceneMap = { s01 };
""",
    )
    timeline = [{"id": "s01", "start_sec": 0.0, "duration_sec": 1.0}]

    from PIL import Image, ImageDraw

    def fake_run(cmd, cwd=None, env=None, check=None, capture_output=None, text=None, **kwargs):
        cmd_list = list(cmd)
        if "still" in cmd_list:
            out_idx = cmd_list.index("still") + 3
            out_path = Path(cmd_list[out_idx])
            out_path.parent.mkdir(parents=True, exist_ok=True)
            # All-black scene content with real SafeZones guide bands composited
            # on top (matches what SvgShortHost's <SafeZones show /> draws:
            # top 220px, bottom 420px, right 160px bands at ~50% red alpha).
            img = Image.new("RGB", (1080, 1920), (0, 0, 0))
            draw = ImageDraw.Draw(img)
            draw.rectangle([0, 0, 1080, 220], fill=(127, 0, 0))
            draw.rectangle([0, 1500, 1080, 1920], fill=(127, 0, 0))
            draw.rectangle([920, 220, 1080, 1500], fill=(127, 0, 0))
            img.save(out_path)
        return subprocess.CompletedProcess(cmd_list, 0, "", "")

    monkeypatch.setattr("subprocess.run", fake_run)

    tool = SvgShortRenderer()
    result = tool.execute(
        {
            "mode": "still_sheet",
            "episode_dir": str(episode_dir),
            "timeline": timeline,
            "output_path": str(tmp_path / "contact_sheet.png"),
            "work_dir": str(tmp_path / "work"),
        }
    )

    assert result.success is False
    assert "black" in result.error.lower() or "flat" in result.error.lower()


def test_tool_registry_discovers_svg_short_renderer() -> None:
    registry = ToolRegistry()
    discovered = registry.discover("tools")
    assert "svg_short_renderer" in discovered

    tool = registry.get("svg_short_renderer")
    assert isinstance(tool, SvgShortRenderer)
    assert tool.capability == "video_post"


def test_page_break_reaches_remotion_only_when_asked() -> None:
    props = build_svg_short_props(
        timeline=[{"id": "s01", "start_sec": 0, "duration_sec": 2}],
        words=[
            {"word": "a", "start_sec": 0, "end_sec": 1, "page_break_after": True},
            {"word": "b", "start_sec": 1, "end_sec": 2},
        ],
    )
    assert props["words"] == [
        {"word": "a", "startMs": 0, "endMs": 1000, "pageBreakAfter": True},
        {"word": "b", "startMs": 1000, "endMs": 2000},
    ]
