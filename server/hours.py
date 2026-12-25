"""Gets the hour out of a title: 'fut 6pm' -> 18, 'dentista a las 5' -> 17, 'Zahnarzt um 9 Uhr' -> 9."""
import re

AT = r"(?<!\w)(?:a las|a la|alle ore|at|às|as|um|gegen|alle|ore)"  # "at 5", "a las 5", "às 5", "um 5", "alle 5"
AT_OR_FRENCH = AT.replace("(?:", "(?:à|")  # "à 5h" is an hour, but "dîner à 5" is how many people
WITH_AM_PM = r"(?<!\w)(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)(?!\w)"
WITH_UNIT = r"(?<!\w)(\d{1,2})(?:([h:.])(\d{2})\s*(?:h|uhr)?|\s*uhr|h)(?!\w)"  # 17h30, 17:30, 17.30 Uhr, 17 Uhr, 17h
AFTER_AT = rf"{AT} (\d{{1,2}})(?!\w)"
USUAL_HOUR = {
    "Doctor": 11, "Soccer": 18, "Romantic date": 20, "Home": 13, "Party": 21, "Birthday": 17,
    "School": 9, "Work": 10, "Friends": 15, "Family": 14, "Exercise": 8, "Trip": 12,
    "Concert": 20, "Movies": 19, "Pet": 17, "Car": 11, "Paperwork": 10, "Shopping": 16, "Reading": 20, "Rest": 16,
}


def find_hour(title):
    t = title.lower()
    m = re.search(WITH_AM_PM, t)
    if m:
        h = int(m[1]) % 12 + (12 if m[3][0] == "p" else 0)
        return h + int(m[2] or 0) / 60 if int(m[1]) <= 12 and int(m[2] or 0) < 60 else None
    m = re.search(WITH_UNIT, t)
    if m and int(m[1]) < 24 and int(m[3] or 0) < 60:
        h, sep, uhr = int(m[1]), m[2], "uhr" in m[0]
        said_at = re.search(AT_OR_FRENCH + " $", t[: m.start()])
        # "pagar 12.50" is money and "dormir 8h" is how long, unless something else says it's an hour
        if said_at or uhr or (sep and sep != ".") or (not sep and h >= 10):
            last = 7 if said_at and sep == ":" else 5  # "a las 6:30" is almost always the afternoon; "18h30" already says it
            return (h + 12 if 1 <= h <= last else h) + int(m[3] or 0) / 60
    m = re.search(AFTER_AT, t)
    if m and int(m[1]) < 24:
        h = int(m[1])
        return float(h + 12 if 1 <= h <= 7 else h)  # "a las 9" is the morning
    return None


def remove_hour(title):
    """'fut 6pm' -> 'fut'. The hour is just noise for the model. If nothing is left, keeps the title as is."""
    without = re.sub(rf"(?:{AT_OR_FRENCH} )?(?:{WITH_AM_PM}|{WITH_UNIT})|{AFTER_AT}", " ", title, flags=re.IGNORECASE)
    return " ".join(without.split()) or title


def event_hour(title, scene, usual=None):
    h = find_hour(title)
    return h if h is not None else usual or USUAL_HOUR.get(scene, 12)
