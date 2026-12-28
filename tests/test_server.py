from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from classifier.train import MODEL_FILE
from server import calendars, memory, weather
from server.main import DRAWINGS, app

pytestmark = pytest.mark.skipif(not MODEL_FILE.exists(), reason="run python -m classifier.train first")
web = TestClient(app)

# answer shaped like the Open-Meteo docs: it only rains at 6 pm
WEATHER = {
    "current": {"temperature_2m": 14.6, "precipitation": 0.0, "cloud_cover": 80},
    "hourly": {
        "temperature_2m": [15.0] * 24,
        "precipitation_probability": [0] * 18 + [75] + [None] * 5,
        "cloud_cover": [40] * 24,
    },
}


@pytest.fixture(autouse=True)
def isolated(tmp_path, monkeypatch):
    monkeypatch.setattr(memory, "MEMORY_FILE", tmp_path / "data" / "corrections.json")
    monkeypatch.setattr(calendars, "LINKS_FILE", tmp_path / "data" / "calendars.txt")
    monkeypatch.setattr(weather, "_cache", {"when": 0, "weather": None, "where": None})
    r = httpx.Response(200, json=WEATHER, request=httpx.Request("GET", "https://x"))
    monkeypatch.setattr(weather.httpx, "get", lambda *a, **k: r)


def try_title(title, **simulated):
    return web.post("/api/try", json={"title": title, **simulated}).json()["events"][0]


@pytest.mark.parametrize("title, drawing", [
    ("fut con los cuates 6pm", "soccer"), ("lavar ropa", "laundry"), ("cita con fer 💕", "date"),
    ("cita con el doctor", "doctor"), ("fiesta de luis", "party"), ("fiesta con amigos", "party"), ("cumple ana", "birthday"),
    ("posada con los primos", "posada"),
    ("boda de mi prima", "wedding"), ("misa domingo", "mass"),
    ("velorio", "mass"), ("bautizo de mi sobrino", "ceremony"), ("ceremonia de graduacion", "ceremony"),
    ("gym pierna", "exercise"), ("cine con dani", "movies"), ("TAREAS", "homework"), ("Leer", "reading"), ("Leer la biblia", "reading"), ("siesta", "rest"), ("taller de lectura escuela", "school"), ("super", "normal"),
])
def test_each_title_gets_its_drawing(title, drawing):
    assert try_title(title)["drawing"] == drawing


@pytest.mark.parametrize("title, activity", [
    ("natación", "swimming"), ("clase de natacion 7am", "swimming"), ("yoga con ana", "yoga"), ("partido de tenis", "tennis"),
    ("tenis de mesa", "table_tennis"), ("clase de guitarra", "guitar"), ("terapia", "therapy"), ("pintar", "painting"),
    ("lucha libre arena mexico", "lucha_libre"), ("ver el partido", "watch_game"), ("carne asada con los primos", "bbq"),
    ("examen de calculo", "exam"), ("videojuegos con dani", "video_games"), ("recoger paquete", "package"),
    ("tomar pastilla 8pm", "pill"), ("tomar agua", "water"), ("agua", "water"), ("comida", "lunch"), ("comida 2pm", "lunch"),
    ("desayuno", "breakfast"), ("cena", "dinner"), ("bañarme", "shower"), ("bañar al perro", "dog_bath"), ("sacar la basura", "trash"),
])
def test_the_catalog_knows_specific_activities(title, activity):
    e = try_title(title)
    assert e["recipe"]["id"] == activity and e["drawing"] == "catalog"


@pytest.mark.parametrize("title", [
    "comprar tenis", "examen de sangre", "cambiar bateria del coche", "servicio de la moto", "cumple de ana en el boliche",
    "fut con los cuates", "gym pierna", "leer", "limpiar la cocina", "pintar las uñas", "junta de avance",
    "comida con mi mamá", "cena con fer 💕", "comida de trabajo", "pagar el agua", "comprar medicina", "comida con amigos",
])
def test_the_catalog_doesnt_meddle(title):
    assert try_title(title)["recipe"] is None


def test_a_correction_beats_the_catalog():
    web.post("/api/correct", json={"title": "natacion", "scene": "Rest"})
    assert try_title("natacion")["drawing"] == "rest"


def test_trips_say_where():
    assert try_title("vuelo a Cancún")["destination"] == "cancun"
    assert try_title("Oaxaca")["drawing"] == "trip"
    assert try_title("ver a Sofía")["drawing"] != "trip"


def test_outdoor_activities_get_rain_notices():
    assert "80%" in try_title("ciclismo", rain=80)["notice"]
    assert try_title("natacion", rain=80)["notice"] is None


