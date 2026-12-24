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
| Rest | Hammock | No |
| Normal day | The city | No |

The classifier knows 23 categories. Wedding, Mass, Posada, Homework and Laundry are variants found by keywords in the title. If in doubt, you get a normal day.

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
