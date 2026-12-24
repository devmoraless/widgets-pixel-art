"""The ready-made catalog: specific activities (swimming, guitar, therapy...) that already have their recipe.

A recipe doesn't draw anything: it names pieces that web/pieces.js knows how to draw. That makes it free, instant and offline.
"""
import json
from functools import lru_cache
from pathlib import Path

from classifier.model import clean

FOLDER = Path(__file__).parent

# "comprar tenis" (buying sneakers) isn't tennis: if you are buying, paying or fixing something, the model decides.
ANOTHER_THING = {
    "comprar", "compra", "compras", "pagar", "pago", "vender", "regalo", "regalos", "recoger", "devolver", "lavar",
    "cumple", "cumpleanos", "fiesta", "boda", "posada", "inscripcion", "cancelar", "renovar", "boletos",
}


@lru_cache
def activities():
    return json.loads((FOLDER / "activities.json").read_text("utf-8"))


@lru_cache
def phrases():
    """Every phrase with its activity, longest first: "tenis de mesa" wins over "tenis"."""
    everything = [(tuple(clean(w)), a) for a in activities() for w in a["words"]]
    return sorted(everything, key=lambda p: -len(p[0]))


# What may go next to a word that only counts on its own: "comida" and "comida rápida", but not "comida con mi mamá".
FILLERS = {"hoy", "manana", "la", "el", "mi", "hora", "de", "a", "tomar", "rapida", "rapido", "ligera", "temprano", "tarde", "solo"}


def alone(words):
    """The activity of a title that is basically just that word, or None."""
    for a in activities():
        for w in a.get("alone", ()):
            if w in words and set(words) <= FILLERS | {w}:
                return a
    return None


def find(title):
    """The activity named in the title, or None."""
    words = clean(title)
    if alone(words):
        return alone(words)
    padded = f" {' '.join(words)} "
    other = set(words) & ANOTHER_THING
    for phrase, activity in phrases():
        # a phrase that includes the word itself ("recoger paquete") still counts
        if f" {' '.join(phrase)} " in padded and not other - set(phrase):
            if set(words) & set(activity.get("unless", ())):
                return None  # "examen de sangre" is not a school exam: let the model decide
            return activity
    return None


def recipe(activity):
    """What the web page needs in order to draw it."""
    return {k: activity[k] for k in ("id", "name", "place", "do", "with", "props", "at", "text", "lasts", "home") if k in activity}


@lru_cache
def destinations():
    """Cities and countries as people write them in Spanish. Sources: GeoNames and Unicode CLDR."""
    return set(json.loads((FOLDER / "destinations.json").read_text("utf-8")))


# On their own they may be a person or a meal: "Sofía", "chile". Next to a trip word they do count.
NOT_ALONE = {"sofia", "belen", "asia", "chile", "china", "cuba", "india", "roma", "wake", "cali", "bernal", "tequila", "disney"}


def destination(title):
    """'vuelo a cancun' -> 'cancun'. The longest name wins: "playa del carmen", not "carmen"."""
    words = clean(title)
    for size in range(min(5, len(words)), 0, -1):
        for i in range(len(words) - size + 1):
            name = " ".join(words[i:i + size])
            if name in destinations():
                return name
    return None


def is_just_a_place(title):
    name = destination(title)
    return name is not None and name == " ".join(clean(title)) and name not in NOT_ALONE


# What people write around the name of a class: "Clase de Cálculo II", "Álgebra lineal 5NM52 salón 204".
BEFORE_A_CLASS = {"clase", "clases", "materia", "de"}
AFTER_A_CLASS = {"clase", "online", "linea", "en", "virtual", "zoom", "meet", "teams", "salon", "aula", "grupo", "i", "ii", "iii", "iv", "v", "vi"}
# "junta de base de datos" is work, not school.
NOT_A_CLASS = ANOTHER_THING | {"junta", "reunion", "cliente", "clientes", "call", "cita", "entrevista", "trabajo", "oficina"}


@lru_cache
def subjects():
    """School subjects, and how many others start: "ingeniería de...", "introducción a..."."""
    data = json.loads((FOLDER / "subjects.json").read_text("utf-8"))
    return set(data["names"]), data["starts"]


def is_a_subject(title):
    """The whole title is a subject: "Hackeo ético", "Clase de Cálculo II"."""
    words = [w for w in clean(title) if not any(c.isdigit() for c in w)]
    while words and words[0] in BEFORE_A_CLASS:
        words.pop(0)
    while words and words[-1] in AFTER_A_CLASS:
        words.pop()
    return " ".join(words) in subjects()[0]


def mentions_a_subject(title):
    """Has a subject inside: "Bases de datos prof. Luna". One word alone isn't enough: "historia" can be anything."""
    words = clean(title)
    if set(words) & NOT_A_CLASS:
        return False
    text = " ".join(words)
    names, starts = subjects()
    if any(text.startswith(s + " ") for s in starts):
        return True
    return any(" ".join(words[i:j]) in names for i in range(len(words)) for j in range(i + 2, len(words) + 1))


# When nothing else is sure, the calendar's name helps: whatever is in "Escuela" is probably a class.
CALENDAR_HINTS = {
    "School": {
        "escuela", "clases", "clase", "universidad", "uni", "facultad", "prepa", "colegio", "materias", "semestre", "horario",
        "school", "ipn", "upiicsa", "unam", "uam", "tec",
    },
    "Work": {"trabajo", "oficina", "chamba", "work", "job"},
}


def scene_of_calendar(name):
    words = set(clean(name or ""))
    return next((scene for scene, hints in CALENDAR_HINTS.items() if words & hints), None)