def test_full_combination():
    r = try_title("fut con los cuates 6pm", rain=70)
    assert r["hour"] == 18 and "70%" in r["notice"]


def test_no_weird_title_breaks_it():
    for t in ["???", "🙃", "a", "x" * 120]:
        assert try_title(t)["drawing"]


def test_corrections_are_remembered():
    web.post("/api/correct", json={"title": "Ver a Juan 5pm", "scene": "Soccer"})
    assert try_title("ver a juan!!")["source"] == "correction"


def test_a_party_corrected_by_hand_is_drawn_too():
    # a real bug: the scene was right, but the normal day was drawn
    web.post("/api/correct", json={"title": "fiesta con amigos", "scene": "Party"})
    assert try_title("fiesta con amigos")["drawing"] == "party"


def test_every_drawing_exists_on_the_web():
    script = (Path(__file__).parent.parent / "web" / "day.js").read_text("utf-8")
    assert all(f"  {d}: {{" in script for d in DRAWINGS.values())


def test_every_scene_of_the_model_has_a_drawing():
    assert set(web.get("/api/scenes").json()) <= set(DRAWINGS)


def test_rejects_made_up_scenes():
    assert web.post("/api/correct", json={"title": "x", "scene": "Mars"}).status_code == 422


def test_today_without_calendars_brings_the_weather():
    r = web.get("/api/today").json()
    assert r["calendars"] == [] and r["events"] == [] and len(r["weather"]) == 24
    assert r["now"] == {"temperature": 14.6, "raining": False, "clouds": 80}


def test_today_combines_calendar_and_real_weather(monkeypatch):
    monkeypatch.setattr(calendars, "read_all", lambda day: ([
        {"title": "cumple ana", "hour": None, "end": None, "all_day": True},
        {"title": "fut con los cuates", "hour": 18, "end": 19.5, "all_day": False},
    ], []))
    birthday, soccer = web.get("/api/today").json()["events"]
    assert birthday["all_day"] and birthday["hour"]
    assert soccer["end"] == 19.5 and "75%" in soccer["notice"]


def test_if_the_weather_fails_the_calendar_still_works(monkeypatch):
    def blow_up(*a, **k):
        raise httpx.ConnectError("no internet")
    monkeypatch.setattr(weather.httpx, "get", blow_up)
    monkeypatch.setattr(calendars, "read_all", lambda day: ([
        {"title": "fut", "hour": 18, "end": 19, "all_day": False}], []))
    r = web.get("/api/today").json()
    assert len(r["events"]) == 1 and r["now"] is None and len(r["problems"]) == 1


def test_a_bad_link_explains_what_to_do():
    r = web.post("/api/calendars", json={"link": "hola"})
    assert r.status_code == 400 and "https://" in r.json()["detail"]


def test_tomorrow_uses_the_right_day_and_weather(monkeypatch):
    two_days = {"current": WEATHER["current"], "hourly": {
        "temperature_2m": [15.0] * 48, "precipitation_probability": [0] * 42 + [90] * 6, "cloud_cover": [0] * 48}}
    r = httpx.Response(200, json=two_days, request=httpx.Request("GET", "https://x"))
    monkeypatch.setattr(weather.httpx, "get", lambda *a, **k: r)
    asked = []
    def read_day(day):
        asked.append(day)
        return [{"title": "fut", "hour": 18, "end": 19, "all_day": False}], []
    monkeypatch.setattr(calendars, "read_all", read_day)
    assert web.get("/api/today").json()["events"][0]["notice"] is None
    tomorrow = web.get("/api/tomorrow").json()
    assert "90%" in tomorrow["events"][0]["notice"] and len(tomorrow["weather"]) == 24 and tomorrow["now"] is None
    assert (asked[1] - asked[0]).days == 1


def test_never_suggests_an_hour_when_you_are_busy(monkeypatch):
    rain_at_noon = {"now": None, "hours": [], "tomorrow": [
        {"hour": h, "rain": 80 if h in (12, 13) else 0, "temperature": 20, "clouds": 0} for h in range(24)]}
    monkeypatch.setattr(weather, "real", lambda *where: rain_at_noon)
    monkeypatch.setattr(calendars, "read_all", lambda day: ([
        {"title": "clase de calculo", "hour": 9, "end": 12, "all_day": False},
        {"title": "pasear al perro", "hour": 12, "end": 13, "all_day": False}], []))
    assert "2 pm" in web.get("/api/tomorrow").json()["events"][1]["notice"]
