"""FIRST EXERCISE: make "lavar el coche" (washing the car) give a notice too.

1. Delete the line that starts with @pytest.mark.skip
2. Run:  python -m pytest     (it will fail, and that's how it should be)
3. Add the case in server/notices.py. Hint: look at how "Laundry" was done.
4. Run it again until it passes.
"""
import pytest

from server.notices import make_notice
from server.weather import simulate


@pytest.mark.skip(reason="your exercise: delete this line to start")
def test_washing_the_car_in_the_rain():
    notice = make_notice("Car", "lavar el coche", 12, simulate(12, 80, 22))
    assert "80%" in notice
    assert make_notice("Car", "verificacion", 12, simulate(12, 80, 22)) is None
