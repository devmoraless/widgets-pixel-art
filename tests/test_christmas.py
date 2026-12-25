"""When the tree and Santa show up. Runs the real web/christmas.js with Node."""
import json
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).parent.parent


@pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")
def test_christmas_dates():
    moments = {
        "2026-11-30T23:00": "", "2026-12-01T09:00": "tree", "2026-12-24T12:00": "tree", "2026-12-24T23:00": "tree santa",
        "2026-12-25T00:10": "tree santa", "2026-12-25T09:00": "tree gifts", "2026-12-25T23:00": "tree gifts",
        "2027-01-06T20:00": "tree", "2027-01-07T09:00": "",
    }
    code = (ROOT / "web" / "christmas.js").read_text("utf-8") + f"""
    console.log(JSON.stringify({json.dumps(list(moments))}.map((m) => {{
      const d = new Date(m), c = christmasAt(d, d.getHours() + d.getMinutes() / 60);
      return Object.keys(c).filter((k) => c[k]).join(' ');
    }})))"""
    out = subprocess.run(["node", "-e", code], capture_output=True, text=True, check=True).stdout
    assert dict(zip(moments, json.loads(out))) == moments
