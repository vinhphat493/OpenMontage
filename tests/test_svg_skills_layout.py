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

    studio_skill = (ROOT / ".agents" / "skills" / "svg-video-studio" / "SKILL.md").read_text(encoding="utf-8")
    assert "@svg-kit/" in studio_skill
    assert "SvgShortHost" in studio_skill
    assert "voicestudio_tts" in studio_skill
    assert "audio-elevenlabs.md" not in studio_skill
    assert (ROOT / ".agents" / "skills" / "svg-video-studio" / "scripts" / "make_sfx.py").is_file()
    assert (ROOT / ".agents" / "skills" / "svg-video-studio" / "scripts" / "finalize.py").is_file()
