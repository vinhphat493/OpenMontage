"""Draw the whole TV cartoon kit on two pictures: everyone with every mood, and every place in every light.

Usage: .venv/Scripts/python.exe tests/fixtures/tv_library/board.py
"""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT))

from tools.video.svg_short_renderer import SvgShortRenderer  # noqa: E402

PEOPLE = {
    "c_guard": "Ông gác ghi", "c_girl": "Cô bé áo mưa", "c_mom": "Người mẹ", "c_youth": "Chàng thanh niên",
    "c_pupil": "Cậu học sinh", "c_granny": "Bà cụ", "c_shapes": "Người dạng bóng (chuyện có thật)",
}
PLACES = {"station": "Sân ga", "living": "Phòng khách", "class": "Lớp học", "street": "Đường phố", "country": "Đồng quê", "empty": "Sân ga không tàu"}
LIGHTS = {"day": "Ban ngày", "sunset": "Nắng chiều", "night": "Đêm mưa"}
PAPER, INK, GAP, HEAD = "#fff8ea", "#2b2320", 24, 64
FRAMES = 3  # per scene: enough to pick the middle one


def frames() -> dict[str, Image.Image]:
    """One short video of all scenes, so the renderer starts once instead of once per picture."""
    ids = [s["id"] for s in json.loads((HERE / "timeline.json").read_text(encoding="utf-8"))]
    step = FRAMES / 30
    with tempfile.TemporaryDirectory() as tmp:
        video = Path(tmp) / "all.mp4"
        result = SvgShortRenderer().execute(
            {
                "mode": "render",
                "episode_dir": str(HERE),
                "timeline": [{"id": id_, "start_sec": i * step, "duration_sec": step} for i, id_ in enumerate(ids)],
                "output_path": str(video),
                "work_dir": str(Path(tmp) / "work"),
            }
        )
        if not result.success:
            raise SystemExit(result.error)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(video), f"{tmp}/%03d.png"], check=True)
        return {id_: Image.open(f"{tmp}/{i * FRAMES + 2:03d}.png").convert("RGB") for i, id_ in enumerate(ids)}


def board(path: Path, columns: int, cells: list[tuple[str, Image.Image]]) -> None:
    font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 40)
    w, h = cells[0][1].size
    rows = -(-len(cells) // columns)
    sheet = Image.new("RGB", (columns * (w + GAP) + GAP, rows * (h + HEAD + GAP) + GAP), PAPER)
    draw = ImageDraw.Draw(sheet)
    for i, (label, picture) in enumerate(cells):
        x, y = GAP + (i % columns) * (w + GAP), GAP + (i // columns) * (h + HEAD + GAP)
        draw.text((x + 4, y), label, font=font, fill=INK)
        sheet.paste(picture, (x, y + HEAD))
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(path)
    print(path)


if __name__ == "__main__":
    shot = frames()
    out = ROOT / "output" / "bo-hinh-tv"
    board(out / "nhan-vat.png", 4, [(name, shot[id_].crop((30, 215, 950, 1335))) for id_, name in PEOPLE.items()])
    board(out / "boi-canh.png", len(PLACES), [(f"{place}, {light.lower()}", shot[f"{p}_{key}"].resize((540, 960)))
                                    for key, light in LIGHTS.items() for p, place in PLACES.items()])
