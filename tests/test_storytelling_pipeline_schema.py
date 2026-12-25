"""Schema, tool-wiring, and stage-director skill tests for the storytelling-shorts pipeline."""

from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

import pytest

from lib.pipeline_loader import (
    get_required_tools,
    get_stage_human_approval_default,
    get_stage_order,
    get_stage_skill,
    get_stage_tools,
    load_pipeline,
    pipeline_supports_reference_input,
)
from schemas.artifacts import validate_artifact
from tools.tool_registry import registry

REPO_ROOT = Path(__file__).resolve().parent.parent
PIPELINE_NAME = "storytelling-shorts"
SKILLS_DIR = REPO_ROOT / "skills" / "pipelines" / PIPELINE_NAME

EXPECTED_STAGES = [
    "idea",
    "script",
    "scene_plan",
    "assets",
    "edit",
    "compose",
    "review",
    "publish",
]

EXPECTED_DIRECTOR_FILES = {
    "idea": "idea-director.md",
    "script": "script-director.md",
    "scene_plan": "scene-plan-director.md",
    "assets": "assets-director.md",
    "edit": "edit-director.md",
    "compose": "compose-director.md",
    "review": "review-director.md",
    "publish": "publish-director.md",
}

FORBIDDEN_PAID_CLOUD_TOOLS = {
    "openai_tts",
    "inworld_tts",
    "kling_tts",
    "tts_selector",
    "video_selector",
    "image_selector",
}


def test_storytelling_manifest_loads_and_validates() -> None:
    manifest = load_pipeline(PIPELINE_NAME)
    assert manifest["name"] == PIPELINE_NAME
    assert manifest["stability"] == "beta"
    assert manifest["orchestration"]["budget_default_usd"] == 0.0
    assert manifest["orchestration"]["max_wall_time_minutes"] == 30
    assert manifest["extensions"]["custom_tools"] is True
    assert pipeline_supports_reference_input(manifest) is True

    mode_names = [m["name"] for m in manifest.get("production_modes", [])]
    assert "cartoon-3d" in mode_names
    assert "hybrid-2d" in mode_names
    assert "svg-2d" in mode_names


def test_no_mode_forces_voicestudio_on_a_machine_without_it() -> None:
    manifest = load_pipeline(PIPELINE_NAME)
    voices = {"voicestudio_tts", "elevenlabs_tts"}
    for mode in manifest["production_modes"]:
        assert voices <= set(mode["optional_tools"]), mode["name"]
        assert not voices & set(mode["required_tools"]), mode["name"]
    scene_plan = next(s for s in manifest["stages"] if s["name"] == "scene_plan")
    assert not voices & set(scene_plan.get("required_tools", []))


def test_storytelling_manifest_stage_order_and_approval_gates() -> None:
    manifest = load_pipeline(PIPELINE_NAME)
    assert get_stage_order(manifest) == EXPECTED_STAGES

    expected_approvals = {
        "idea": True,
        "script": True,
        "scene_plan": True,
        "assets": True,
        "edit": False,
        "compose": False,
        "review": False,
        "publish": True,
    }
    for stage, expected in expected_approvals.items():
        assert get_stage_human_approval_default(manifest, stage) is expected


def test_storytelling_manifest_no_duplicate_artifact_production() -> None:
    manifest = load_pipeline(PIPELINE_NAME)
    produced_by_stage = {
        s["name"]: s.get("produces", []) for s in manifest["stages"]
    }
    assert produced_by_stage["compose"] == ["render_report"]
    assert produced_by_stage["review"] == ["final_review", "video_metadata"]
    assert produced_by_stage["publish"] == ["publish_log"]

    counts = Counter(
        artifact
        for artifacts in produced_by_stage.values()
        for artifact in artifacts
    )
    duplicates = {a: c for a, c in counts.items() if c > 1}
    assert not duplicates, f"Duplicate artifact production across stages: {duplicates}"


