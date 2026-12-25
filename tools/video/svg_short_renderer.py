"""3-Gate automated QA & renderer for svg-2d episodes (SvgShortHost, Remotion)."""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import time
import uuid
from pathlib import Path
from typing import Any

from lib.paths import REPO_ROOT
from tools.base_tool import (
    BaseTool,
    Determinism,
    ExecutionMode,
    ResourceProfile,
    RetryPolicy,
    ResumeSupport,
    ToolResult,
    ToolRuntime,
    ToolStability,
    ToolTier,
    format_tool_error,
)

COMPOSITION_ID = "SvgShortHost"

_LINE_COMMENT_RE = re.compile(r"(?<!:)//[^\n]*")
_BLOCK_COMMENT_RE = re.compile(r"/\*.*?\*/", re.DOTALL)

_ALLOWLISTED_URLS = ("http://www.w3.org/2000/svg", "http://www.w3.org/1999/xlink")

_BANNED_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("@keyframes", re.compile(r"@keyframes\b")),
    ("animation:", re.compile(r"\banimation\s*:")),
    ("transition:", re.compile(r"\btransition\s*:")),
    ("<animate", re.compile(r"<\s*animate(?:Transform|Motion)?\b")),
    ("timer function", re.compile(r"\b(?:setTimeout|setInterval|requestAnimationFrame)\s*\(")),
    ("Date.now()", re.compile(r"\bDate\.now\s*\(")),
    ("performance.now()", re.compile(r"\bperformance\.now\s*\(")),
    ("Math.random()", re.compile(r"\bMath\.random\s*\(")),
    ("fetch()", re.compile(r"\bfetch\s*\(")),
    ("XMLHttpRequest", re.compile(r"\bXMLHttpRequest\b")),
]

_SCRIPT_TAG_RE = re.compile(r"<script\b", re.IGNORECASE)
_FOREIGN_OBJECT_RE = re.compile(r"<foreignObject\b", re.IGNORECASE)
_PATH_TAG_RE = re.compile(rb"<path\b")


def _strip_comments_preserving_lines(text: str) -> str:
    def _blank_block(match: re.Match[str]) -> str:
        return "\n" * match.group(0).count("\n")

    text = _BLOCK_COMMENT_RE.sub(_blank_block, text)
    text = _LINE_COMMENT_RE.sub("", text)
    return text


def _url_allowlisted(url: str) -> bool:
    return any(url.startswith(allowed) for allowed in _ALLOWLISTED_URLS)


def _scan_tsx_for_banned_tokens(file_path: Path) -> list[str]:
    violations: list[str] = []
    raw = file_path.read_text(encoding="utf-8")
    stripped = _strip_comments_preserving_lines(raw)

    for line_no, line in enumerate(stripped.splitlines(), start=1):
        for label, pattern in _BANNED_PATTERNS:
            match = pattern.search(line)
            if match:
                violations.append(f"{file_path}:{line_no}: banned token {match.group(0)!r} found")

        for url_match in re.finditer(r"https?://[^\s\"'`)]+", line):
            url = url_match.group(0)
            if not _url_allowlisted(url):
                violations.append(f"{file_path}:{line_no}: banned remote URL {url!r} found")

    return violations


def _scan_svg_file(file_path: Path, max_svg_bytes: int) -> list[str]:
    violations: list[str] = []
    data = file_path.read_bytes()
    text = data.decode("utf-8", errors="replace")

    if _SCRIPT_TAG_RE.search(text):
        violations.append(f"{file_path}: contains <script> tag, not allowed")

    if _FOREIGN_OBJECT_RE.search(text):
        violations.append(f"{file_path}: contains <foreignObject> tag, not allowed")

    for label, pattern in _BANNED_PATTERNS:
        match = pattern.search(text)
        if match:
            violations.append(f"{file_path}: banned token {match.group(0)!r} found")

    for url_match in re.finditer(r"https?://[^\s\"'`)]+", text):
        url = url_match.group(0)
        if not _url_allowlisted(url):
            violations.append(f"{file_path}: banned remote URL {url!r} found")

    if len(data) > max_svg_bytes:
        violations.append(
            f"{file_path}: {len(data)} bytes exceeds max_svg_bytes ({max_svg_bytes})"
        )

    return violations


