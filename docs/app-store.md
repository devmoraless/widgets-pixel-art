# Publishing on the App Store

## Before selling

- [ ] **Weather.** The free Open-Meteo API is only for non-commercial use. Move to WeatherKit or pay a plan before charging. Then update `PRIVACY.md`.
- [ ] **Name.** "Pixel Days", a calendar app, is already on the App Store. Pick a name that can't be mixed up with it.
- [ ] **Account.** The seller's name and the bank account are those of the owner of the Apple Developer account. They must accept the Paid Apps Agreement and fill in bank and taxes in App Store Connect > Business. Without that, the plans don't show up, not even in tests.
- [ ] **Small Business Program**, to pay 15% instead of 30%.
- [ ] **Try it on a real iPhone** with TestFlight: buy, cancel, restore and let it expire. Purchases there are free.

## The memberships

App Store Connect > Subscriptions > one group, `Pixel Day Plus`, with the first two at the same level. The one for life goes apart, in In-App Purchases, as **Non-Consumable**: it is paid once. The ids can't change: `mobile/shop.js` uses them.

| Plan | Product ID | Type | Suggested price |
| --- | --- | --- | --- |
| Monthly | `com.devmoraless.pixelday.plus.month` | Subscription, 1 month | MX$29 · US$1.99 |
| Every 6 months | `com.devmoraless.pixelday.plus.sixmonths` | Subscription, 6 months | MX$129 · US$7.99 |
| For life | `com.devmoraless.pixelday.plus.lifetime` | Non-Consumable | MX$399 · US$19.99 |

The app shows whatever price Apple gives. To change it, you don't touch the code. Each plan needs its name and description in English and Spanish, and a screenshot of the Plus screen for the review.

What is free and what comes with Plus: `plus: true` in `web/closet.js`. Your own city, the landscapes and all the scenes are free. Without permission for the location, picking any city is free too: Apple asks for a way to use the app without it.

Whoever has a membership and buys the one for life keeps being charged for the first one until they cancel it: Apple doesn't do it. The app warns them and takes them there.

## Building and sending it

```bash
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios
```

`submit` leaves it in TestFlight. From there it is sent to review.

## What to fill in

- **Privacy policy:** `https://github.com/devmoraless/widgets-pixel-art/blob/main/PRIVACY.md`
- **Terms:** Apple's standard license. Its link must also be in the description.
- **Data collected:** approximate location, only for the app to work, not linked to you and not used for tracking.
- **Screenshots:** if one shows something from Plus, it must say so.
- **Notes for the review:** "Plus unlocks 8 clothes, 6 pets and picking any of the 16 cities. Tap Closet, then anything with a padlock. The app reads the calendar of the iPhone: with no events it draws an ordinary day."

## Tests

```bash
pip install playwright && playwright install webkit
cd mobile && node build-page.js && cd ..
pytest tests/e2e
```

They open the real page and the real code of the phone in WebKit, with a pretend App Store. They can't check Apple's own payment sheet: that is what TestFlight is for.
