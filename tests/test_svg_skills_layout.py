import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_svg_layer3_skills_exist_without_starter_bloat_and_match_claude_mirror() -> None:
    for skill in ("svg-video-studio", "svg-cooking-animation"):
        agents_dir = ROOT / ".agents" / "skills" / skill
        claude_dir = ROOT / ".claude" / "skills" / skill
        assert (agents_dir / "SKILL.md").is_file()
        assert (claude_dir / "SKILL.md").is_file()
        assert not (agents_dir / "templates" / "starter").exists()
        assert not (claude_dir / "templates" / "starter").exists()

        agents_files = {
            p.relative_to(agents_dir).as_posix(): p.read_bytes()
            for p in agents_dir.rglob("*")
            if p.is_file()
        }
        claude_files = {
            p.relative_to(claude_dir).as_posix(): p.read_bytes()
            for p in claude_dir.rglob("*")
            if p.is_file()
        }
        assert agents_files == claude_files

    studio_skill_path = ROOT / ".agents" / "skills" / "svg-video-studio" / "SKILL.md"
    studio_skill = studio_skill_path.read_text(encoding="utf-8")
    assert "@svg-kit/" in studio_skill
    assert "SvgShortHost" in studio_skill
    assert "voicestudio_tts" in studio_skill
    assert "audio-elevenlabs.md" not in studio_skill
    description = next(line for line in studio_skill.splitlines() if line.startswith("description:"))
    assert "characters" in description and "science" not in description
    for kept in ("@svg-kit/tv/", "skills/svg-2d/SKILL.md", "sources table", "Original characters only", "y 220"):
        assert kept in studio_skill, kept
    assert (ROOT / ".agents" / "skills" / "svg-video-studio" / "scripts" / "make_sfx.py").is_file()
    assert (ROOT / ".agents" / "skills" / "svg-video-studio" / "scripts" / "finalize.py").is_file()

    # Task 3 dropped templates/starter/ entirely; nothing in the vendored
    # skill (or its byte-for-byte mirror) should still point at it, at its
    # dropped tools, or at paid ElevenLabs voices.
    for skill_dir in (
        ROOT / ".agents" / "skills" / "svg-video-studio",
        ROOT / ".claude" / "skills" / "svg-video-studio",
    ):
        for md_path in skill_dir.rglob("*.md"):
            text = md_path.read_text(encoding="utf-8")
            assert "templates/starter" not in text, f"{md_path} still references templates/starter"
            assert "templates\\starter" not in text, f"{md_path} still references templates\\starter"
            assert "voice_check.py" not in text, f"{md_path} still references dropped voice_check.py"
            assert "ElevenLabs" not in text, f"{md_path} still references ElevenLabs"


# The first 2D kit was replaced by src/svg/tv/. Old plans and specs may still name it.
OLD_KIT = re.compile(
    r"@svg-kit/(\{|(rig|science|story|effects|captions|theme)\b)"
    r"|svg/(rig|science|story|effects|captions|theme|demos)\b|src/(kit|demos)/"
    r"|Svg(Science|Story|Character)Demo"
    r"|\b(mouthFromWords|mouthFromSyllables|CountUp|WhatIfTitle|ScaleBar|FlowArrow|SpaceBg|spinPos"
    r"|DayCounter|SilhouetteGrid|ImpactWord|Smear|poseAt|chestPoint|handAt|armIK|KID_BODY|ADULT_BODY)\b"
)


def test_nothing_points_at_the_old_svg_kit() -> None:
    listed = subprocess.run(["git", "ls-files", "-z"], cwd=ROOT, capture_output=True, check=True).stdout
    files = [ROOT / p for p in listed.decode("utf-8").split("\0") if p and not p.startswith("docs/superpowers/")]
    hits = [
        str(f.relative_to(ROOT))
        for f in files
        if f.is_file() and f != Path(__file__).resolve() and OLD_KIT.search(f.read_text("utf-8", "ignore"))
    ]
    assert files
    assert hits == []


def test_batdau_offers_the_tv_cartoon_look() -> None:
    text = (ROOT / ".claude" / "commands" / "batdau.md").read_text(encoding="utf-8")
    assert "Hoạt hình 2D" in text
    assert "SVG động" not in text


def test_finalize_keeps_the_video_ready_to_stream(tmp_path: Path) -> None:
    src, dst = tmp_path / "in.mp4", tmp_path / "out.mp4"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=s=64x64:d=4", "-f", "lavfi", "-i", "sine=d=4", "-shortest", str(src)],
        check=True,
    )
    script = ROOT / ".agents" / "skills" / "svg-video-studio" / "scripts" / "finalize.py"
    subprocess.run([sys.executable, str(script), str(src), str(dst)], check=True, capture_output=True)
    data = dst.read_bytes()
    assert data.index(b"moov") < data.index(b"mdat")


def test_every_guide_that_rules_on_real_people_knows_the_batch_rule() -> None:
    for path in (
        "skills/svg-2d/SKILL.md",
        "skills/pipelines/storytelling-shorts/scene-plan-director.md",
        "skills/pipelines/storytelling-shorts/review-director.md",
        ".agents/skills/svg-video-studio/SKILL.md",
    ):
        assert "metadata.batch" in (ROOT / path).read_text(encoding="utf-8"), path
