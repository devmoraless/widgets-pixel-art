"""Where weather meets your plans. Plain rules, no AI: free, fast and easy to test.

Principle: only speak up when it helps, and give the probability without promising anything.
"""
from math import ceil

from classifier.model import clean, group
from server.texts import english

MIGHT_RAIN = 30  # below this: no notice
WILL_RAIN = 60  # from here on: almost certain
COLD = 12  # °C
HOT = 28

# Words from the title, in any language. Things done from home need no notice, and running isn't the same as the gym.
HOMEWORK, CHURCH, LAUNDRY = group("homework"), group("church"), group("laundry")
POSADA, WEDDING, ONLINE = group("posada"), group("wedding"), group("online")
OUTDOORS, VET = group("outdoors"), group("vet")
OPEN_AIR = {"field", "park", "mountain", "beach", "sea", "snow", "garden", "clouds"}  # places from web/pieces.js


def nice_hour(h):
    """18 -> '6 pm', 9 -> '9 am'"""
    return f"{h % 12 or 12} {'am' if h < 12 else 'pm'}"


def activity(scene, title):
    """Almost always the scene itself. Laundry, homework, posada, wedding and mass are special cases."""
    words = set(clean(title))
    if scene == "Home" and words & LAUNDRY:
        return "Laundry"
    if scene == "School" and words & HOMEWORK:  # done at home: no commute, no umbrella
        return "Homework"
    if scene == "Party" and words & POSADA:
        return "Posada"
    # a wedding isn't drawn like a mass or a funeral
    if scene == "Ceremony" and words & WEDDING:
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


def make_notice(scene, title, hour, weather, end=None, start=8, busy=(), place=None, say=english):
    """weather: list of {"hour": 18, "rain": 70, "temperature": 16}. Returns a text or None.

    It looks at the worst hour of the event; if there's no end time, it assumes 2 hours.
    "place" comes from the catalog: it tells us for sure if the activity is outdoors.
    "say" translates: say("It'll be hot, {highest}°. Take extra water.", highest=30).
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
            return say("{rain}% chance of rain. It won't dry, better do it another day.", rain=rain)
        return say("{rain}% chance of rain and it'll get soaked. Better hang it at {hour}.", rain=rain, hour=nice_hour(other))

    if what == "Romantic date":
        tips = []
        if lowest <= COLD:
            tips.append(say("It'll be cold, {lowest}°. Take a jacket.", lowest=lowest))
        if rain >= MIGHT_RAIN:
            tips.append(say("{rain}% chance of rain: umbrella for two.", rain=rain))
        return " ".join(tips) or None

    walk = what == "Pet" and not words & VET
    outside = what == "Outdoors" or (what == "Exercise" and words & OUTDOORS)
    if (walk or outside) and rain >= MIGHT_RAIN:
        length = ends - begins
        other = best_hour(begins, weather, length, start, end=21, busy=busy, free_hours=length)
        when = say("during the walk" if walk else "while you're out there")
        if other is not None:
            return say("{rain}% chance of rain {when}. Better go at {hour}.", rain=rain, when=when, hour=nice_hour(other))
        advice = say("Keep it short and take an umbrella." if walk else "Have a plan B with a roof.")
        return say("{rain}% chance of rain {when}. {advice}", rain=rain, when=when, advice=advice)

    if what in IF_IT_RAINS and rain >= MIGHT_RAIN:
        when, certain, possible = IF_IT_RAINS[what]
        if rain >= WILL_RAIN:
            return say("{rain}% chance of rain {when}. {advice}", rain=rain, when=say(when), advice=say(certain))
        if possible:
            return say("It might rain {when} ({rain}%). {advice}", rain=rain, when=say(when), advice=say(possible))

    if highest >= HOT:
        if walk:
            return say("It'll be hot, {highest}°. The pavement burns paws: stick to the shade and take water.", highest=highest)
        if outside or what == "Soccer":
            return say("It'll be hot, {highest}°. Take extra water.", highest=highest)
    if lowest <= COLD and what in {"Party", "Posada", "Concert", "Friends", "Outdoors"}:
        return say("It'll be cold, {lowest}°. Take a jacket.", lowest=lowest)
    return None
