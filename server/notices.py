"""Where weather meets your plans. Plain rules, no AI: free, fast and easy to test.

Principle: only speak up when it helps, and give the probability without promising anything.
"""
from math import ceil

from classifier.model import clean

MIGHT_RAIN = 30  # below this: no notice
WILL_RAIN = 60  # from here on: almost certain
COLD = 12  # °C
HOT = 28

# Words found in Spanish titles. Things done from home need no notice, and running isn't the same as the gym.
HOMEWORK = {"tarea", "tareas", "estudiar", "repasar"}
CHURCH = {
    "misa", "misas", "iglesia", "rosario", "rezo", "oracion", "novenario",
    "funeral", "velorio", "velacion", "entierro", "sepelio", "cremacion",
}
ONLINE = {"zoom", "meet", "teams", "online", "linea", "virtual"}
OUTDOORS = {"correr", "corrida", "running", "trotar", "bici", "bicicleta", "caminar", "caminata", "parque", "rodada"}
OPEN_AIR = {"field", "park", "mountain", "beach", "sea", "snow", "garden", "clouds"}  # places from web/pieces.js
VET = {"vet", "veterinario", "veterinaria", "vacuna", "vacunas", "estetica"}


def nice_hour(h):
    """18 -> '6 pm', 9 -> '9 am'"""
    return f"{h % 12 or 12} {'am' if h < 12 else 'pm'}"


def activity(scene, title):
    """Almost always the scene itself. Laundry, homework, posada, wedding and mass are special cases."""
    words = set(clean(title))
    if scene == "Home" and words & {"ropa", "lavanderia", "tender", "lavadora"}:
        return "Laundry"
    if scene == "School" and words & HOMEWORK:  # done at home: no commute, no umbrella
        return "Homework"
    if scene == "Party" and words & {"posada", "posadas", "pinata"}:
        return "Posada"
    # a wedding isn't drawn like a mass or a funeral
    if scene == "Ceremony" and words & {"boda", "bodas"}:
        return "Wedding"
    # masses and farewells go in a quiet church, not in the hall with balloons
    if scene == "Ceremony" and words & CHURCH:
        return "Mass"
    return scene


def best_hour(hour, weather, dry_hours, start=8, end=18, busy=(), free_hours=1):
    """The closest hour with as many dry hours in a row as needed.

    It never suggests hours that are already gone ("start") or when you have something else ("busy").
    """
    rain = {w["hour"]: w["rain"] for w in weather}
    good = [
        h for h in range(max(8, start), end - dry_hours + 1)
        if all(rain.get(h + i, 100) < MIGHT_RAIN for i in range(dry_hours))
        and not any(h + i in busy for i in range(free_hours))
    ]
    return min(good, key=lambda h: abs(h - hour), default=None)


# Plans that only care about rain: what to do if it's almost certain, and what to do if it's just possible.
# None: a "might rain" isn't worth bothering you.
IF_IT_RAINS = {
    "Soccer": ("during your match", "Pack a change of clothes.", "Pack a towel just in case."),
    "Party": ("around your party", "Take an umbrella and leave early.", None),
    "Birthday": ("around the birthday", "If it's outdoors, look for some cover.", "Have a plan with a roof."),
    "Posada": ("at the posada", "Find a roof for the piñata.", "Think of a covered spot for the piñata."),
    "Wedding": ("at the wedding", "Take an umbrella and mind your shoes.", "Pack an umbrella."),
    "School": ("around school time", "Take an umbrella and leave early.", None),
    "Friends": ("when you meet up", "Pick a place with a roof.", "Better pick a place with a roof."),
    "Trip": ("around your trip", "Leave extra time for traffic.", None),
    "Concert": ("at the concert", "Take a raincoat: umbrellas aren't always allowed in.", "Pack a raincoat."),
}


def make_notice(scene, title, hour, weather, end=None, start=8, busy=(), place=None):
    """weather: list of {"hour": 18, "rain": 70, "temperature": 16}. Returns a text or None.

    It looks at the worst hour of the event; if there's no end time, it assumes 2 hours.
    "place" comes from the catalog: it tells us for sure if the activity is outdoors.
    """
    words = set(clean(title))
    what = activity(scene, title)
    if words & ONLINE:
        return None
    if place:
        what = "Outdoors" if place in OPEN_AIR else "Indoors"

    begins = int(hour)
    ends = max(begins + 1, ceil(end)) if end else begins + (3 if what == "Laundry" else 2)
    during = [w for w in weather if begins <= w["hour"] < ends]
    if not during:
        return None
    rain = round(max(w["rain"] for w in during))
    lowest = round(min(w["temperature"] for w in during))
    highest = round(max(w["temperature"] for w in during))

    if what == "Laundry" and rain >= MIGHT_RAIN:
        other = best_hour(begins, weather, dry_hours=3, start=start, busy=busy)  # how long it takes to dry
        if other is None:
            return f"{rain}% chance of rain. It won't dry, better do it another day."
        return f"{rain}% chance of rain and it'll get soaked. Better hang it at {nice_hour(other)}."

    if what == "Romantic date":
        tips = []
        if lowest <= COLD:
            tips.append(f"It'll be cold, {lowest}°. Take a jacket.")
        if rain >= MIGHT_RAIN:
            tips.append(f"{rain}% chance of rain: umbrella for two.")
        return " ".join(tips) or None

    walk = what == "Pet" and not words & VET
    outside = what == "Outdoors" or (what == "Exercise" and words & OUTDOORS)
    if (walk or outside) and rain >= MIGHT_RAIN:
        length = ends - begins
        other = best_hour(begins, weather, length, start, end=21, busy=busy, free_hours=length)
        when = "during the walk" if walk else "while you're out there"
        if other is not None:
            return f"{rain}% chance of rain {when}. Better go at {nice_hour(other)}."
        return f"{rain}% chance of rain {when}. " + ("Keep it short and take an umbrella." if walk else "Have a plan B with a roof.")

    if what in IF_IT_RAINS and rain >= MIGHT_RAIN:
        when, certain, possible = IF_IT_RAINS[what]
        if rain >= WILL_RAIN:
            return f"{rain}% chance of rain {when}. {certain}"
        if possible:
            return f"It might rain {when} ({rain}%). {possible}"

    if highest >= HOT:
        if walk:
            return f"It'll be hot, {highest}°. The pavement burns paws: stick to the shade and take water."
        if outside or what == "Soccer":
            return f"It'll be hot, {highest}°. Take extra water."
    if lowest <= COLD and what in {"Party", "Posada", "Concert", "Friends", "Outdoors"}:
        return f"It'll be cold, {lowest}°. Take a jacket."
    return None