def _extract_scene_ids(scenes_tsx_path: Path) -> set[str]:
    text = scenes_tsx_path.read_text(encoding="utf-8")
    text = _strip_comments_preserving_lines(text)
    match = re.search(r"export\s+const\s+SCENES\s*:\s*SvgSceneMap\s*=\s*\{(.*?)\}", text, re.DOTALL)
    if not match:
        return set()

    body = match.group(1)
    ids: set[str] = set()
    # Explicit keys: s01: SceneOne  or  "s01": SceneOne
    for key_match in re.finditer(r"(?:\"([^\"]+)\"|([A-Za-z_$][\w$]*))\s*:", body):
        ids.add(key_match.group(1) or key_match.group(2))
    # Shorthand entries without a colon: s01, s02
    for token in body.split(","):
        token = token.strip()
        if token and ":" not in token and re.fullmatch(r"[A-Za-z_$][\w$]*", token):
            ids.add(token)
    return ids


def validate_episode_static(
    episode_dir: Path | str,
    timeline: list[dict[str, Any]],
    max_svg_bytes: int = 400_000,
) -> list[str]:
    """Gate 1: static determinism, safety, and timeline/scene-id contract scan."""
    episode_dir = Path(episode_dir)
    violations: list[str] = []

    scenes_tsx_path = episode_dir / "scenes.tsx"
    if not scenes_tsx_path.is_file():
        violations.append(f"{scenes_tsx_path}: scenes.tsx not found")
        return violations

    scene_ids = _extract_scene_ids(scenes_tsx_path)
    for item in timeline:
        scene_id = item.get("id")
        if scene_id not in scene_ids:
            violations.append(
                f"timeline references scene id {scene_id!r} not exported from SCENES in {scenes_tsx_path}"
            )
        backdrop = item.get("backdrop_svg")
        if backdrop:
            backdrop_path = episode_dir / backdrop
            if not backdrop_path.is_file():
                violations.append(f"timeline[{scene_id!r}] backdrop_svg not found: {backdrop_path}")

    for ts_file in episode_dir.rglob("*.ts*"):
        if ts_file.is_file():
            violations.extend(_scan_tsx_for_banned_tokens(ts_file))

    for svg_file in episode_dir.rglob("*.svg"):
        if svg_file.is_file():
            violations.extend(_scan_svg_file(svg_file, max_svg_bytes))

    return violations