def test_storytelling_manifest_tools_declared_and_registered() -> None:
    manifest = load_pipeline(PIPELINE_NAME)
    registry.discover()

    assert "hook_scorer" in get_stage_tools(manifest, "script")
    assert {"voicestudio_tts", "elevenlabs_tts"}.issubset(get_stage_tools(manifest, "scene_plan"))
    assert {"muse2api_image", "muse2api_video"}.issubset(
        get_stage_tools(manifest, "assets")
    )
    assert "cartoon3d_renderer" in get_stage_tools(manifest, "edit")
    assert {"short_audio_mixer", "story_short_renderer"}.issubset(
        get_stage_tools(manifest, "compose")
    )
    assert {"title_scorer", "muse2api_image", "thumbnail_compositor"}.issubset(
        get_stage_tools(manifest, "publish")
    )
    assert {"image_to_svg", "svg_short_renderer"}.issubset(get_stage_tools(manifest, "assets"))
    assert "svg_short_renderer" in get_stage_tools(manifest, "edit")
    assert "svg_short_renderer" in get_stage_tools(manifest, "compose")

    all_declared = set(get_required_tools(manifest))
    for stage in EXPECTED_STAGES:
        all_declared.update(get_stage_tools(manifest, stage))

    assert not (all_declared & FORBIDDEN_PAID_CLOUD_TOOLS)
    for tool_name in sorted(all_declared):
        assert registry.get(tool_name) is not None, (
            f"Declared tool {tool_name!r} is missing from ToolRegistry"
        )


@pytest.mark.parametrize("stage", EXPECTED_STAGES)
def test_stage_skill_files_exist_and_match_manifest(stage: str) -> None:
    manifest = load_pipeline(PIPELINE_NAME)
    expected_file = EXPECTED_DIRECTOR_FILES[stage]
    expected_skill_ref = f"pipelines/{PIPELINE_NAME}/{expected_file[:-3]}"

    assert get_stage_skill(manifest, stage) == expected_skill_ref
    skill_path = SKILLS_DIR / expected_file
    assert skill_path.is_file(), f"Missing director skill: {skill_path}"
    content = skill_path.read_text(encoding="utf-8").strip()
    assert len(content) > 100, f"Director skill {skill_path} is too short / empty"


def test_director_skills_contain_required_contracts() -> None:
    contents = {
        stage: (SKILLS_DIR / filename).read_text(encoding="utf-8")
        for stage, filename in EXPECTED_DIRECTOR_FILES.items()
    }

    # idea-director
    for token in (
        "render_runtime",
        "hyperframes",
        "Present both",
        "render_runtime_selection",
        "composition_mode",
        "templated",
        "visual_mode_selection",
        "cartoon-3d",
        "hybrid-2d",
        "svg-2d",
        "voicestudio_tts",
    ):
        assert token in contents["idea"], f"idea-director.md missing {token!r}"

    # script-director
    for token in ("hook_scorer", "hook_selection", "45–90"):
        assert token in contents["script"], f"script-director.md missing {token!r}"

    # scene-plan-director
    for token in (
        "voicestudio_tts",
        "elevenlabs_tts",
        "eleven_v4",
        "with_timestamps",
        "voice_id",
        "credit",
        "flush-memory",
        "faster-whisper",
        "vi_alignment",
        "10–16",
        "English",
        "hybrid-2d",
        "svg-2d",
        "svg_short_renderer",
    ):
        assert token in contents["scene_plan"], (
            f"scene-plan-director.md missing {token!r}"
        )

    # assets-director
    for token in (
        "C3DSceneSpec",
        "Character Sheet",
        "muse2api_image",
        "muse2api_video",
        "<= 2",
        "English",
        "svg-2d",
        "image_to_svg",
        "svg_short_renderer",
        "svg_contact_sheet.png",
    ):
        assert token in contents["assets"], f"assets-director.md missing {token!r}"

    # edit-director
    for token in (
        "cartoon3d_renderer",
        "render_scene",
        "REMOTION_TMP",
        "swangle",
        "render_runtime_selection",
        "svg-2d",
        "svg_short_renderer",
    ):
        assert token in contents["edit"], f"edit-director.md missing {token!r}"

    # compose-director
    for token in (
        "render_runtime",
        "HyperFrames",
        "short_audio_mixer",
        "48kHz",
        "final_mix.m4a",
        "StoryShort916",
        "concat_scenes",
        "concat_scenes_safe",
        "final.mp4",
        "svg-2d",
        "svg_short_renderer",
    ):
        assert token in contents["compose"], f"compose-director.md missing {token!r}"

    # review-director
    for token in (
        "ffprobe",
        "1080x1920",
        "30fps",
        "48kHz",
        "video_metadata",
        "metadata.json",
    ):
        assert token in contents["review"], f"review-director.md missing {token!r}"

    # publish-director
    for token in (
        "youtube-packaging.md",
        "title_scorer",
        "thumbnail_compositor",
        "title_selection",
    ):
        assert token in contents["publish"], f"publish-director.md missing {token!r}"


