import pytest

from server.hours import event_hour, remove_hour, find_hour


@pytest.mark.parametrize("title, hour", [
    ("fut 6pm", 18), ("dentista a las 5", 17), ("junta a las 9", 9), ("cine 8:30 pm", 20.5),
    ("vuelo 12am", 0), ("comida 12 pm", 12), ("correr 5k", None), ("cumple 21 dani", None), ("cena a las 20:15", 20.25),
])
def test_find_hour(title, hour):
    assert find_hour(title) == hour


def test_without_an_hour_uses_the_scene_hour():
    assert event_hour("fut con los cuates", "Soccer") == 18


def test_remove_hour():
    assert [remove_hour(t) for t in ("fut 6pm", "dentista a las 5:30 pm hoy", "junta a las 9", "8pm", "cumple 21 dani")] == [
        "fut", "dentista hoy", "junta", "8pm", "cumple 21 dani"]
