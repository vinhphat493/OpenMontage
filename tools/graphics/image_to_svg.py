"""Local CPU image-to-SVG vectorizer (vtracer) for Level-2 svg-2d backdrops/props.

Zero cloud cost: wraps vtracer with Pillow preprocessing, SVG viewBox/xmlns
normalization, and byte/path budget guardrails with one automatic coarse retry.
"""

from __future__ import annotations

import re
import time
from pathlib import Path
from typing import Any

from PIL import Image

from tools.base_tool import (
    BaseTool,
    Determinism,
    ExecutionMode,
    ResourceProfile,
    RetryPolicy,
    ToolResult,
    ToolRuntime,
    ToolStability,
    ToolTier,
)

PRESETS: dict[str, dict[str, Any]] = {
    "flat_illustration": {
        "clustering": "color-cluster",
        "hierarchical": "stacked",
        "mode": "spline",
        "filter_speckle": 8,
        "color_precision": 6,
        "layer_difference": 24,
        "corner_threshold": 60,
        "length_threshold": 4.0,
        "splice_threshold": 45,
    },
    "detailed_backdrop": {
        "clustering": "color-cluster",
        "hierarchical": "stacked",
        "mode": "spline",
        "filter_speckle": 6,
        "color_precision": 7,
        "layer_difference": 16,
    },
    "silhouette": {
        "clustering": "bw",
        "mode": "spline",
        "filter_speckle": 10,
    },
}

_SCRIPT_RE = re.compile(r"<script\b.*?</script>", re.IGNORECASE | re.DOTALL)
_PATH_RE = re.compile(rb"<path\b")

# A magenta vtracer is unlikely to produce from a photographic/illustrated
# image, used to key out transparent pixels before tracing (see _key_alpha).
_ALPHA_KEY_COLOR = (255, 0, 255)


def _make_config(params: dict[str, Any]) -> Any:
    import vtracer

    return vtracer.Config(**params)


def _key_alpha(img: "Image.Image") -> "Image.Image":
    """Paint every pixel with alpha < 16 as an opaque sentinel color.

    vtracer only reliably keys out transparency when enough of it falls on a
    scanline; a small or sparse transparent region (a hole, a sticker's thin
    outline) otherwise traces as an opaque black shape. Painting it a color
    the image does not otherwise use lets the sentinel's traced <path>
    elements be stripped after tracing (see _strip_sentinel_paths).
    """
    rgba = img.convert("RGBA")
    pixels = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if a < 16:
                pixels[x, y] = (*_ALPHA_KEY_COLOR, 255)
    return rgba


def _strip_sentinel_paths(svg_text: str) -> str:
    sentinel_hex = "#{:02X}{:02X}{:02X}".format(*_ALPHA_KEY_COLOR)
    return re.sub(
        rf'<path\b[^>]*\bfill="{re.escape(sentinel_hex)}"[^>]*/?>(?:</path>)?',
        "",
        svg_text,
        flags=re.IGNORECASE,
    )


def _normalize_svg(svg_text: str, width: int, height: int) -> str:
    svg_text = _SCRIPT_RE.sub("", svg_text)
    if "xmlns=" not in svg_text:
        svg_text = svg_text.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"', 1)
    if "viewBox=" not in svg_text:
        svg_text = svg_text.replace("<svg", f'<svg viewBox="0 0 {width} {height}"', 1)
    return svg_text