def test_skills_index_registers_storytelling_and_cartoon3d() -> None:
    index_text = (REPO_ROOT / "skills" / "INDEX.md").read_text(encoding="utf-8")
    assert "cartoon-3d/SKILL.md" in index_text
    assert "pipelines/storytelling-shorts/" in index_text
    assert "svg-2d/SKILL.md" in index_text


TV_KIT = REPO_ROOT / "remotion-composer" / "src" / "svg" / "tv"


def test_svg_2d_scene_plan_example_fits_schema_and_library() -> None:
    director = (SKILLS_DIR / "scene-plan-director.md").read_text(encoding="utf-8")
    plan = json.loads(re.search(r"```json\n(.*?)```", director, re.S).group(1))
    validate_artifact("scene_plan", plan)

    shots = plan["metadata"]["svg_2d"]
    assert set(shots) == {scene["id"] for scene in plan["scenes"]}
    for shot in shots.values():
        assert set(shot) == {"set", "light", "size", "cast", "speaker"}
        assert (TV_KIT / "sets" / f"{shot['set']}.tsx").is_file()
        assert shot["light"] in {"day", "sunset", "night-rain"}
        assert shot["size"] in {"wide", "medium", "close"}
        for name in shot["cast"]:
            assert name in {"man", "woman", "child"} or (TV_KIT / "cast" / f"{name}.tsx").is_file()
        assert shot["speaker"] is None or shot["speaker"] in shot["cast"]
    speaking = [shot["speaker"] is not None for shot in shots.values()]
    assert any(speaking) and not all(speaking)


def test_svg_2d_is_offered_for_character_stories() -> None:
    idea = (SKILLS_DIR / "idea-director.md").read_text(encoding="utf-8")
    offer = next(line for line in idea.splitlines() if line.startswith("- **`svg-2d`"))
    assert "Hoạt hình 2D" in offer
    mode = next(m for m in load_pipeline(PIPELINE_NAME)["production_modes"] if m["name"] == "svg-2d")
    analyst = (REPO_ROOT / "skills" / "meta" / "video-reference-analyst.md").read_text(encoding="utf-8")
    hint = next(line for line in analyst.splitlines() if line.strip().startswith('- `"svg-2d"`'))
    for text in (offer, " ".join(mode["best_for"]), hint):
        assert "character" in text
        assert not re.search(r"science|infographic|chart|what if", text, re.I), text


def test_svg_2d_thumbnail_comes_from_the_episode() -> None:
    publish = (SKILLS_DIR / "publish-director.md").read_text(encoding="utf-8")
    assert "svg-2d" in publish and "captions_enabled" in publish
    assert "svg_short_renderer" in get_stage_tools(load_pipeline(PIPELINE_NAME), "publish")


def test_every_svg_2d_route_to_the_final_video_sets_the_loudness() -> None:
    text = (REPO_ROOT / "skills/pipelines/storytelling-shorts/compose-director.md").read_text(encoding="utf-8")
    routes = [line for line in text.splitlines() if "**`svg-2d`:**" in line and "final.mp4" in line]
    assert len(routes) == 2
    for route in routes:
        assert "finalize.py" in route, route