def check_episode_typescript(staged_dir: Path, episode_dir: Path, remotion_dir: Path) -> list[str]:
    """Gate 2: run `npx tsc --noEmit` against the staged episode, remapping paths back to episode_dir."""
    tsconfig_path = staged_dir / "tsconfig.episode.json"
    npx_path = shutil.which("npx")
    if not npx_path:
        return ["npx executable not found on PATH; install Node.js and Remotion dependencies."]

    proc = subprocess.run(
        [npx_path, "tsc", "--noEmit", "-p", str(tsconfig_path)],
        cwd=remotion_dir,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode == 0:
        return []

    output = (proc.stdout or "") + (proc.stderr or "")
    staged_episode_dir = staged_dir / "episode"
    episode_str = str(episode_dir.resolve())
    episode_posix = episode_dir.resolve().as_posix()

    # tsc prints paths in whichever form is shortest to write for its cwd
    # (remotion_dir): a cwd-relative, forward-slash path when the staged dir
    # is under cwd (the normal case), or an absolute path otherwise. Replace
    # every form so the agent always sees the real, editable episode path.
    candidates = [
        str(staged_episode_dir.resolve()),
        str(staged_episode_dir),
        staged_episode_dir.resolve().as_posix(),
    ]
    try:
        candidates.append(staged_episode_dir.resolve().relative_to(Path(remotion_dir).resolve()).as_posix())
    except ValueError:
        pass

    remapped = output
    for candidate in candidates:
        remapped = remapped.replace(candidate, episode_posix).replace(candidate, episode_str)
    return [line for line in remapped.splitlines() if line.strip()]


def build_svg_short_props(
    timeline: list[dict[str, Any]],
    words: list[dict[str, Any]] | None = None,
    audio_file: str | None = None,
    traced_prefix: str = "",
    captions_enabled: bool = True,
    guides: bool = False,
    fps: int = 30,
) -> dict[str, Any]:
    """Convert snake_case timeline + word timestamps into camelCase SvgShortHostProps."""
    if int(fps) <= 0:
        raise ValueError(f"fps must be positive, got {fps}")
    resolved_fps = int(fps)

    built_timeline: list[dict[str, Any]] = []
    max_end_frame = 0
    for idx, item in enumerate(timeline):
        scene_id = item.get("id")
        if not scene_id:
            raise ValueError(f"timeline[{idx}] missing required 'id'")
        start_sec = float(item.get("start_sec", 0.0))
        duration_sec = float(item.get("duration_sec", 0.0))
        if start_sec < 0.0:
            raise ValueError(f"timeline[{idx}] start_sec must be >= 0, got {start_sec}")
        if duration_sec <= 0.0:
            raise ValueError(f"timeline[{idx}] duration_sec must be > 0, got {duration_sec}")

        start_frame = round(start_sec * resolved_fps)
        duration_frames = max(1, round(duration_sec * resolved_fps))
        max_end_frame = max(max_end_frame, start_frame + duration_frames)

        scene_prop: dict[str, Any] = {
            "id": str(scene_id),
            "startFrame": start_frame,
            "durationInFrames": duration_frames,
        }
        if item.get("backdrop_svg"):
            scene_prop["backdropSvgFile"] = str(item["backdrop_svg"]).replace("\\", "/")
        if item.get("backdrop_zoom") is not None:
            scene_prop["backdropZoom"] = list(item["backdrop_zoom"])
        if item.get("backdrop_pan") is not None:
            scene_prop["backdropPan"] = list(item["backdrop_pan"])
        if item.get("backdrop_opacity") is not None:
            scene_prop["backdropOpacity"] = float(item["backdrop_opacity"])
        built_timeline.append(scene_prop)

    built_words: list[dict[str, Any]] = []
    for w in words or []:
        if not isinstance(w, dict):
            continue
        word = str(w.get("word") or "")
        if "start_sec" in w:
            start_ms = round(float(w["start_sec"]) * 1000.0)
        else:
            start_ms = round(float(w.get("startMs", 0)))
        if "end_sec" in w:
            end_ms = round(float(w["end_sec"]) * 1000.0)
        else:
            end_ms = round(float(w.get("endMs", start_ms)))
        built = {"word": word, "startMs": max(0, int(start_ms)), "endMs": max(int(start_ms), int(end_ms))}
        if w.get("page_break_after"):
            built["pageBreakAfter"] = True
        built_words.append(built)

    total_frames = max_end_frame if built_timeline else resolved_fps * 5

    props: dict[str, Any] = {
        "timeline": built_timeline,
        "words": built_words,
        "captionsEnabled": bool(captions_enabled),
        "guides": bool(guides),
        "fps": resolved_fps,
        "durationInFrames": total_frames,
    }
    if audio_file:
        props["audioFile"] = str(audio_file).replace("\\", "/")
    if traced_prefix:
        props["tracedPrefix"] = traced_prefix
    return props


def _stage_episode(
    episode_dir: Path, remotion_root: Path, token: str
) -> tuple[Path, Path]:
    """Copy episode .ts(x) files + traced/*.svg into a gitignored staging dir. Returns (staged_dir, staging_token_dir)."""
    staged_dir = remotion_root / "projects" / f"_svg_stage_{token}"
    episode_staged = staged_dir / "episode"
    episode_staged.mkdir(parents=True, exist_ok=True)

    for src in episode_dir.rglob("*"):
        if src.is_file() and src.suffix in (".ts", ".tsx"):
            rel = src.relative_to(episode_dir)
            dst = episode_staged / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)

    staging_token_dir = remotion_root / "public" / "_staging" / token
    traced_dir = episode_dir / "traced"
    if traced_dir.is_dir():
        for svg_file in traced_dir.rglob("*.svg"):
            rel = svg_file.relative_to(episode_dir)
            dst = staging_token_dir / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(svg_file, dst)

    entry_tsx = f"""import {{ Composition, registerRoot }} from "remotion";
import {{ SvgShortHost, SvgShortHostProps, calculateSvgShortHostMetadata, createSvgShortHostComponent }} from "../../src/SvgShortHost";
import {{ SCENES }} from "./episode/scenes";

const Bound = createSvgShortHostComponent(SCENES);

export const Entry: React.FC = () => (
  <Composition
    id="{COMPOSITION_ID}"
    component={{Bound}}
    durationInFrames={{150}}
    fps={{30}}
    width={{1080}}
    height={{1920}}
    defaultProps={{{{
      timeline: [],
      words: [],
      captionsEnabled: true,
      guides: false,
      fps: 30,
      durationInFrames: 150,
    }} as SvgShortHostProps}}
    calculateMetadata={{calculateSvgShortHostMetadata}}
  />
);

registerRoot(Entry);
"""
    (staged_dir / "entry.tsx").write_text(entry_tsx, encoding="utf-8")

    tsconfig_episode = {
        "extends": "../../tsconfig.json",
        "compilerOptions": {"baseUrl": "../.."},
        "include": [
            "./**/*.ts",
            "./**/*.tsx",
            "../../src/svg/**/*",
            "../../src/SvgShortHost.tsx",
            "../../src/fonts/fonts.d.ts",
        ],
    }
    (staged_dir / "tsconfig.episode.json").write_text(
        json.dumps(tsconfig_episode, indent=2), encoding="utf-8"
    )

    return staged_dir, staging_token_dir


