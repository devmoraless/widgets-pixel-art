# Recipe: adding a scene

Try the catalog first: if the pieces in `web/pieces.js` are enough, one line in `catalog/activities.json` does it. This recipe is for scenes that deserve their own drawing.

Example: Beach. First add it as a category, with its titles, in `classifier/titles.csv`.

1. **Draw it** in `web/more-scenes.js` with a function `beach(s, T)`. Copy the structure of `dinner` if it's indoors (it starts with `room`) or `rooftop` if it's outdoors (it starts with `city` and ends with `rain`).
   - `s.h` hour, `s.n` night (0 to 1), `s.r` rain (0 to 1), `s.cold`, `T` the animation clock.
   - `cut(() => ...)` gives a dark outline to whatever you draw inside.
   - `guy({ x, y, T, d, pose, hold })` is the character. `patrol(T, a, b, v)` makes it walk back and forth.
2. **Put it in the day** in `web/day.js`, inside `DRAWINGS`: what is drawn, how long it lasts and what comes before. If it's under a roof, add it to `INDOORS` or `LIT` too.
3. **Connect it** in `server/main.py`, in `DRAWINGS`: `"Beach": "beach"`.
4. **Usual hour** in `server/hours.py`, in case the title doesn't have one.
5. **Weather notice**, only if it helps, in `server/notices.py`, with its test.
6. **Test** in `tests/test_server.py` that a real title gets to your drawing.
7. **Look at it** at 9 am, at 6 pm and at night, with 0% and 90% rain, at several moments of the animation: nobody should float, slide or walk backwards.
