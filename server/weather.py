"""Where the weather comes from: the real one (Open-Meteo) or a simulated one for trying things out."""
import time

import httpx

CDMX = (19.427, -99.168)  # the Angel of Independence, if the page doesn't say another city
CACHE_MINUTES = 10  # so it doesn't keep asking for the same thing

_cache = {"when": 0, "weather": None, "where": None}


def simulate(hour, rain, temperature):
    """The rain you picked falls around the event; the rest of the day is almost dry."""
    return [
        {
            "hour": h,
            "rain": rain if hour - 1 <= h <= hour + 2 else min(rain, 10),
            "temperature": temperature,
            "clouds": 0,
        }
        for h in range(24)
    ]


def real(latitude=CDMX[0], longitude=CDMX[1]):
    """The weather in a city. "now" is what is happening; "today" and "tomorrow" are each day's hourly forecast."""
    fresh = time.monotonic() - _cache["when"] < CACHE_MINUTES * 60
    if fresh and _cache["weather"] and _cache["where"] == (latitude, longitude):
        return _cache["weather"]
    r = httpx.get(
        "https://api.open-meteo.com/v1/forecast",
        params={
            "latitude": latitude,
            "longitude": longitude,
            "current": "temperature_2m,precipitation,cloud_cover",
            "hourly": "temperature_2m,precipitation_probability,cloud_cover",
            "timezone": "America/Mexico_City",
            "forecast_days": 2,
        },
        timeout=8,
    )
    r.raise_for_status()
    data = r.json()
    h, c = data["hourly"], data["current"]
    hours = [
        {"hour": i % 24, "temperature": t, "rain": p or 0, "clouds": n or 0}
        for i, (t, p, n) in enumerate(zip(h["temperature_2m"], h["precipitation_probability"], h["cloud_cover"]))
    ]
    weather = {
        "now": {
            "temperature": c["temperature_2m"],
            "raining": (c["precipitation"] or 0) > 0,
            "clouds": c["cloud_cover"] or 0,
        },
        "today": hours[:24],
        "tomorrow": hours[24:],
    }
    _cache.update(when=time.monotonic(), weather=weather, where=(latitude, longitude))
    return weather
