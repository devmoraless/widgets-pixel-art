"""The catalog may only name pieces that exist. The same check will apply to any recipe an AI writes."""
import re
from collections import Counter
from pathlib import Path

from catalog.catalog import activities, find, phrases
from server.main import scenes

PIECES = (Path(__file__).parent.parent / "web" / "pieces.js").read_text("utf-8")


def names(block):
    body = PIECES.split(f"const {block} = {{\n")[1].split("\n};\n")[0]
    return set(re.findall(r"^  (\w+)(?:\(|:)", body, re.M))


def test_every_recipe_uses_pieces_that_exist():
    places, actions, props, items = names("PLACES"), names("ACTIONS"), names("PROPS"), names("ON_TABLE")
    for a in activities():
        assert a["place"] in places and a["do"] in actions, a["id"]
        assert set(a.get("props", [])) <= props, a["id"]
        if a["do"] == "eat":
            assert a["with"]["item"] in names("MEALS"), a["id"]
        if a["do"] == "table":
            assert a["with"]["item"] in items, a["id"]


def test_every_activity_is_complete():
    known = set(scenes())
    for a in activities():
        assert a["scene"] in known and 0 <= a["hour"] < 24 and 0 < a["lasts"] <= 6 and a["text"], a["id"]
    assert max(Counter(a["id"] for a in activities()).values()) == 1


def test_no_phrase_belongs_to_two_activities():
    assert max(Counter(p for p, _ in phrases()).values()) == 1


def test_every_phrase_leads_to_its_activity():
    for a in activities():
        for w in a["words"]:
            assert find(w)["id"] == a["id"], w