def _remotion_cli_extra_args() -> list[str]:
    browser = os.environ.get("REMOTION_BROWSER_EXECUTABLE")
    return [f"--browser-executable={browser}"] if browser else []


def render_svg_still_sheet(
    episode_dir: Path | str,
    output_path: Path | str,
    timeline: list[dict[str, Any]] | None = None,
    words: list[dict[str, Any]] | None = None,
    captions_enabled: bool = True,
    fps: int = 30,
    extra_sample_seconds: list[float] | None = None,
    stills_dir: Path | str | None = None,
    work_dir: Path | str | None = None,
    remotion_dir: Path | str | None = None,
) -> dict[str, Any]:
    """Gate 3: render guides=True stills per scene, validate non-black/non-flat pixels, stitch a contact sheet."""
    from PIL import Image, ImageDraw, ImageStat

    episode_dir = Path(episode_dir)
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    if timeline is None:
        timeline_path = episode_dir / "timeline.json"
        timeline = json.loads(timeline_path.read_text(encoding="utf-8"))

    gate1_violations = validate_episode_static(episode_dir, timeline)
    if gate1_violations:
        raise ValueError("Gate 1 (static scan) failed:\n" + "\n".join(gate1_violations))

    npx_path = shutil.which("npx")
    if not npx_path:
        raise RuntimeError("npx executable not found on PATH; install Node.js and Remotion dependencies.")

    remotion_root = Path(remotion_dir) if remotion_dir is not None else (REPO_ROOT / "remotion-composer")
    resolved_work_dir = Path(work_dir) if work_dir is not None else output_path.resolve().parent
    remotion_tmp = resolved_work_dir / "_remotion_tmp"
    remotion_tmp.mkdir(parents=True, exist_ok=True)

    resolved_stills_dir = Path(stills_dir) if stills_dir is not None else resolved_work_dir / "_svg_stills"
    resolved_stills_dir.mkdir(parents=True, exist_ok=True)

    token = uuid.uuid4().hex
    staged_dir, staging_token_dir = _stage_episode(episode_dir, remotion_root, token)

    env = os.environ.copy()
    env["REMOTION_TMP"] = str(remotion_tmp.resolve())
    env["TMP"] = str(remotion_tmp.resolve())
    env["TEMP"] = str(remotion_tmp.resolve())

    try:
        ts_errors = check_episode_typescript(staged_dir, episode_dir, remotion_root)
        if ts_errors:
            raise ValueError("Gate 2 (tsc --noEmit) failed:\n" + "\n".join(ts_errors))

        props = build_svg_short_props(
            timeline=timeline,
            words=words,
            traced_prefix=f"_staging/{token}/",
            captions_enabled=captions_enabled,
            guides=True,
            fps=fps,
        )
        props_path = staging_token_dir / "props.json"
        staging_token_dir.mkdir(parents=True, exist_ok=True)
        props_path.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")

        entries: list[tuple[str, float, Path]] = []
        built_timeline = props["timeline"]
        for raw, built in zip(timeline, built_timeline):
            mid_frame = built["startFrame"] + built["durationInFrames"] // 2
            still_png = resolved_stills_dir / f"{built['id']}.png"
            cmd = [
                npx_path,
                "remotion",
                "still",
                str((staged_dir / "entry.tsx").resolve()),
                COMPOSITION_ID,
                str(still_png),
                f"--frame={mid_frame}",
                f"--props={props_path.resolve()}",
                *_remotion_cli_extra_args(),
            ]
            subprocess.run(cmd, cwd=remotion_root, env=env, check=True, capture_output=True, text=True, encoding="utf-8", errors="replace")
            label = f"{built['id']} ({mid_frame / fps:.1f}s)"
            entries.append((label, mid_frame / fps, still_png))

        for extra_sec in extra_sample_seconds or []:
            frame = round(extra_sec * fps)
            still_png = resolved_stills_dir / f"extra_{frame}.png"
            cmd = [
                npx_path,
                "remotion",
                "still",
                str((staged_dir / "entry.tsx").resolve()),
                COMPOSITION_ID,
                str(still_png),
                f"--frame={frame}",
                f"--props={props_path.resolve()}",
                *_remotion_cli_extra_args(),
            ]
            subprocess.run(cmd, cwd=remotion_root, env=env, check=True, capture_output=True, text=True, encoding="utf-8", errors="replace")
            entries.append((f"extra ({extra_sec:.1f}s)", extra_sec, still_png))

        # The SafeZones guide bands (top/bottom/right, red @ ~50% alpha) are
        # always composited on the still, so measuring the whole frame can
        # never detect a black scene: the bands alone already produce mean
        # luma / contrast above the thresholds. Measure the safe box only
        # (x 60-920, y 220-1335, above the caption area) where real scene
        # content must appear.
        SAFE_LEFT, SAFE_TOP, SAFE_RIGHT, SAFE_BOTTOM = 60, 220, 920, 1335

        checked: list[tuple[str, Path]] = []
        for label, _, still_png in entries:
            with Image.open(still_png) as img:
                if img.size != (1080, 1920):
                    raise ValueError(f"{still_png}: expected 1080x1920, got {img.size}")
                safe_box = img.crop((SAFE_LEFT, SAFE_TOP, SAFE_RIGHT, SAFE_BOTTOM))
                gray = safe_box.convert("L")
                stat = ImageStat.Stat(gray)
                if stat.mean[0] < 5.0:
                    raise ValueError(f"{still_png}: rendered still appears black (mean luma {stat.mean[0]:.2f})")
                extrema = gray.getextrema()
                if extrema[1] - extrema[0] < 10:
                    raise ValueError(f"{still_png}: rendered still appears flat (contrast {extrema})")
            checked.append((label, still_png))

        columns = 3
        thumb_w, thumb_h = 270, 480
        label_h = 24
        rows = (len(checked) + columns - 1) // columns if checked else 1
        sheet = Image.new("RGB", (columns * thumb_w, rows * (thumb_h + label_h)), (20, 20, 20))
        draw = ImageDraw.Draw(sheet)
        for idx, (label, still_png) in enumerate(checked):
            col, row = idx % columns, idx // columns
            with Image.open(still_png) as img:
                thumb = img.resize((thumb_w, thumb_h))
            x, y = col * thumb_w, row * (thumb_h + label_h)
            sheet.paste(thumb, (x, y))
            draw.text((x + 4, y + thumb_h + 4), label, fill=(255, 255, 255))
        sheet.save(output_path)

        return {
            "output_path": str(output_path),
            "scene_count": len(checked),
            "stills_dir": str(resolved_stills_dir),
        }
    finally:
        shutil.rmtree(staged_dir, ignore_errors=True)
        shutil.rmtree(staging_token_dir, ignore_errors=True)
        shutil.rmtree(remotion_tmp, ignore_errors=True)


