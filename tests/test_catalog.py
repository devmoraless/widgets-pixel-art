"""The catalog may only name pieces that exist. The same check will apply to any recipe an AI writes."""
import re
from collections import Counter
from pathlib import Path

import pytest

from catalog import catalog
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
    owners = {}
    for phrase, a in phrases():  # the same activity can be written the same in several languages: "yoga"
        assert owners.setdefault(phrase, a["id"]) == a["id"], phrase


def test_every_phrase_leads_to_its_activity():
    for a in activities():
        for w in catalog.of_activity("activities", a["id"]):
            assert find(w)["id"] == a["id"], w


@pytest.mark.parametrize("title", [
    "Hackeo Ético", "comunicacion de datos", "Aplicación de la Ciencia Económica", "Clase de Cálculo II", "Programación web 5NM52", "ética",
])
def test_a_class_named_only_by_its_subject(title):
    assert catalog.is_a_subject(title)


def test_a_subject_with_something_else():
    assert catalog.mentions_a_subject("Bases de datos prof Luna")
    assert catalog.mentions_a_subject("Introducción al turismo")
    for other in ("junta base de datos", "comprar libro de derecho penal", "historia con ana", "terapia fisica"):
        assert not catalog.is_a_subject(other) and not catalog.mentions_a_subject(other)


def test_subjects_do_not_steal_activities():
    names = catalog.subjects()[0]
    assert not names & {" ".join(phrase) for phrase, _ in catalog.phrases()}


def test_the_name_of_the_calendar_helps():
    assert catalog.scene_of_calendar("Escuela UPIICSA") == "School"
    assert catalog.scene_of_calendar("Personal") is None and catalog.scene_of_calendar(None) is None
