# Your day in pixel art

It reads your calendar and draws your day: what you're doing, your city and the current weather. If the weather is about to ruin a plan, it tells you.

![Nine scenes of the app: a party, a school class, a soccer match, tacos with friends, a family meal, an event hall, a trip, a hammock and a walk in the park](docs/preview.png)

The scenes are set in Mexico City, and the model reads event titles written in **Spanish** ("fut con los cuates 6pm").

## Run it

On Windows, double-click `start.bat`. The first run installs everything and trains the model, so it takes several minutes. You need [Python](https://www.python.org/downloads/) 3.10 or newer.

On macOS or Linux:

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt spacy
python -m spacy download es_core_news_lg   # optional, about 500 MB: more accurate with it
python -m classifier.train
python -m uvicorn server.main:app --reload
```

Open http://127.0.0.1:8000. At http://127.0.0.1:8000/docs you can try each server route by hand.

With the app running, `widget.bat` (or http://127.0.0.1:8000/?widget) opens it in a small window, with just the drawing and the notice.

To install it on an iPhone, see [mobile/README.md](mobile/README.md).

## Connect your Google Calendar

1. On your computer, open [Google Calendar settings](https://calendar.google.com/calendar/r/settings).
2. On the left, pick a calendar under "Settings for my calendars".
3. Under "Integrate calendar", copy the "Secret address in iCal format".
4. Paste it in the app and press Connect.

That address works like a key: whoever has it can see your calendar. It is stored only in `data/calendars.txt`, which is not uploaded to GitHub. Don't paste it in a chat or in the code. If it leaks, you can reset it on that same Google page and the old one stops working.

Missing events? They are probably in another calendar: Google gives a different address for each one. Press "Connect another" and paste the missing one. Google Tasks are not included in that address.

The app only reads. Any `.ics` link works, not just Google's.

## What happens with "Fut con los cuates", today at 6 pm

1. `server/calendars.py` reads today's events.
2. `server/memory.py` checks if you already corrected that title.
3. `server/hours.py` gets the hour from the title if your calendar doesn't have it.
4. `catalog/catalog.py` looks for a specific activity, such as swimming or guitar. There isn't one here.
5. `classifier/model.py` picks the scene: Soccer. If in doubt, you get a normal day.
6. `server/weather.py` gives the current weather and the hourly forecast.
7. `server/notices.py` combines event and weather: "70% chance of rain during your match".
8. `web/day.js` builds the day, and `web/scenes.js` and `web/more-scenes.js` draw it. Catalog activities are put together by `web/pieces.js`.

## The catalog

172 activities ready to use, each one a short recipe made of shared pieces: 23 places, 49 actions and 16 props.

```json
{"id": "swimming", "words": ["natacion", "nadar", "alberca"], "place": "pool", "do": "swim", "text": "One more lap"}
```

To add one, copy a line of `catalog/activities.json` and change its words and pieces. `python -m pytest` tells you if a piece doesn't exist.

![Twelve catalog activities](docs/catalog.png)

`catalog/subjects.json` holds 285 school subjects ("Hackeo ético", "Cálculo diferencial"), which are drawn as a class. If a title still isn't clear, the calendar's name helps: whatever is in a calendar called "Escuela" is probably a class.

## The model

Three clues (words, pieces of words and spaCy vectors) go into a logistic regression with 24 scenes. The AI only picks the scene: every drawing is made by hand, in code.

| | Result |
| --- | --- |
| 5-fold cross-validation, 705 titles | 75% |
| Exam, 209 titles it never studied | 89% |
| Exam titles it was sure enough to answer | 161, with 4 wrong |

Most titles were made up, so expect a lower score with real calendars.

## Commands

| To | Command |
| --- | --- |
| Run the tests | `python -m pytest` |
| Train again | `python -m classifier.train` |
| Start the server | `python -m uvicorn server.main:app --reload` |

To teach it more, add rows to `classifier/titles.csv` and open `start.bat` again: if the file changed, it trains by itself.

## Credits

- Some of the training titles: [MASSIVE](https://github.com/alexa/massive), by Amazon, CC BY 4.0. They were relabeled with this app's scenes.
- Weather: [Open-Meteo](https://open-meteo.com/), free for non-commercial use.
- Places in `catalog/destinations.json`: [GeoNames](https://www.geonames.org/), CC BY 4.0, and [Unicode CLDR](https://cldr.unicode.org/).
