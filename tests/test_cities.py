"""Your city: which one is drawn, that all of them can be drawn, and that nobody learns exactly where you are."""
import json
import re
import shutil
import subprocess

import pytest
from fastapi.testclient import TestClient

from server import weather
from server.main import app
from tests.test_look import ROOT, run

needs_node = pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")

PLACES = {
    "Naucalpan": ([19.5, -99.2], 2280, "cdmx"),
    "Zapopan": ([20.7, -103.4], 1570, "guadalajara"),
    "San Pedro Garza Garcia": ([25.7, -100.4], 640, "monterrey"),
    "Cholula": ([19.1, -98.3], 2150, "puebla"),
    "El Marques": ([20.6, -100.2], 1900, "queretaro"),
    "Playa del Carmen": ([20.6, -87.1], 10, "cancun"),
    "Toluca": ([19.3, -99.7], 2660, "mountains"),
    "San Cristobal": ([16.7, -92.6], 2200, "mountains"),
    "Merida": ([21.0, -89.6], 9, "town"),
    "Versailles": ([48.8, 2.1], 130, "paris"),
    "Heathrow": ([51.5, -0.5], 25, "london"),
    "Ostia": ([41.7, 12.3], 5, "rome"),
    "Getafe": ([40.3, -3.7], 610, "madrid"),
    "Newark": ([40.7, -74.2], 10, "newYork"),
    "Berkeley": ([37.9, -122.3], 50, "sanFrancisco"),
    "La Plata": ([-34.9, -58.0], 20, "buenosAires"),
    "Niteroi": ([-22.9, -43.1], 10, "rio"),
    "Yokohama": ([35.4, 139.6], 20, "tokyo"),
    "Giza": ([30.0, 31.1], 60, "cairo"),
    "Lyon": ([45.8, 4.8], 170, "town"),
    "without elevation": ([45.8, 4.8], None, "town"),
}


@needs_node
def test_the_closest_city_or_a_landscape():
    rows = [{"latitude": p[0], "longitude": p[1], "elevation": e} for p, e, _ in PLACES.values()]
    drawn = run(f"console.log(JSON.stringify([...{json.dumps(rows)}, null].map(cityNear)));")
    assert dict(zip(PLACES, drawn)) == {name: city for name, (_, _, city) in PLACES.items()}
    assert drawn[-1] == "town"  # nobody knows where you are


@needs_node
def test_every_city_can_be_drawn_and_none_looks_like_another():
    seen = run("""
const seen = {};
const crypto = require('crypto');
for (const id of Object.keys(CITIES)) {
  CITY = id;
  for (const draw of [reforma, home, school, park, rooftop, friends])
    for (const [h, n, r] of [[13, 0, 0], [21, 1, 0], [15, 0, 0.8]])
      for (const T of [0.7, 9.3]) {
        mV.fill(0);
        mK.fill(0);
        clip = [0, 0, W, H];
        draw({ id: 'x', h, n, r, wet: r > 0, cold: false, event: {}, christmas: {} }, T);
        if (mV.some(Number.isNaN) || mK.some((k) => !(k === 0 || k <= 5 + EX.length))) throw new Error(id + draw.name);
        seen[[id, draw.name, h, T]] = crypto.createHash('md5').update(Buffer.from(mV.buffer)).digest('hex');
      }
}
console.log(JSON.stringify(seen));""")
    assert len(set(seen.values())) == len(seen)


# mobile/day.js with a pretend iPhone: { granted, position } is what the location answers
PHONE = """
const stored = new Map();
const AsyncStorage = { getItem: async (k) => stored.get(k) ?? null, setItem: async (k, v) => void stored.set(k, v), removeItem: async (k) => void stored.delete(k) };
const phone = { granted: true, position: { latitude: 19.47853, longitude: -99.23961 }, asked: 0 };
const Location = {
  Accuracy: { Lowest: 1 },
  requestForegroundPermissionsAsync: async () => (phone.asked++, { granted: phone.granted }),
  getLastKnownPositionAsync: async () => null,
  getCurrentPositionAsync: async () => { if (!phone.position) throw new Error('no signal'); return { coords: phone.position }; },
};
const Calendar = { requestCalendarPermissions: async () => ({ granted: false }) };
const urls = [];
const each = (x) => Array(48).fill(x);
globalThis.fetch = async (url) => (urls.push(url), { ok: true, json: async () => ({ elevation: 2300,
  current: { temperature_2m: 20, precipitation: 0, cloud_cover: 5 },
  hourly: { temperature_2m: each(20), precipitation_probability: each(0), cloud_cover: each(0) } }) });
"""


