"""Tests for tools.analysis.blueprint_enricher."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

import pytest

from schemas.artifacts import validate_artifact
from tools.analysis.blueprint_enricher import BlueprintEnricher, classify_speech_ratio
from tools.analysis.transcriber import Transcriber
from tools.analysis.video_analyzer import VideoAnalyzer
from tools.base_tool import ToolResult


@pytest.mark.parametrize(
    ("ratio", "expected"),
    [
        (0.0, "cooking-asmr"),
        (0.099, "cooking-asmr"),
        (0.10, "ask_user"),
        (0.22, "ask_user"),
        (0.35, "ask_user"),
        (0.351, "storytelling-shorts"),
    ],
)
def test_classify_speech_ratio_three_bands(ratio: float, expected: str) -> None:
    assert classify_speech_ratio(ratio) == expected


def test_blueprint_enricher_wraps_video_analyzer_and_caches_valid_brief(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    captured_inputs: dict = {}

    def fake_execute(self, inputs: dict) -> ToolResult:
        captured_inputs.update(inputs)
        out_dir = Path(inputs["output_dir"])
        kf_dir = out_dir / "keyframes"
        kf_dir.mkdir(parents=True, exist_ok=True)
        kf_path = kf_dir / "frame_001.jpg"
        kf_path.write_bytes(b"fake-jpg")

        brief = {
            "version": "1.0",
            "source": {
                "type": "shorts",
                "url": inputs["source"],
                "title": "Pho Bo ASMR",
                "duration_seconds": 20.0,
            },
            "content_analysis": {
                "summary": "Cooking pho bo quickly.",
                "topics": ["cooking", "pho"],
                "target_audience": "food lovers",
            },
            "structure_analysis": {
                "total_scenes": 3,
                "scenes": [
                    {
                        "scene_index": 0,
                        "start_time": 0.0,
                        "end_time": 4.5,
                        "description": "Hook shot",
                    },
                    {
                        "scene_index": 1,
                        "start_time": 4.5,
                        "end_time": 12.0,
                        "description": "Simmering broth",
                    },
                    {
                        "scene_index": 2,
                        "start_time": 12.0,
                        "end_time": 20.0,
                        "description": "Plating bowl",
                    },
                ],
                "pacing_profile": {
                    "avg_scene_duration_seconds": 6.67,
                    "pacing_style": "dynamic_social",
                },
            },
            "style_profile": {
                "audio_energy_profile": {
                    "recommended_offset": 1.25,
                    "has_energy_data": True,
                }
            },
            "narration_transcript": {
                "full_text": "Day la cach nau pho bo.",
                "segments": [
                    {"start": 0.5, "end": 4.5, "text": "Day la cach"},
                    {"start": 6.0, "end": 12.0, "text": "nau pho bo."},
                ],
                "language": "vi",
                "word_count": 6,
            },
            "keyframes": [
                {
                    "timestamp": 0.5,
                    "scene_index": 0,
                    "path": str(kf_path).replace("/", "\\"),
                    "description": "",
                }
            ],
        }
        return ToolResult(success=True, data=brief, artifacts=[str(out_dir / "video_analysis_brief.json")])

    monkeypatch.setattr(VideoAnalyzer, "execute", fake_execute)

    tool = BlueprintEnricher()
    result = tool.execute(
        {
            "source": "https://www.youtube.com/shorts/demo123",
            "slug": "pho-bo-ref",
            "analysis_depth": "standard",
            "max_keyframes": 12,
            "blueprints_root": str(tmp_path),
        }
    )

    assert result.success is True
    assert captured_inputs["output_dir"] == str(tmp_path / "pho-bo-ref")
    assert captured_inputs["analysis_depth"] == "standard"
    assert captured_inputs["max_keyframes"] == 12

    cached_path = tmp_path / "pho-bo-ref" / "video_analysis_brief.json"
    assert cached_path.exists()

    cached = json.loads(cached_path.read_text(encoding="utf-8"))
    validate_artifact("video_analysis_brief", cached)

    meta = cached["metadata"]
    for key in (
        "blueprint_slug",
        "cut_timestamps",
        "scene_durations",
        "audio_energy_peaks",
        "speech_ratio",
        "routing_decision",
        "text_timing",
        "ideas_backlog_path",
    ):
        assert key in meta, f"missing metadata key: {key}"

    assert meta["blueprint_slug"] == "pho-bo-ref"
    assert meta["cut_timestamps"] == [0.0, 4.5, 12.0]
    assert meta["scene_durations"] == [4.5, 7.5, 8.0]
    assert meta["audio_energy_peaks"] == [1.25]
    # 4.0s + 6.0s = 10.0s speaking over 20.0s total -> 0.5 -> storytelling-shorts
    assert meta["speech_ratio"] == pytest.approx(0.5, abs=1e-4)
    assert meta["routing_decision"] == "storytelling-shorts"
    assert meta["text_timing"]["has_on_screen_text"] is None
    assert "\\" not in meta["ideas_backlog_path"]
    assert "\\" not in cached["keyframes"][0]["path"]
    for artifact in result.artifacts:
        assert "\\" not in artifact


def test_blueprint_enricher_blocked_url_returns_5_step_blocker(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    def fake_execute(self, inputs: dict) -> ToolResult:
        return ToolResult(
            success=False,
            error="ERROR: [facebook] Login required to download this reel",
        )

    monkeypatch.setattr(VideoAnalyzer, "execute", fake_execute)

    tool = BlueprintEnricher()
    result = tool.execute(
        {
            "source": "https://www.facebook.com/reel/123456789/",
            "slug": "fb-blocked-reel",
            "blueprints_root": str(tmp_path),
        }
    )

    assert result.success is False
    err = result.error or ""
    assert ".mp4" in err.lower()
    for step in ("1.", "2.", "3.", "4.", "5."):
        assert step in err


def _enrich_local_file(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> tuple[str, ToolResult]:
    video = tmp_path / "ref.mp4"
    video.write_bytes(b"fake-mp4")
    monkeypatch.setattr(VideoAnalyzer, "_get_duration", lambda self, path: 20.0)
    result = BlueprintEnricher().execute(
        {
            "source": str(video),
            "slug": "local-ref",
            "analysis_depth": "transcript_only",
            "blueprints_root": str(tmp_path / "blueprints"),
        }
    )
    return str(video), result


def test_local_file_is_transcribed_and_routed_by_its_speech(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    transcribed_paths: list[str] = []

    def fake_transcribe(self, inputs: dict) -> ToolResult:
        transcribed_paths.append(inputs["input_path"])
        return ToolResult(
            success=True,
            data={
                "segments": [
                    {"start": 0.0, "end": 6.0, "text": "Ngay xua"},
                    {"start": 8.0, "end": 12.0, "text": "co mot cau be."},
                ],
                "language": "vi",
            },
        )

    monkeypatch.setattr(Transcriber, "execute", fake_transcribe)

    video, result = _enrich_local_file(tmp_path, monkeypatch)

    assert result.success is True
    assert transcribed_paths == [video]
    assert result.data["narration_transcript"]["full_text"] == "Ngay xua co mot cau be."
    # 6.0s + 4.0s = 10.0s speaking over 20.0s total
    assert result.data["metadata"]["speech_ratio"] == pytest.approx(0.5, abs=1e-4)
    assert result.data["metadata"]["routing_decision"] == "storytelling-shorts"


def test_local_file_without_audio_track_does_not_crash(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    def fake_transcribe(self, inputs: dict) -> ToolResult:
        # What the real Transcriber raises for a video that has no audio stream.
        raise subprocess.CalledProcessError(1, "ffmpeg")

    monkeypatch.setattr(Transcriber, "execute", fake_transcribe)

    _, result = _enrich_local_file(tmp_path, monkeypatch)

    assert result.success is True
    assert "narration_transcript" not in result.data
    assert result.data["metadata"]["speech_ratio"] == 0.0
    steps_failed = result.data["_analysis_meta"]["steps_failed"]
    assert any(step.startswith("transcript_whisper:") for step in steps_failed)


def test_local_file_records_why_the_transcriber_failed(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(
        Transcriber,
        "execute",
        lambda self, inputs: ToolResult(success=False, error="faster-whisper is not installed"),
    )

    _, result = _enrich_local_file(tmp_path, monkeypatch)

    assert result.success is True
    assert result.data["_analysis_meta"]["steps_failed"] == [
        "transcript_whisper: faster-whisper is not installed"
    ]
