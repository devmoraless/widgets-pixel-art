"""Gets the hour out of a Spanish title: 'fut 6pm' -> 18, 'dentista a las 5' -> 17."""
import re

WITH_AM_PM = r"\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b"
A_LAS = r"\ba las? (\d{1,2})(?::(\d{2}))?\b"  # "a las 5" = at 5
USUAL_HOUR = {
    "Doctor": 11, "Soccer": 18, "Romantic date": 20, "Home": 13, "Party": 21, "Birthday": 17,
    "School": 9, "Work": 10, "Friends": 15, "Family": 14, "Exercise": 8, "Trip": 12,
    "Concert": 20, "Movies": 19, "Pet": 17, "Car": 11, "Paperwork": 10, "Shopping": 16, "Reading": 20, "Rest": 16,
}


def find_hour(title):
    t = title.lower()
    m = re.search(WITH_AM_PM, t)
    if m:
        h = int(m[1]) % 12 + (12 if m[3] == "pm" else 0)
        return h + int(m[2] or 0) / 60 if int(m[1]) <= 12 and int(m[2] or 0) < 60 else None
    m = re.search(A_LAS, t)
    if m and int(m[1]) < 24 and int(m[2] or 0) < 60:
        h = int(m[1])
        # "a las 5" is almost always the afternoon; "a las 9", the morning
        return (h + 12 if 1 <= h <= 7 else h) + int(m[2] or 0) / 60
    return None


def remove_hour(title):
    """'fut 6pm' -> 'fut'. The hour is just noise for the model. If nothing is left, keeps the title as is."""
    without = re.sub(rf"(\ba las? )?{WITH_AM_PM}|{A_LAS}", " ", title, flags=re.IGNORECASE)
    return " ".join(without.split()) or title


def event_hour(title, scene, usual=None):
    h = find_hour(title)
    return h if h is not None else usual or USUAL_HOUR.get(scene, 12)
