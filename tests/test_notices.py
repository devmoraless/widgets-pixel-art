import pytest

from server.notices import make_notice, nice_hour
from server.weather import simulate


def test_soccer_with_heavy_rain_gives_the_probability():
    assert "70%" in make_notice("Soccer", "fut 6pm", 18, simulate(18, 70, 18))


def test_soccer_with_little_rain_stays_quiet():
    assert make_notice("Soccer", "fut 6pm", 18, simulate(18, 29, 18)) is None


def test_soccer_in_between_says_might():
    assert make_notice("Soccer", "fut 6pm", 18, simulate(18, 30, 18)).startswith("It might")


def test_laundry_suggests_a_dry_hour():
    # it rains from 12 to 3: the last hour with 3 dry hours in a row before that is 9
    assert "9 am" in make_notice("Home", "lavar ropa", 13, simulate(13, 80, 22))


def test_laundry_on_a_rainy_day_waits_for_another_day():
    everything = [{"hour": h, "rain": 90, "temperature": 18} for h in range(24)]
    assert "another day" in make_notice("Home", "lavar ropa", 13, everything)


def test_cleaning_a_room_is_home_but_gives_no_notice():
    assert make_notice("Home", "limpiar cuarto", 13, simulate(13, 90, 20)) is None


def test_cold_date():
    assert "jacket" in make_notice("Romantic date", "cena con fer 💕", 20, simulate(20, 0, 9))
    assert make_notice("Romantic date", "cena con fer 💕", 20, simulate(20, 0, 20)) is None


def test_meetings_never_give_notice():
    assert make_notice("Work", "junta zoom", 10, simulate(10, 100, 5)) is None


def test_nice_hours():
    assert [nice_hour(h) for h in (0, 9, 12, 13, 18)] == ["12 am", "9 am", "12 pm", "1 pm", "6 pm"]


@pytest.mark.parametrize("scene, title", [
    ("Party", "fiesta"), ("Birthday", "cumple ana"), ("Party", "posada"), ("Ceremony", "boda de luis"), ("School", "clase"),
    ("Friends", "tacos"), ("Trip", "vuelo"), ("Concert", "zoe"), ("Pet", "pasear al perro"), ("Exercise", "correr"),
])
def test_heavy_rain_gives_notice_for_everything_outdoors(scene, title):
    assert "80%" in make_notice(scene, title, 17, simulate(17, 80, 20))
    assert make_notice(scene, title, 17, simulate(17, 10, 20)) is None


@pytest.mark.parametrize("scene, title", [
    ("School", "TAREAS"), ("School", "clase por zoom"), ("Exercise", "gym"), ("Pet", "vacuna del perro"), ("Ceremony", "misa"),
])
def test_nothing_indoors_gives_notice(scene, title):
    assert make_notice(scene, title, 17, simulate(17, 90, 30)) is None


def test_counts_the_rain_of_the_whole_event():
    weather = [{"hour": h, "rain": 80 if h == 19 else 0, "temperature": 20} for h in range(24)]
    assert "80%" in make_notice("Soccer", "fut", 17, weather, end=20)
    assert make_notice("Soccer", "fut", 17, weather, end=19) is None


def test_never_suggests_an_hour_that_is_gone():
    dry_morning = [{"hour": h, "rain": 0 if h < 13 else 90, "temperature": 20} for h in range(24)]
    assert "10 am" in make_notice("Home", "lavar ropa", 15, dry_morning)
    assert "another day" in make_notice("Home", "lavar ropa", 15, dry_morning, start=14)


def test_hot_walk_with_the_dog():
    assert "paws" in make_notice("Pet", "pasear a rocky", 15, simulate(15, 0, 30))