def on_the_phone(code):
    day = (ROOT / "mobile" / "day.js").read_text("utf-8")
    day = re.sub(r"^import .*$", "", day, flags=re.M).replace("export ", "")
    script = PHONE + day + "\n(async () => {" + code + "\nprocess.exit(0); })();"
    done = subprocess.run(["node", "-"], input=script, capture_output=True, text=True, encoding="utf-8")
    assert done.returncode == 0, done.stderr[-2000:]
    return json.loads(done.stdout)


@needs_node
def test_the_phone_only_uses_roughly_where_you_are():
    place, urls, stored, asked = on_the_phone("""
const [a] = await Promise.all([readDay('today'), readDay('tomorrow')]);
console.log(JSON.stringify([a.place, urls, [...stored], phone.asked]));""")
    assert place == {"id": None, "latitude": 19.5, "longitude": -99.2, "elevation": 2300}
    assert "19.478" not in json.dumps([urls, stored]) and "99.239" not in json.dumps([urls, stored])
    assert asked == 1  # today and tomorrow, a single question


@needs_node
def test_a_city_you_pick_never_asks_for_your_location():
    place, urls, asked = on_the_phone("""
await savePlace({ id: 'cancun', latitude: 21.161, longitude: -86.851 });
const d = await readDay('today', true);
console.log(JSON.stringify([d.place, urls, phone.asked]));""")
    assert (place["id"], asked) == ("cancun", 0)
    assert "latitude=21.161&longitude=-86.851" in urls[0]


@needs_node
def test_another_city_comes_with_plus():
    place, located, urls = on_the_phone("""
await savePlace({ id: 'cancun', latitude: 21.161, longitude: -86.851 });
const d = await readDay('today', false);
console.log(JSON.stringify([d.place, d.located, urls]));""")
    assert (place["id"], place["latitude"], located) == (None, 19.5, True)
    assert "latitude=19.5" in urls[0]


@needs_node
def test_without_your_location_picking_a_city_is_free():
    place, located, urls = on_the_phone("""
phone.granted = false;
await savePlace({ id: 'cancun', latitude: 21.161, longitude: -86.851 });
const d = await readDay('today', false);
console.log(JSON.stringify([d.place, d.located, urls]));""")
    assert (place["id"], located) == ("cancun", False)
    assert "latitude=21.161" in urls[0]


@needs_node
def test_a_landscape_keeps_your_own_weather():
    place, urls = on_the_phone("""
await savePlace({ id: 'coast' });
const d = await readDay('today');
console.log(JSON.stringify([d.place, urls]));""")
    assert place["id"] == "coast" and "latitude=19.5" in urls[0]


@needs_node
def test_without_permission_it_says_so_and_goes_on():
    place, weather_, problems, urls = on_the_phone("""
phone.granted = false;
const d = await readDay('today');
console.log(JSON.stringify([d.place, d.weather, d.problems, urls]));""")
    assert (place, weather_, urls) == (None, [], [])
    assert any("pick your city" in p for p in problems)


@needs_node
def test_without_signal_it_uses_the_last_place():
    place = on_the_phone("""
await AsyncStorage.setItem('seen', JSON.stringify({ latitude: 20.7, longitude: -103.4 }));
phone.position = null;
console.log(JSON.stringify((await readDay('today')).place));""")
    assert (place["latitude"], place["longitude"]) == (20.7, -103.4)


def test_the_server_asks_for_the_weather_of_the_city_you_picked(monkeypatch):
    asked = []
    monkeypatch.setattr(weather, "real", lambda *where: asked.append(where) or {"now": None, "today": [], "tomorrow": []})
    page = TestClient(app)
    page.get("/api/today", params={"latitude": 21.161, "longitude": -86.851})
    page.get("/api/tomorrow")
    assert asked == [(21.161, -86.851), weather.CDMX]
    assert page.get("/api/today", params={"latitude": 200}).status_code == 422
