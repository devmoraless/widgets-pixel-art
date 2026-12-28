# Version 1

**In one sentence:** your day in pixel art, with what you're going to do and the weather you'll get.

**For whom:** everyone. First tested with students in Mexico City.

## What it does

- Reads your calendars for today (one or several) and draws each event, in your city, at its time.
- Also shows tomorrow, so the notice arrives the night before.
- Shows the current temperature, small, below the time.
- The scene changes before, during and after the event.
- The weather is visible in the drawing.
- If the weather affects your plan, a notice suggests what to do.
- If you correct a scene, it remembers.
- A catalog of 172 specific activities (swimming, guitar, therapy...) with their own scene, and trips that show the destination.

## Scenes

| Scene | Drawing | Weather notice |
| --- | --- | --- |
| Doctor | Clinic | No |
| Soccer | Pitch | Rain: change of clothes. Heat: water |
| Laundry | Rooftop | Rain: suggests another hour |
| Romantic date | Dinner for two | Cold: jacket. Rain: umbrella |
| Party | Dance floor | Rain: umbrella. Cold: jacket |
| Posada | Party with a piñata | Rain: a roof for the piñata. Cold: jacket |
| Birthday | Party with a cake | Rain: a plan with a roof |
| School | Classroom | Rain: umbrella and leave early. Not for online classes |
| Homework | Your desk | No |
| Work | Office | No |
| Friends | Tacos on a terrace, with an awning if it rains | Rain: a place with a roof. Cold: jacket |
| Family | Meal at home, with a Christmas tree in December | No |
| Exercise | Gym | Only outdoors. Rain: another hour. Heat: water |
| Trip | Airport | Rain: leave extra time |
| Concert | Stage and crowd | Rain: raincoat. Cold: jacket |
| Movies | Theater | No |
| Pet | Walk in the park | Rain: another hour. Heat: shade. Not for the vet |
| Grooming | Barbershop | No |
| Bills | Desk with bills | No |
| Home | Cleaning the house | No |
| Car | Garage | No |
| Paperwork | Endless line | No |
| Ceremony | Event hall with families at their tables | No |
| Mass and funerals | Quiet church | No |
| Wedding | Church with the newlyweds | Rain: umbrella |
| Shopping | Mall | No |
| Reading | Armchair, with what you imagine | No |
| Rest | Hammock | No |
| Normal day | The city | No |

The classifier knows 24 categories. Wedding, Mass, Posada, Homework and Laundry are variants found by keywords in the title. If in doubt, you get a normal day.

## The catalog

Who decides, in order: your correction, the catalog, the model, and if nobody is sure, a normal day.

- Each activity in `catalog/activities.json` is a recipe: a place, an action, a few props and a line of text. `web/pieces.js` knows how to draw those pieces.
- `catalog/languages/` says how each activity is written in six languages. All of them are searched at once.
- It's free, instant and works offline. No AI runs when you use it.
- It stays out of the way when you are buying, paying or fixing something: "comprar tenis" is shopping, not tennis.
- Activities outdoors get weather notices by themselves.
- Next: for something very rare that isn't in the catalog, an AI writes a recipe with these same pieces. It would only receive the activity, never the whole title, and `tests/test_catalog.py` has the checks its recipes must pass.

## The closet

You dress your character and pick a pet in `web/closet.js`. Until you open it, everything looks as always.

- `web/look.js` draws your skin, hair, clothes and accessories. In the scenes, whoever has no `hair` of their own is you.
- Your clothes go everywhere. Under a helmet, a mask or a chef's hat, your own hat comes off and only your hair stays: that's `helmet: true` in the action. To sleep, bathe or get a haircut, too.
- `web/pets.js` has the pets. Yours takes the place of the cat at the window and the dog in the park, and sleeps when you do.
- It's saved on the phone (AsyncStorage) or in the browser. It never leaves the device.
- `plus: true` marks what comes with Pixel Day Plus. On the iPhone it has a padlock until Apple says you paid; on the computer everything can be used.
- `tests/test_look.py` draws every garment with every hairstyle and accessory. If you add one, it's checked too.

## Your city

Behind every scene is your city: `web/cities.js` has the landmarks of Mexico City, Guadalajara, Monterrey, Puebla, Querétaro and Cancún, and `web/world.js` those of Paris, London, Rome, Madrid, New York, San Francisco, Buenos Aires, Rio de Janeiro, Tokyo and Cairo.

- The iPhone gives the location, approximate only and rounded to one decimal (about 11 km). The closest city within its `reach` is drawn.
- If there is none, a landscape: mountains above 1,500 meters and, if not, a town. The coast can be picked by hand.
- At the end of the page you can pick another city, with its weather, or a landscape, with the weather where you are.
- Without permission and without a city: a town, no weather and a line that explains it.
- The computer doesn't know where you are: it starts in Mexico City and you can pick another.
- The sky follows the phone's clock, like your calendar, even if you pick a city on the other side of the world.
- With `abroad: true` the taco stand sells snacks and the rooftop has a chimney instead of a water tank.
- Only old monuments and landscapes: some modern ones have rights that get in the way of selling the app.
- On the iPhone, picking a city other than yours comes with Plus. Without your location, it's free.
- To add a city: a function that draws it and a line in `CITIES`. `tests/test_cities.py` draws it in several scenes.

## Christmas

From December 1 to January 6 there is a tree at home. On the night of the 24th, Santa flies past the window and leaves a gift while you sleep; on the 25th the gifts are under the tree. It's in `web/christmas.js` and goes by the date, so it comes back every year.

## Notice thresholds

- Less than 30% rain: nothing. From 30 to 59%: "it might rain". From 60% on: a notice with its percentage.
- Cold: 12 °C or less. Heat: 28 °C or more.
- It counts the worst hour of the event, not just the first one.
- These are a starting point, to be adjusted with real people.

## What's missing for the iPhone

- [ ] Read the phone's calendars with permission, instead of the secret link.
- [ ] App with Expo and a widget. The widget shows still images; the bar and the motion go in the app.
- [ ] Weather with WeatherKit, included in the developer account.
- [ ] The model with spaCy weighs about 500 MB: it lives on the server or is replaced by Apple's.
- [ ] Notifications: one a day, two at most.

## It's ready when

- [ ] Out of 50 real titles from other people, 45 get the right scene.
- [ ] No title leaves the screen empty.
- [ ] Five people use it for a week and three keep the widget.
