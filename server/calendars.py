"""Reads your events from your calendars. Read-only: it can't create, change or delete anything.

It uses Google Calendar's "secret address in iCal format" (any .ics link works).
Whoever has that link can see your calendar, so:
- it is stored only on your computer, in data/calendars.txt, which is never uploaded to GitHub
- it is never written in an error or sent to the page
Each calendar has its own link, so you can connect several.
"""
from datetime import datetime, time, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

import httpx
import icalendar
import recurring_ical_events

LINKS_FILE = Path(__file__).parent.parent / "data" / "calendars.txt"
ZONE = ZoneInfo("America/Mexico_City")


class CalendarError(Exception):
    """Carries a message that is ready to show to the person."""


def links():
    """One link per line: in Google, each calendar (Work, School...) has its own."""
    if not LINKS_FILE.exists():
        return []
    return [r.strip() for r in LINKS_FILE.read_text("utf-8").splitlines() if r.strip()]


def save(all_links):
    LINKS_FILE.parent.mkdir(exist_ok=True)
    LINKS_FILE.write_text("\n".join(all_links), "utf-8")


def connected():
    return bool(links())


def disconnect(number):
    """Removes one, by its place in the list."""
    all_links = links()
    if 0 <= number < len(all_links):
        del all_links[number]
        save(all_links)


def connect(link):
    """Tries the link and, only if it works, adds it to the ones you already had."""
    link = link.strip().replace("webcal://", "https://", 1)
    if not link.startswith("https://") or len(link.split()) != 1:
        raise CalendarError("That doesn't look like the link. It should start with https:// and end in .ics. Paste one at a time.")
    if link in links():
        raise CalendarError("That calendar is already connected. Copy the link of another one.")
    read_events(download(link), today())
    save(links() + [link])


def today():
    return datetime.now(ZONE).date()


def download(link):
    try:
        r = httpx.get(link, timeout=15, follow_redirects=True)
    except (httpx.HTTPError, httpx.InvalidURL):
        raise CalendarError("I couldn't reach your calendar. Check your internet connection.") from None
    if r.status_code != 200:
        raise CalendarError("The calendar didn't let me in. Copy the SECRET address in iCal format, not the public one.")
    return r.content


def read_all(day):
    """Merges all your calendars. If one fails, the others still show up.

    Returns the events, with their calendar's name, and, for each calendar, {"name", "count", "problem"}. Never the link.
    """
    events, calendars = [], []
    for n, link in enumerate(links(), 1):
        one = {"name": f"Calendar {n}", "count": 0, "problem": None}
        try:
            content = download(link)
            its_events = read_events(content, day)
            one |= {"name": name_of(content) or one["name"], "count": len(its_events)}
            seen = [{k: v for k, v in e.items() if k != "calendar"} for e in events]
            events += [e | {"calendar": one["name"]} for e in its_events if e not in seen]  # it can be in two calendars
        except CalendarError as e:
            one["problem"] = str(e)
        calendars.append(one)
    return sorted(events, key=_order), calendars


def name_of(content):
    return str(icalendar.Calendar.from_ical(content).get("X-WR-CALNAME", "")).strip()[:60]


def _order(event):
    return -1 if event["hour"] is None else event["hour"]


def read_events(content, day):
    """Returns [{"title", "hour", "end", "all_day"}] in order. Hours are decimals: 18.5 = 6:30 pm."""
    try:
        calendar = icalendar.Calendar.from_ical(content)
        start = datetime.combine(day, time.min, ZONE)
        # recurring_ical_events turns "every Tuesday" into today's event
        found = recurring_ical_events.of(calendar).between(start, start + timedelta(days=1))
    except (ValueError, IndexError, KeyError):
        raise CalendarError("That link doesn't have a calendar I can read.") from None

    events = []
    for e in found:
        if str(e.get("STATUS", "")).upper() == "CANCELLED":
            continue
        title = str(e.get("SUMMARY", "")).strip()[:120] or "Untitled"
        if isinstance(e.start, datetime):
            hour, end = _hour_on(e.start, day), _hour_on(e.end, day)
            if end == 0:  # it ended right at midnight: it belongs to yesterday
                continue
            events.append({"title": title, "hour": hour, "end": max(end, hour), "all_day": False})
        else:
            events.append({"title": title, "hour": None, "end": None, "all_day": True})
    return sorted(events, key=_order)


def _hour_on(moment, day):
    """The hour of that day in Mexico City. Anything from the day before counts as 0; from the day after, as 24."""
    local = moment.replace(tzinfo=ZONE) if moment.tzinfo is None else moment.astimezone(ZONE)
    if local.date() < day:
        return 0
    if local.date() > day:
        return 24
    return local.hour + local.minute / 60