def render_svg_short(
    episode_dir: Path | str,
    output_path: Path | str,
    timeline: list[dict[str, Any]] | None = None,
    words: list[dict[str, Any]] | None = None,
    audio_path: Path | str | None = None,
    captions_enabled: bool = True,
    fps: int = 30,
    work_dir: Path | str | None = None,
    remotion_dir: Path | str | None = None,
) -> Path:
    """mode="render": full 1080x1920 @ 30fps h264/yuv420p render, after Gates 1-2."""
    episode_dir = Path(episode_dir)
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    if timeline is None:
        timeline_path = episode_dir / "timeline.json"
        timeline = json.loads(timeline_path.read_text(encoding="utf-8"))

    gate1_violations = validate_episode_static(episode_dir, timeline)
    if gate1_violations:
        raise ValueError("Gate 1 (static scan) failed:\n" + "\n".join(gate1_violations))

    npx_path = shutil.which("npx")
    if not npx_path:
        raise RuntimeError("npx executable not found on PATH; install Node.js and Remotion dependencies.")

    audio_src: Path | None = None
    if audio_path is not None and str(audio_path).strip():
        audio_src = Path(audio_path)
        if not audio_src.is_file():
            raise FileNotFoundError(f"Input audio not found: {audio_src}")

    remotion_root = Path(remotion_dir) if remotion_dir is not None else (REPO_ROOT / "remotion-composer")
    resolved_work_dir = Path(work_dir) if work_dir is not None else output_path.resolve().parent
    remotion_tmp = resolved_work_dir / "_remotion_tmp"
    remotion_tmp.mkdir(parents=True, exist_ok=True)

    token = uuid.uuid4().hex
    staged_dir, staging_token_dir = _stage_episode(episode_dir, remotion_root, token)
    staging_token_dir.mkdir(parents=True, exist_ok=True)

    env = os.environ.copy()
    env["REMOTION_TMP"] = str(remotion_tmp.resolve())
    env["TMP"] = str(remotion_tmp.resolve())
    env["TEMP"] = str(remotion_tmp.resolve())

    try:
        ts_errors = check_episode_typescript(staged_dir, episode_dir, remotion_root)
        if ts_errors:
            raise ValueError("Gate 2 (tsc --noEmit) failed:\n" + "\n".join(ts_errors))

        audio_rel: str | None = None
        if audio_src is not None:
            audio_suffix = audio_src.suffix or ".wav"
            audio_staged_name = f"audio{audio_suffix}"
            shutil.copy2(audio_src, staging_token_dir / audio_staged_name)
            audio_rel = f"_staging/{token}/{audio_staged_name}"

        props = build_svg_short_props(
            timeline=timeline,
            words=words,
            audio_file=audio_rel,
            traced_prefix=f"_staging/{token}/",
            captions_enabled=captions_enabled,
            guides=False,
            fps=fps,
        )
        props_path = staging_token_dir / "props.json"
        props_path.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")

        remotion_output = remotion_tmp / "remotion_render.mp4"
        cmd = [
            npx_path,
            "remotion",
            "render",
            str((staged_dir / "entry.tsx").resolve()),
            COMPOSITION_ID,
            str(remotion_output),
            f"--props={props_path.resolve()}",
            "--codec=h264",
            "--crf=20",
            *(["--audio-codec=aac"] if audio_rel else []),
            *_remotion_cli_extra_args(),
        ]
        subprocess.run(cmd, cwd=remotion_root, env=env, check=True, capture_output=True, text=True, encoding="utf-8", errors="replace")

        # Remotion/libx264 can emit full-range yuvj420p for SVG-sourced frames;
        # force MPEG-range yuv420p so downstream players/encoders get a
        # standard pixel format, matching every other renderer in this repo.
        ffmpeg_path = shutil.which("ffmpeg")
        if not ffmpeg_path:
            raise RuntimeError("ffmpeg executable not found on PATH.")
        remux_cmd = [
            ffmpeg_path, "-y",
            "-i", str(remotion_output),
            "-vf", "scale=in_range=full:out_range=tv,format=yuv420p",
            "-color_range", "tv",
            "-c:v", "libx264",
            "-crf", "20",
            *(["-c:a", "copy"] if audio_rel else []),
            str(output_path.resolve()),
        ]
        subprocess.run(remux_cmd, check=True, capture_output=True, text=True, encoding="utf-8", errors="replace")
    finally:
        shutil.rmtree(staged_dir, ignore_errors=True)
        shutil.rmtree(staging_token_dir, ignore_errors=True)
        shutil.rmtree(remotion_tmp, ignore_errors=True)

    return output_path


