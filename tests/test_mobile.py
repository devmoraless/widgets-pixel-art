"""The phone decides in JavaScript (mobile/page/brain.js) and the computer in Python. Both must say the same."""
import json
import shutil
import subprocess
from pathlib import Path

import pytest

from catalog import catalog
from classifier import export
from classifier.model import LANGUAGES, Model
from classifier.train import read
from server import main, memory, weather

ROOT = Path(__file__).parent.parent
pytestmark = pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")

# Runs brain.js with the cases that arrive through standard input.
RUN = """
const fs = require('fs');
const read = (f) => fs.readFileSync(f, 'utf8');
const data = (name, f) => `const ${name} = ${read(f)};`;
const code = [data('ACTIVITIES', 'catalog/activities.json'), data('DESTINATIONS', 'catalog/destinations.json'),
  `const LANGUAGES = [${fs.readdirSync('catalog/languages').sort().map((f) => read('catalog/languages/' + f))}];`, data('MODEL', 'mobile/page/model.json'), read('mobile/page/brain.js')].join('\\n');
const brain = new Function(code + '; return brain;')();
const { titles, weathers, days } = JSON.parse(read(0));
const saved = { [brain.keyOf('fut con los cuates')]: 'Rest' };
process.stdout.write(JSON.stringify({
  titles: weathers.map((w) => titles.map((title) => brain.prepare({ title }, w))),
  days: days.map((d) => brain.day(d.events, d.weather, saved, { start: d.start })),
}));
"""
EXTRA = [
    "Fut 6pm", "dentista a las 5", "dinner at 8", "Zahnarzt um 9 Uhr", "réunion à 17h30", "dormir 8h", "cena alle 20", "às 17h fut", "3 p.m. call", "a las 6:30 gym",
    "pagar 12.50", "Fußball", "sœur", "standup meeting", "Lisbon", "junta 10:30 am", "cena 13pm", "a las 25", "🎂 Ana", "💕", "", "!!!", "Oaxaca", "vuelo a Cancún",
    "comida", "comida con mi mamá", "comprar tenis", "examen de sangre", "correr en el parque", "tender ropa", "boda de luis", "Sofía",
    "constructor", "toString", "pasear al perro", "llevar al perro al vet", "clase por zoom", "posada con los primos",
    "Hackeo Ético", "Comunicación de datos 5NM52", "Clase de Cálculo II", "junta base de datos", "historia", "Bases de datos prof luna",
]


@pytest.fixture(scope="module")
def light():
    """The model in mobile/page/model.json, trained again here. If it doesn't match: python -m classifier.export"""
    return export.train()


@pytest.fixture
def python(light, monkeypatch, tmp_path):
    monkeypatch.setattr(main, "model", lambda: light)
    monkeypatch.setattr(memory, "MEMORY_FILE", tmp_path / "corrections.json")


def ask_phone(**cases):
    r = subprocess.run(["node", "-e", RUN], input=json.dumps(cases), capture_output=True, encoding="utf-8", cwd=ROOT)
    assert r.returncode == 0, r.stderr
    return json.loads(r.stdout)


def same(phone, computer, limit=None):
    computer = dict(computer)
    if limit and computer["source"] in ("model", "doubt") and abs(computer["confidence"] - limit) < 0.01:
        return  # right on the edge: the phone's rounded weights may fall on the other side
    assert phone.pop("confidence") == pytest.approx(computer.pop("confidence"), abs=0.02), computer["title"]
    assert phone == computer


def test_the_saved_model_is_the_current_one(light):
    assert export.as_numbers(light) == json.loads(export.PHONE_FILE.read_text("utf-8")), "run python -m classifier.export"


def test_same_answer_for_every_title(python, light):
    titles = EXTRA + read("Train")[0] + read("Test")[0] + [w for language in LANGUAGES for phrases in language["activities"].values() for w in phrases]
    weathers = [weather.simulate(h, rain, t) for h, rain, t in [(12, 0, 20), (18, 80, 9), (9, 45, 31)]]
    phone = ask_phone(titles=titles, weathers=weathers, days=[])["titles"]
    for w, answers in zip(weathers, phone):
        for title, answer in zip(titles, answers):
            same(answer, main.prepare(title, w), light.min_confidence)


def test_same_day_with_busy_hours_and_corrections(python):
    events = [
        {"title": "Cumple de Ana", "hour": None, "end": None, "all_day": True},
        {"title": "tender ropa", "hour": 13.5, "end": 15.0, "all_day": False},
        {"title": "clase", "hour": 9, "end": 12.5, "all_day": False},
        {"title": "Fut con los cuates 6pm", "hour": 18, "end": 20, "all_day": False},
        {"title": "bloque raro 3", "hour": 7, "end": 8, "all_day": False, "calendar": "Escuela"},
        {"title": "bloque raro 3", "hour": 7, "end": 8, "all_day": False, "calendar": "Mi chamba"},
        {"title": "pasear al perro", "hour": 18, "end": 24, "all_day": False},
    ]
    memory.correct("fut con los cuates", "Rest")
    for start in (8, 13, 24):
        w = weather.simulate(15, 70, 18)
        phone = ask_phone(titles=[], weathers=[], days=[{"events": events, "weather": w, "start": start}])["days"][0]
        for e, answer in zip(events, phone):
            same(answer, main.prepare(hours=w, start=start, busy=main.busy_hours(events, skip=e), **e))
