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


def test_beginner_command_uses_the_python_the_readme_installs_into():
    """README installs into .venv only; the machine's own `python` lacks the libraries, or does not exist."""
    text = (REPO_ROOT / ".claude" / "commands" / "batdau.md").read_text(encoding="utf-8")
    commands = [line.strip() for line in text.splitlines() if ' -c "from tools' in line]
    assert len(commands) == 2
    for command in commands:
        assert command.startswith("<python> -c")
    assert ".venv/Scripts/python.exe" in text
    assert ".venv/bin/python" in text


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


def _section(start: str, end: str) -> str:
    return DIRECTOR.read_text(encoding="utf-8").split(start)[1].split(end)[0]


def test_default_voice_is_the_one_set_on_this_machine():
    """README makes people set VOICESTUDIO_VOICE_VI; a voice name written into the brief would beat it."""
    idea = (DIRECTOR.parent / "idea-director.md").read_text(encoding="utf-8")
    assert "Default to `Quang-Toan`" not in idea
    assert "default_voice" in idea
    assert '`"Quang-Toan"`' not in _section("## 5.", "## 6.")


def test_first_approval_checks_the_voice_before_anyone_waits():
    first = _section("### Duyệt 1", "### Duyệt 2")
    for needed in ("check_ready", "ensure_clone_voice_profile", "voice_id"):
        assert needed in first


def test_second_approval_says_what_else_it_approves():
    second = _section("### Duyệt 2", "### Duyệt 3")
    assert "phần cảnh và hình" in second
    assert "tổng credit" in second
    scene_plan = (DIRECTOR.parent / "scene-plan-director.md").read_text(encoding="utf-8")
    assert "Duyệt 2" in scene_plan.split("**Credits first.**")[1].split("\n")[0]


def test_a_second_batch_of_a_month_can_be_resumed():
    assert "`/lo-video 2027-01-b`" in _section("## 1.", "## 2.")
    assert "-b" in COMMAND.read_text(encoding="utf-8")


def test_resume_covers_failed_and_returned_episodes():
    resume = _section("## 8.", "## 9.")
    assert "`hỏng`" in resume
    assert "`đang làm`" in _section("### Duyệt 3", "## 5.")
    assert "human_approved=True" in DIRECTOR.read_text(encoding="utf-8").split("## 9.")[1]


def test_readme_says_the_batch_needs_the_research_skills():
    rows = [line for line in (REPO_ROOT / "README.md").read_text(encoding="utf-8").splitlines() if line.startswith("| [last30days]") or line.startswith("| [yt-viral")]
    assert len(rows) == 2
    for row in rows:
        assert "/lo-video" in row
