"""The texts of the app in other languages. They are written in English in the code; web/texts/*.json have the translations."""
import json
from functools import lru_cache
from pathlib import Path

FOLDER = Path(__file__).parent.parent / "web" / "texts"


@lru_cache
def translations(language):
    file = FOLDER / f"{language}.json"
    return json.loads(file.read_text("utf-8")) if language.isalpha() and file.exists() else {}


def speaker(language):
    """Returns say(text, **values): the text in that language, or in English if nobody has translated it."""
    known = translations(language)

    def say(text, **values):
        return known.get(text, text).format(**values) if values else known.get(text, text)

    return say


english = speaker("en")
