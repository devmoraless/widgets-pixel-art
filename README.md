# Your day in pixel art

It reads your calendar and draws your day: what you're doing, your city and the current weather. If the weather is about to ruin a plan, it tells you.

![Nine scenes of the app: a party, a school class, a soccer match, tacos with friends, a family meal, an event hall, a trip, a hammock and a walk in the park](docs/preview.png)

The scenes are set in your city: six in Mexico and ten around the world, from Paris to Tokyo, or a landscape if you live somewhere else. It understands event titles in **English, Spanish, Portuguese, French, German and Italian**, even mixed in the same calendar. The app itself is in English and Spanish, and follows the language of your phone or browser.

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
{"id": "swimming", "name": "Swimming", "scene": "Exercise", "place": "pool", "do": "swim", "text": "One more lap"}
```

To add one, copy a line of `catalog/activities.json`, change its pieces and write how people call it in each file of `catalog/languages`. `python -m pytest` tells you if a piece doesn't exist or if two activities share the same words.

![Twelve catalog activities](docs/catalog.png)

The language files also hold 548 school subjects ("Hackeo ético", "Linear algebra"), which are drawn as a class. If a title still isn't clear, the calendar's name helps: whatever is in a calendar called "Escuela" is probably a class.

## The model

Three clues (words, pieces of words and spaCy vectors) go into a logistic regression with 24 scenes. The AI only picks the scene: every drawing is made by hand, in code.

| | Result |
| --- | --- |
| 5-fold cross-validation, 2,466 titles | 77% |
| Exam, 445 titles it never studied | 93% |
| Exam titles it was sure enough to answer | 354, with 7 wrong |

In Spanish alone the exam is 90%. The other five languages score higher because their exam is easier: about 47 made-up titles each, and more training examples were written after seeing which kinds it missed. Expect lower scores with real calendars, and have a native speaker review a language before trusting it.

## The closet

The hanger button opens it: tap clothes, accessories, a hairstyle or a pet to use them, slide a shelf to see more and tap a color to change it. You will look like that in every scene, in the widget and on the lock screen.

## Languages

- Every language is searched at once: many people write "meeting con el equipo".
- `catalog/languages/*.json` has the words of each language, and `classifier/titles.csv` its training titles. Don't add a word that means something else in another language: "lecture" is a class in English and reading in French.
- `web/texts/*.json` has the app's texts. To translate the app, copy `es.json` and change the right side. To see it: http://127.0.0.1:8000/?lang=es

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
