"""Every Remotion command must honour REMOTION_BROWSER_EXECUTABLE (cloud machines cannot download a browser)."""

import os
import shutil
import subprocess
from pathlib import Path

REMOTION_DIR = Path(__file__).resolve().parents[1] / "remotion-composer"


def test_remotion_uses_the_browser_named_in_the_environment(tmp_path: Path) -> None:
    missing = tmp_path / "missing-browser"
    result = subprocess.run(
        [shutil.which("npx"), "remotion", "compositions", "src/index.tsx"],
        cwd=REMOTION_DIR,
        env={**os.environ, "REMOTION_BROWSER_EXECUTABLE": str(missing)},
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=120,
    )
    assert result.returncode != 0
    assert missing.name in result.stdout + result.stderr
