from __future__ import annotations

import random
from pathlib import Path

import pytest
from PIL import Image

from tools.graphics.image_to_svg import ImageToSvg, convert_image_to_svg
from tools.tool_registry import ToolRegistry


def test_flat_illustration_and_silhouette_produce_valid_viewbox_svg(tmp_path: Path) -> None:
    img = Image.new("RGB", (1200, 1800), (255, 255, 255))
    for y in range(0, 1800, 180):
        color = (y % 255, (y * 2) % 255, (y * 3) % 255)
        for x in range(0, 1200, 120):
            for yy in range(y, min(y + 180, 1800)):
                for xx in range(x, min(x + 120, 1200)):
                    img.putpixel((xx, yy), color)
    src = tmp_path / "flat.png"
    img.save(src)

    out = tmp_path / "flat.svg"
    result = convert_image_to_svg(src, out, preset="flat_illustration", max_dimension=640)

    svg_text = out.read_text(encoding="utf-8")
    assert 'xmlns="http://www.w3.org/2000/svg"' in svg_text
    assert "viewBox=" in svg_text
    assert result["width"] <= 640 and result["height"] <= 640
    assert result["path_count"] >= 1
    assert result["svg_bytes"] <= 400_000
    assert "<script" not in svg_text
    assert "http://" not in svg_text.replace("http://www.w3.org", "")


def test_rgba_transparent_sticker_does_not_fill_transparent_corner_black(tmp_path: Path) -> None:
    img = Image.new("RGBA", (200, 200), (0, 0, 0, 0))
    for y in range(200):
        for x in range(200):
            dx, dy = x - 100, y - 100
            if dx * dx + dy * dy <= 70 * 70:
                img.putpixel((x, y), (255, 165, 0, 255))
    src = tmp_path / "sticker.png"
    img.save(src)

    out = tmp_path / "sticker.svg"
    convert_image_to_svg(src, out, preset="flat_illustration")

    svg_text = out.read_text(encoding="utf-8")
    assert "#000000" not in svg_text.lower().replace("#000000", "#000000")
    assert "rgb(0,0,0)" not in svg_text.replace(" ", "").lower()
    assert "fill=\"black\"" not in svg_text.lower()


def test_over_budget_noisy_image_retries_coarse_and_enforces_hard_cap(tmp_path: Path) -> None:
    rng = random.Random(42)
    img = Image.new("RGB", (400, 400))
    block = 8
    for by in range(0, 400, block):
        for bx in range(0, 400, block):
            color = (rng.randrange(256), rng.randrange(256), rng.randrange(256))
            for y in range(by, min(by + block, 400)):
                for x in range(bx, min(bx + block, 400)):
                    img.putpixel((x, y), color)
    src = tmp_path / "noise.png"
    img.save(src)

    out = tmp_path / "noise.svg"
    result = convert_image_to_svg(src, out, preset="detailed_backdrop", max_paths=1000)
    assert result["retried_coarse"] is True

    with pytest.raises(ValueError, match="budget"):
        convert_image_to_svg(
            src,
            tmp_path / "impossible.svg",
            preset="detailed_backdrop",
            max_svg_bytes=50,
        )


def test_tool_registry_discovers_image_to_svg(tmp_path: Path) -> None:
    registry = ToolRegistry()
    discovered = registry.discover("tools")
    assert "image_to_svg" in discovered

    tool = registry.get("image_to_svg")
    assert isinstance(tool, ImageToSvg)
    assert tool.capability == "graphics"

    img = Image.new("RGB", (100, 100), (10, 20, 30))
    src = tmp_path / "small.png"
    img.save(src)
    out = tmp_path / "small.svg"

    result = tool.execute({"image_path": str(src), "output_path": str(out)})
    assert result.success is True
    assert result.cost_usd == 0.0
    assert out.is_file()
