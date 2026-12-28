"""The server: puts together your calendars, the classifier and the weather, and answers what to draw.

    python -m uvicorn server.main:app --reload
    http://127.0.0.1:8000        the app
    http://127.0.0.1:8000/docs   to try each route by hand
"""
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timedelta
from functools import lru_cache
from math import ceil
from pathlib import Path
from typing import Annotated

import httpx
import joblib
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from catalog import catalog
from classifier.train import MODEL_FILE
from server import calendars, memory, weather
from server.hours import event_hour, remove_hour
from server.notices import activity, make_notice
from server.texts import english, speaker

logging.getLogger("httpx").setLevel(logging.WARNING)  # otherwise it would log the calendar's secret link


@asynccontextmanager
async def on_start(_):
    if MODEL_FILE.exists():
        model().classify(["hola"])  # loads everything up front so the first title isn't slow
    yield


app = FastAPI(title="Your day in pixel art", lifespan=on_start)

IN_DOUBT = "Normal day"
# Which drawing from web/day.js goes with each scene.
DRAWINGS = {
    "Doctor": "doctor", "Soccer": "soccer", "Laundry": "laundry", "Romantic date": "date",
    "Party": "party", "Birthday": "birthday", "Posada": "posada", "School": "school",
    "Homework": "homework", "Work": "work", "Friends": "friends", "Family": "family",
    "Exercise": "exercise", "Trip": "trip", "Concert": "concert", "Movies": "movies", "Pet": "pet",
    "Grooming": "grooming", "Bills": "bills", "Home": "cleaning", "Car": "car",
    "Paperwork": "paperwork", "Ceremony": "ceremony", "Mass": "mass", "Wedding": "wedding",
    "Shopping": "shopping", "Reading": "reading", "Rest": "rest", "Normal day": "normal",
}


@lru_cache
def model():
    if not MODEL_FILE.exists():
        raise HTTPException(503, "The model isn't trained yet: python -m classifier.train")
    return joblib.load(MODEL_FILE)


class Trial(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    rain: int = Field(0, ge=0, le=100)
    temperature: int = Field(20, ge=-10, le=45)


class Correction(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    scene: str


class Link(BaseModel):
    link: str = Field(min_length=1, max_length=2000)


def pick_scene(title, calendar=None):
    """1) your correction, 2) the catalog, 3) the model if it's sure, 4) the calendar's name, 5) a normal day (an LLM could go here)."""
    saved = memory.recall(title)
    if saved:
        return {"scene": saved, "confidence": 1.0, "source": "correction"}
    if catalog.is_a_subject(title):
        return {"scene": "School", "confidence": 1.0, "source": "catalog"}
    activity = catalog.find(title)
    if activity:
        return {"scene": activity["scene"], "confidence": 1.0, "source": "catalog", "activity": activity}
    if catalog.mentions_a_subject(title):
        return {"scene": "School", "confidence": 1.0, "source": "catalog"}
    if catalog.is_just_a_place(title):  # "Oaxaca", nothing else
        return {"scene": "Trip", "confidence": 1.0, "source": "catalog"}
    scenes, confidences = model().classify([title])
    scene, confidence = str(scenes[0]), float(confidences[0])
    if confidence >= model().min_confidence:
        return {"scene": scene, "confidence": confidence, "source": "model"}
    hint = catalog.scene_of_calendar(calendar)
    if hint:  # "Taller 3" in the calendar "Escuela"
        return {"scene": hint, "confidence": confidence, "source": "calendar"}
    return {"scene": IN_DOUBT, "confidence": confidence, "source": "doubt", "guess": scene}


def prepare(title, hours, hour=None, end=None, all_day=False, start=8, busy=(), calendar=None, say=english):
    """Gives an event its scene, its drawing and its notice."""
    r = pick_scene(remove_hour(title), calendar)
    found = r.pop("activity", None)
    if hour is None:
        hour = event_hour(title, r["scene"], found["hour"] if found else None)
    return r | {
        "title": title,
        "hour": hour,
        "end": end,
        "all_day": all_day,
        "drawing": "catalog" if found else DRAWINGS[activity(r["scene"], title)],
        "recipe": catalog.recipe(found) if found else None,
        "destination": catalog.destination(title) if r["scene"] == "Trip" else None,
        "notice": make_notice(r["scene"], title, hour, hours, end, start, busy, place=found["place"] if found else None, say=say),
    }


def city(latitude: float = Query(weather.CDMX[0], ge=-90, le=90), longitude: float = Query(weather.CDMX[1], ge=-180, le=180)):
    """The coordinates of the city you picked: its center, never where you are."""
    return latitude, longitude


City = Annotated[tuple, Depends(city)]


@app.get("/api/today")
def today(where: City, lang: str = "en"):
    now = datetime.now(calendars.ZONE)
    return build_day(now.date(), "today", speaker(lang), where, start=now.hour + 1)  # doesn't suggest hours that are gone


@app.get("/api/tomorrow")
def tomorrow(where: City, lang: str = "en"):
    """The same for tomorrow: a notice is more useful the night before."""
    return build_day(calendars.today() + timedelta(days=1), "tomorrow", speaker(lang), where) | {"now": None}


def build_day(date, which, say, where, start=8):
    """Your real day. If the weather or a calendar fails, the rest still works and it says what was missing."""
    problems, forecast = [], {"now": None, "today": [], "tomorrow": []}
    try:
        forecast = weather.real(*where)
    except (httpx.HTTPError, KeyError, ValueError):
        problems.append(say("I couldn't get the weather. I'll try again in a few minutes."))
    found, connected = calendars.read_all(date)
    problems += [f"{c['name']}: {say(c['problem'])}" for c in connected if c["problem"]]
    return {
        "calendars": connected,
        "events": [prepare(hours=forecast[which], start=start, busy=busy_hours(found, skip=e), say=say, **e) for e in found],
        "weather": forecast[which],
        "now": forecast["now"],
        "problems": problems,
    }


def busy_hours(events, skip):
    """The hours when you already have another plan, so they aren't suggested."""
    return {
        h for e in events if e is not skip and not e["all_day"]
        for h in range(int(e["hour"]), max(int(e["hour"]) + 1, ceil(e["end"])))
    }


# POST instead of GET so the title, which may be private, isn't written in the address.
@app.post("/api/try")
def try_plan(p: Trial, lang: str = "en"):
    """A made-up event with made-up weather, to play with the combinations."""
    # the scene doesn't depend on the weather, so first get the hour and then simulate the rain there
    hour = prepare(p.title, [])["hour"]
    hours = weather.simulate(int(hour), p.rain, p.temperature)
    return {"events": [prepare(p.title, hours, say=speaker(lang))], "weather": hours, "now": None, "problems": []}


@app.post("/api/calendars")
def connect_calendar(data: Link):
    try:
        calendars.connect(data.link)
    except calendars.CalendarError as e:
        raise HTTPException(400, str(e))
    return {"ok": True}


@app.delete("/api/calendars/{number}")
def disconnect_calendar(number: int):
    calendars.disconnect(number)
    return {"ok": True}


@app.get("/api/scenes")
def scenes():
    return sorted(model().regression.classes_.tolist())


@app.post("/api/correct")
def correct(c: Correction):
    if c.scene not in scenes():
        raise HTTPException(422, "That scene doesn't exist")
    memory.correct(remove_hour(c.title), c.scene)
    return {"ok": True}


app.mount("/", StaticFiles(directory=Path(__file__).parent.parent / "web", html=True))
