"""Personal memory: if you correct a title, your correction is used the next time."""
import json
from pathlib import Path

from classifier.model import clean, replace_emojis

MEMORY_FILE = Path(__file__).parent.parent / "data" / "corrections.json"


def _key(title):
    return " ".join(clean(title)) or replace_emojis(title).strip()


def _read():
    return json.loads(MEMORY_FILE.read_text("utf-8")) if MEMORY_FILE.exists() else {}


def recall(title):
    return _read().get(_key(title))


def correct(title, scene):
    everything = _read() | {_key(title): scene}
    MEMORY_FILE.parent.mkdir(exist_ok=True)
    MEMORY_FILE.write_text(json.dumps(everything, ensure_ascii=False, indent=2), "utf-8")