def convert_image_to_svg(
    image_path: Path | str,
    output_path: Path | str,
    preset: str = "flat_illustration",
    max_dimension: int = 960,
    max_svg_bytes: int = 400_000,
    max_paths: int = 1_500,
) -> dict[str, Any]:
    if preset not in PRESETS:
        raise ValueError(f"Unknown preset: {preset!r}. Expected one of {sorted(PRESETS)}.")

    image_path = Path(image_path)
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    params = dict(PRESETS[preset])
    dimension = max_dimension
    retried_coarse = False

    for attempt in range(2):
        with Image.open(image_path) as src_img:
            img = src_img.convert("RGBA") if src_img.mode in ("RGBA", "LA", "P") else src_img.convert("RGB")
            w, h = img.size
            if max(w, h) > dimension:
                scale = dimension / max(w, h)
                w, h = max(1, round(w * scale)), max(1, round(h * scale))
                img = img.resize((w, h), Image.Resampling.LANCZOS)

            if preset == "silhouette" and img.mode == "RGBA":
                background = Image.new("RGB", img.size, (255, 255, 255))
                background.paste(img, mask=img.split()[-1])
                img = background
                keyed_alpha = False
            else:
                img = _key_alpha(img) if img.mode == "RGBA" else img
                keyed_alpha = img.mode == "RGBA"

            config = _make_config(params)
            svg_text = config.convert_pixels(img.tobytes(), w, h) if img.mode == "RGBA" else config.convert_pixels(
                img.convert("RGBA").tobytes(), w, h
            )

        svg_text = _normalize_svg(svg_text, w, h)
        if keyed_alpha:
            svg_text = _strip_sentinel_paths(svg_text)
        svg_bytes_data = svg_text.encode("utf-8")
        svg_bytes = len(svg_bytes_data)
        path_count = len(_PATH_RE.findall(svg_bytes_data))

        if svg_bytes <= max_svg_bytes and path_count <= max_paths:
            output_path.write_text(svg_text, encoding="utf-8")
            return {
                "output_path": str(output_path),
                "width": w,
                "height": h,
                "svg_bytes": svg_bytes,
                "path_count": path_count,
                "preset_used": preset,
                "retried_coarse": retried_coarse,
            }

        if attempt == 0:
            retried_coarse = True
            dimension = max(256, int(dimension * 0.75))
            params["filter_speckle"] = params.get("filter_speckle", 4) * 2
            params["layer_difference"] = min(64, params.get("layer_difference", 24) + 12)
            params["color_precision"] = max(4, params.get("color_precision", 6) - 1)
            continue

        raise ValueError(
            f"SVG exceeds budget after coarse retry: {svg_bytes} bytes (max {max_svg_bytes}), "
            f"{path_count} paths (max {max_paths})"
        )

    raise AssertionError("unreachable")


class ImageToSvg(BaseTool):
    name = "image_to_svg"
    version = "0.1.0"
    tier = ToolTier.CORE
    capability = "graphics"
    provider = "local"
    stability = ToolStability.PRODUCTION
    execution_mode = ExecutionMode.SYNC
    determinism = Determinism.DETERMINISTIC
    runtime = ToolRuntime.LOCAL

    dependencies = ["python:PIL", "python:vtracer"]
    install_instructions = "Install Pillow and vtracer (`pip install Pillow vtracer`)."
    agent_skills = ["svg-video-studio"]

    capabilities = ["vectorize_image", "svg_backdrop_tracing"]
    best_for = [
        "tracing reference images/keyframes into clean layered SVG backdrops/props for svg-2d",
    ]
    not_good_for = ["generating new artwork (use muse2api_image)"]

    input_schema = {
        "type": "object",
        "required": ["image_path", "output_path"],
        "properties": {
            "image_path": {"type": "string"},
            "output_path": {"type": "string"},
            "preset": {
                "type": "string",
                "enum": ["flat_illustration", "detailed_backdrop", "silhouette"],
                "default": "flat_illustration",
            },
            "max_dimension": {"type": "integer", "default": 960},
            "max_svg_bytes": {"type": "integer", "default": 400000},
            "max_paths": {"type": "integer", "default": 1500},
        },
    }

    output_schema = {
        "type": "object",
        "properties": {
            "output_path": {"type": "string"},
            "width": {"type": "integer"},
            "height": {"type": "integer"},
            "svg_bytes": {"type": "integer"},
            "path_count": {"type": "integer"},
            "preset_used": {"type": "string"},
            "retried_coarse": {"type": "boolean"},
        },
    }

    resource_profile = ResourceProfile(cpu_cores=1, ram_mb=512, vram_mb=0, disk_mb=50, network_required=False)
    retry_policy = RetryPolicy(max_retries=0, retryable_errors=[])
    idempotency_key_fields = ["image_path", "preset", "max_dimension"]
    side_effects = ["writes traced SVG to output_path"]

    def execute(self, inputs: dict[str, Any]) -> ToolResult:
        started = time.monotonic()
        image_path = inputs.get("image_path")
        output_path = inputs.get("output_path")
        if not image_path or not output_path:
            return ToolResult(success=False, error="Missing required inputs: 'image_path' and 'output_path'.")

        try:
            data = convert_image_to_svg(
                image_path=str(image_path),
                output_path=str(output_path),
                preset=str(inputs.get("preset") or "flat_illustration"),
                max_dimension=int(inputs.get("max_dimension") or 960),
                max_svg_bytes=int(inputs.get("max_svg_bytes") or 400_000),
                max_paths=int(inputs.get("max_paths") or 1_500),
            )
        except Exception as exc:
            return ToolResult(
                success=False,
                error=f"image_to_svg failed: {exc}",
                duration_seconds=round(time.monotonic() - started, 4),
            )

        return ToolResult(
            success=True,
            data=data,
            artifacts=[data["output_path"]],
            cost_usd=0.0,
            duration_seconds=round(time.monotonic() - started, 4),
        )
