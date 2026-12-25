"""`/lo-video`: the monthly batch guide says what the approved design decided, and private files stay out of git."""

from __future__ import annotations

import subprocess
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent
COMMAND = REPO_ROOT / ".claude" / "commands" / "lo-video.md"
DIRECTOR = REPO_ROOT / "skills" / "pipelines" / "storytelling-shorts" / "batch-director.md"
PRIVATE_DIRS = ["batches", "assets/bgm/cuu-ho", "assets/bgm/hang-khong"]


def _git(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(["git", *args], cwd=REPO_ROOT, capture_output=True, text=True)


def test_command_points_at_the_batch_director():
    text = COMMAND.read_text(encoding="utf-8")
    assert text.startswith("---\ndescription: ")
    assert "$ARGUMENTS" in text
    assert "skills/pipelines/storytelling-shorts/batch-director.md" in text


def test_beginner_command_offers_one_video_or_many():
    text = (REPO_ROOT / ".claude" / "commands" / "batdau.md").read_text(encoding="utf-8")
    first_question = text.split("## 1.")[1].split("## 2.")[0]
    assert "Một video" in first_question
    assert "Nhiều video" in first_question
    assert "skills/pipelines/storytelling-shorts/batch-director.md" in first_question


def test_index_lists_the_batch_director():
    index = (REPO_ROOT / "skills" / "INDEX.md").read_text(encoding="utf-8")
    assert "pipelines/storytelling-shorts/batch-director.md" in index


@pytest.mark.parametrize(
    "status",
    ["chờ duyệt đề tài", "chờ duyệt kịch bản", "đã duyệt", "đang làm", "chờ xem", "xong", "hỏng"],
)
def test_director_names_every_status(status):
    assert f"`{status}`" in DIRECTOR.read_text(encoding="utf-8")


@pytest.mark.parametrize(
    "decision",
    [
        "last30days",
        "yt-viral",
        "yt-plan",
        "approval_policy",
        "metadata.batch",
        "LIBRARY.md",
        "freezedetect",
        "blackdetect",
        "voice_provider",
        "không ghi đè",
    ],
)
def test_director_covers_the_decision(decision):
    assert decision in DIRECTOR.read_text(encoding="utf-8")


@pytest.mark.parametrize("folder", PRIVATE_DIRS)
def test_unpublished_scripts_and_music_stay_out_of_git(folder):
    name = "x.md" if folder == "batches" else "x.wav"
    assert _git("check-ignore", "-q", f"{folder}/{name}").returncode == 0, f"{folder} is not in .gitignore"
    tracked = _git("ls-files", folder)
    assert tracked.returncode == 0
    assert tracked.stdout == ""
