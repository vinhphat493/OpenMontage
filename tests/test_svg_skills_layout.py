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
