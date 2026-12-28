# Rules for any agent working here

Read `docs/spec.md` before changing anything big.

## How to work

- Propose a short plan and wait for a yes before touching more than two files.
- One change at a time, with its test. Run `python -m pytest` before saying it's done.
- The owner is learning: explain the why in plain words, and don't solve `tests/test_exercise.py` unless asked.
- If you change drawings, take screenshots at several moments of the animation and look at them. Not crashing doesn't mean it looks right.

## Decisions that don't change without asking

- The AI never generates drawings. It picks a scene and, at most, writes a catalog recipe with pieces that already exist.
- The order is: your correction, the catalog (activities, subjects and places), the model, the calendar's name, a normal day.
- Weather notices are rules in `server/notices.py`, without AI. The web page doesn't repeat those rules.
- A notice always gives the probability and only shows up if the person can do something about it.
- If the model is in doubt, show "Normal day". Never an error or an empty screen.
- Titles are private: they don't go in the address (GET), in logs or to external services.
- Don't open or copy `data/calendars.txt`: it holds the secret calendar links. Don't write them in errors either.
- Calendars are read-only.
- Your location is approximate, stays on the phone and only goes, rounded to one decimal, to the weather service.
- "Test" rows in `titles.csv` never move to "Train" and are never used for tuning.

## The iPhone app

- `mobile/` shows the same web page inside an app. The scenes live only in `web/`: never copy them.
- The phone has no server: `mobile/page/brain.js` repeats the Python decisions. If you change one, change the other; `tests/test_mobile.py` compares them.
- The widget only shows pictures that `mobile/page/widget.js` paints with the scenes in `web/`. New library, permission or widget size: raise `version` in `mobile/app.json`.
- If you change `titles.csv` or the model, run `python -m classifier.export` too.

## Drawing

- 240 x 240 canvas. From row 188 down is the day bar.
- No loose colors: each pixel has a tone (0 dark to 5 light) and a ramp (0 palette, 1 red, 2 skin, 3 yellow, 4 green).
- More ramps, for hair, skin and pets, in `RAMP` (`web/look.js`). Never write 2 for something that isn't skin: it takes the color of the character.
- For a new scene, follow `docs/scene-recipe.md`.

## Style

- Names, comments and texts in English. Each new text of the app also goes in `web/texts/es.json`; `tests/test_texts.py` tells you if one is missing.
- What people write in their calendar goes in `catalog/languages/`, never in the code.
- Simple Python, short functions. JavaScript without libraries or build steps.
