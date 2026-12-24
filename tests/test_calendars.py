from datetime import date

import httpx
import pytest

from server import calendars

ICS = """BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//prueba//ES
BEGIN:VEVENT
UID:1
SUMMARY:Fut con los cuates
DTSTART:20261225T000000Z
DTEND:20261225T013000Z
END:VEVENT
BEGIN:VEVENT
UID:2
SUMMARY:Clase de inglés
DTSTART;TZID=America/Mexico_City:20261203T190000
DTEND;TZID=America/Mexico_City:20261203T210000
RRULE:FREQ=WEEKLY;BYDAY=TH
END:VEVENT
BEGIN:VEVENT
UID:3
SUMMARY:Cumple Ana
DTSTART;VALUE=DATE:20261224
DTEND;VALUE=DATE:20261225
END:VEVENT
BEGIN:VEVENT
UID:4
SUMMARY:Cancelado
STATUS:CANCELLED
DTSTART;TZID=America/Mexico_City:20261224T100000
DTEND;TZID=America/Mexico_City:20261224T110000
END:VEVENT
BEGIN:VEVENT
UID:5
SUMMARY:De ayer
DTSTART;TZID=America/Mexico_City:20261223T220000
DTEND;TZID=America/Mexico_City:20261224T000000
END:VEVENT
BEGIN:VEVENT
UID:6
SUMMARY:Cena de Navidad
DTSTART;TZID=America/Mexico_City:20261224T213000
DTEND;TZID=America/Mexico_City:20261225T020000
END:VEVENT
END:VCALENDAR
""".replace("\n", "\r\n").encode()
SECRET = "https://calendar.google.com/calendar/ical/yo/private-abc123/basic.ics"


@pytest.fixture(autouse=True)
def temp_folder(tmp_path, monkeypatch):
    monkeypatch.setattr(calendars, "LINKS_FILE", tmp_path / "data" / "calendars.txt")


def respond(monkeypatch, status, content=b""):
    r = httpx.Response(status, content=content, request=httpx.Request("GET", SECRET))
    monkeypatch.setattr(calendars.httpx, "get", lambda *a, **k: r)


def test_reads_the_day_in_mexico_city_time():
    day = calendars.read_events(ICS, date(2026, 12, 24))
    assert [(e["title"], e["hour"], e["end"]) for e in day] == [
        ("Cumple Ana", None, None),
        ("Fut con los cuates", 18, 19.5),  # it came in UTC, dated the next day
        ("Clase de inglés", 19, 21),  # repeats every Thursday
        ("Cena de Navidad", 21.5, 24),  # ends tomorrow
    ]


def test_connect_saves_only_if_it_works(monkeypatch):
    respond(monkeypatch, 404)
    with pytest.raises(calendars.CalendarError):
        calendars.connect(SECRET)
    assert not calendars.connected()
    respond(monkeypatch, 200, ICS)
    calendars.connect(SECRET)
    assert calendars.connected()
    calendars.disconnect(0)
    assert not calendars.connected()


@pytest.mark.parametrize("bad", ["hola", "http://x.com/a.ics", "file:///etc/passwd"])
def test_rejects_what_is_not_a_link(bad):
    with pytest.raises(calendars.CalendarError):
        calendars.connect(bad)


def test_a_page_that_is_not_a_calendar(monkeypatch):
    respond(monkeypatch, 200, b"<html>inicia sesion</html>")
    with pytest.raises(calendars.CalendarError):
        calendars.connect(SECRET)


def test_the_secret_link_never_shows_in_errors(monkeypatch):
    def blow_up(*a, **k):
        raise httpx.ConnectError(SECRET)
    monkeypatch.setattr(calendars.httpx, "get", blow_up)
    with pytest.raises(calendars.CalendarError) as e:
        calendars.connect(SECRET)
    assert "abc123" not in str(e.value) and e.value.__cause__ is None


def with_name(name, title):
    return (
        f"BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:x\r\nX-WR-CALNAME:{name}\r\nBEGIN:VEVENT\r\nUID:9\r\nSUMMARY:{title}\r\n"
        "DTSTART;TZID=America/Mexico_City:20261224T130000\r\nDTEND;TZID=America/Mexico_City:20261224T150000\r\n"
        "END:VEVENT\r\nEND:VCALENDAR\r\n"
    ).encode()


def test_merges_calendars_and_survives_one_failing(monkeypatch):
    have = {"https://a/1.ics": ICS, "https://a/2.ics": with_name("School", "TAREAS")}
    monkeypatch.setattr(calendars, "download", lambda link: have[link])
    for link in have:
        calendars.connect(link)
    events, which = calendars.read_all(date(2026, 12, 24))
    assert [e["title"] for e in events][:2] == ["Cumple Ana", "TAREAS"]
    assert which[1] == {"name": "School", "count": 1, "problem": None}

    def first_one_fails(link):
        if link.endswith("1.ics"):
            raise calendars.CalendarError("no")
        return have[link]
    monkeypatch.setattr(calendars, "download", first_one_fails)
    events, which = calendars.read_all(date(2026, 12, 24))
    assert [e["title"] for e in events] == ["TAREAS"] and which[0]["problem"]

    calendars.disconnect(0)
    assert calendars.links() == ["https://a/2.ics"]


def test_does_not_connect_the_same_one_twice(monkeypatch):
    respond(monkeypatch, 200, ICS)
    calendars.connect(SECRET)
    with pytest.raises(calendars.CalendarError):
        calendars.connect(SECRET)
    assert len(calendars.links()) == 1
