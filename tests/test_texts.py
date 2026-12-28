"""Every text of the app must be in web/texts/*.json. Without this, a new text would show up in English in the middle of the Spanish."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path

import pytest

from catalog.catalog import activities
from server import notices
from server.main import DRAWINGS
from server.notices import make_notice
from server.texts import speaker
from server.weather import simulate

ROOT = Path(__file__).parent.parent
FILES = sorted((ROOT / "web" / "texts").glob("*.json"))
SOURCES = "\n".join((ROOT / f).read_text("utf-8") for f in (
    "web/app.js", "web/day.js", "web/closet.js", "web/cities.js", "web/index.html", "mobile/page/brain.js", "mobile/page/phone.js", "mobile/page/widget.js", "mobile/page/shop.js",
    "mobile/day.js", "server/main.py", "server/calendars.py", "server/notices.py", "catalog/activities.json"))
HIDDEN = {"Laundry", "Homework", "Posada", "Mass", "Wedding"}  # they only pick the drawing: nobody reads them
NAMES = {"Open-Meteo.com"}  # not translated


class Page(HTMLParser):
    """Collects what can be read in index.html."""

    def __init__(self):
        super().__init__()
        self.texts, self.inside = set(), None

    def handle_starttag(self, tag, attrs):
        self.inside = tag
        attrs = dict(attrs)
        self.texts |= {attrs[k] for k in ("aria-label", "placeholder") if k in attrs}

    def handle_data(self, data):
        if data.strip() and self.inside not in ("script", "style"):
            self.texts.add(" ".join(data.split()))


def needed():
    page = Page()
    page.feed((ROOT / "web" / "index.html").read_text("utf-8"))
    said = {t for t in page.texts if re.search("[A-Za-z]{2}", t)} - NAMES
    said |= {a[k] for a in activities() for k in ("name", "text")} | set(DRAWINGS) - HIDDEN
    said |= {t for row in notices.IF_IT_RAINS.values() for t in row if t}
    quoted = r"""(?:'([^'\n]+)'|"([^"\n]+)")"""
    for file in ("web/app.js", "web/day.js", "web/closet.js", "web/cities.js", "mobile/page/phone.js", "mobile/page/widget.js", "mobile/page/shop.js", "mobile/day.js", "server/calendars.py", "server/notices.py"):
        code = (ROOT / file).read_text("utf-8")
        for before in (r"(?<![\w.$])t\(\s*", r"\bsay\(\s*", r"text: ", r"name: ", r"\(\) => ", r"every: ", r"(?:plus|pending|nothing|failed|notRestored): ", r"link\(", r"abroad \? ", r"abroad \? '[^']+' : ", r"problems\.push\(", r"CalendarError\("):
            said |= {a or b for a, b in re.findall(before + quoted, code)}
    return said


@pytest.mark.parametrize("file", FILES, ids=lambda f: f.stem)
def test_nothing_is_missing(file):
    assert sorted(needed() - set(json.loads(file.read_text("utf-8")))) == []


@pytest.mark.parametrize("file", FILES, ids=lambda f: f.stem)
def test_nothing_is_left_over_and_the_blanks_match(file):
    readable = " ".join(SOURCES.split())
    for english, other in json.loads(file.read_text("utf-8")).items():
        assert english in readable or json.dumps(english)[1:-1] in readable or english.replace("'", "\\'") in readable, english
        assert set(re.findall(r"\{\w+\}", english)) == set(re.findall(r"\{\w+\}", other)), english


def test_notices_in_spanish():
    assert make_notice("Soccer", "fut 6pm", 18, simulate(18, 70, 18), say=speaker("es")) == (
        "70% de probabilidad de lluvia durante tu partido. Lleva ropa para cambiarte.")


def test_an_unknown_language_stays_in_english():
    assert speaker("xx")("Pack an umbrella.") == speaker("../es")("Pack an umbrella.") == "Pack an umbrella."