class SvgShortRenderer(BaseTool):
    """3-Gate QA renderer for svg-2d episodes: static scan, tsc --noEmit, SafeZones still_sheet, full render."""

    name = "svg_short_renderer"
    version = "0.1.0"
    tier = ToolTier.CORE
    capability = "video_post"
    provider = "remotion"
    runtime = ToolRuntime.LOCAL
    stability = ToolStability.EXPERIMENTAL
    execution_mode = ExecutionMode.SYNC
    determinism = Determinism.DETERMINISTIC

    dependencies = ["cmd:npx"]
    install_instructions = (
        "Install Node.js (with npx on PATH) and run 'npm install' inside remotion-composer/."
    )
    agent_skills = ["svg-video-studio", "remotion"]
    capabilities = ["svg_2d_still_sheet_qa", "svg_2d_render"]

    input_schema = {
        "type": "object",
        "required": ["mode", "episode_dir", "output_path"],
        "properties": {
            "mode": {"type": "string", "enum": ["still_sheet", "render"]},
            "episode_dir": {"type": "string"},
            "timeline": {"type": "array", "items": {"type": "object"}},
            "output_path": {"type": "string"},
            "words": {"type": "array", "items": {"type": "object"}},
            "audio_path": {"type": ["string", "null"]},
            "captions_enabled": {"type": "boolean", "default": True},
            "fps": {"type": "integer", "default": 30, "minimum": 1},
            "extra_sample_seconds": {"type": "array", "items": {"type": "number"}},
            "stills_dir": {"type": ["string", "null"]},
            "work_dir": {"type": ["string", "null"]},
            "remotion_dir": {"type": ["string", "null"]},
        },
    }
    output_schema = {
        "type": "object",
        "properties": {
            "output_path": {"type": "string"},
            "mode": {"type": "string"},
        },
    }

    resource_profile = ResourceProfile(cpu_cores=4, ram_mb=2048, vram_mb=0, disk_mb=1000, network_required=False)
    retry_policy = RetryPolicy(max_retries=0)
    resume_support = ResumeSupport.FROM_START
    idempotency_key_fields = ["episode_dir", "mode", "timeline", "fps"]
    side_effects = [
        "stages temporary episode files under remotion-composer/projects/_svg_stage_<token> and "
        "remotion-composer/public/_staging/<token>, and _remotion_tmp under work_dir; cleans up in finally"
    ]

    def execute(self, inputs: dict[str, Any]) -> ToolResult:
        started = time.monotonic()
        try:
            mode = str(inputs["mode"])
            episode_dir = Path(inputs["episode_dir"])
            output_path = Path(inputs["output_path"])
            timeline = inputs.get("timeline")
            fps = int(inputs.get("fps", 30))
            work_dir = Path(inputs["work_dir"]) if inputs.get("work_dir") else None
            remotion_dir = Path(inputs["remotion_dir"]) if inputs.get("remotion_dir") else None

            if mode == "still_sheet":
                data = render_svg_still_sheet(
                    episode_dir=episode_dir,
                    output_path=output_path,
                    timeline=timeline,
                    words=inputs.get("words"),
                    captions_enabled=bool(inputs.get("captions_enabled", True)),
                    fps=fps,
                    extra_sample_seconds=inputs.get("extra_sample_seconds"),
                    stills_dir=Path(inputs["stills_dir"]) if inputs.get("stills_dir") else None,
                    work_dir=work_dir,
                    remotion_dir=remotion_dir,
                )
                data["mode"] = mode
            elif mode == "render":
                rendered_path = render_svg_short(
                    episode_dir=episode_dir,
                    output_path=output_path,
                    timeline=timeline,
                    words=inputs.get("words"),
                    audio_path=inputs.get("audio_path"),
                    captions_enabled=bool(inputs.get("captions_enabled", True)),
                    fps=fps,
                    work_dir=work_dir,
                    remotion_dir=remotion_dir,
                )
                data = {"output_path": str(rendered_path), "mode": mode}
            else:
                return ToolResult(success=False, error=f"Unknown mode: {mode!r}. Expected 'still_sheet' or 'render'.")
        except Exception as exc:
            return ToolResult(
                success=False,
                error=format_tool_error("svg_short_renderer", exc),
                duration_seconds=round(time.monotonic() - started, 2),
            )

        elapsed = round(time.monotonic() - started, 2)
        return ToolResult(
            success=True,
            data=data,
            artifacts=[data["output_path"]],
            cost_usd=0.0,
            duration_seconds=elapsed,
        )
