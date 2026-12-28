# Pixel Day for iPhone

The same scenes, without the computer: it reads the iPhone's calendar and decides everything on the phone.

## Install it on your iPhone

You need [Node.js](https://nodejs.org) LTS, a free [Expo](https://expo.dev/signup) account and a paid Apple Developer account. No Mac.

Run these from this folder (`mobile`), one by one:

```bash
npm install
npx eas-cli@latest login
npx eas-cli@latest device:create
npx eas-cli@latest build --platform ios --profile preview
```

1. `device:create` gives you a QR code. Scan it with the iPhone you want to use and follow the steps. It has to be done before the build.
2. `build` asks for your Apple account: type it in that window, nowhere else. Accept the options it suggests. Expo compiles the app on its own Macs.
3. When it finishes, scan its QR code with the iPhone to install it. If iOS asks for it, turn on Settings > Privacy & Security > Developer Mode.

Google events only show up if that Google account is added to the iPhone, with Calendars turned on.

## Update it

Drawings, texts and decisions travel by internet: you don't install the app again. From this folder:

```bash
npx eas-cli@latest update --channel preview --environment preview --message "what changed"
```

Then close the app and open it twice: the first time it downloads the change, the second time it shows it.

To make it automatic with each push to `main`, connect the repository in the project's GitHub settings on [expo.dev](https://expo.dev), with `mobile` as the base directory. `.eas/workflows/update.yml` does the rest.

You only need `build` again if something native changes: a new library, a permission, the icon or the widget. In that case raise `version` in `app.json` first, so old apps don't receive an update they can't run.

## The widget

`page/widget.js` paints the rest of today and tomorrow while the app is open: one picture for each new scene, with the same drawings as the page. `widget.js` saves them where iOS can read them and `widgets/DayWidget.js` puts the texts on top. On the lock screen iOS takes the colors away, so `page/lock.js` cuts you out of the scene, in grays, and a line below says the plan and its hour.

iOS doesn't let a widget play an animation or read the calendar whenever it wants. If you add an event, open the app so the widget finds out. The same if you travel: it changes city when you open the app.

## How it works

- `App.js` shows the page and connects it with the iPhone.
- `day.js` reads the calendar (read-only), roughly where you are and the weather.
- `shop.js` sells Pixel Day Plus with Apple's StoreKit, and `page/shop.js` is its screen and the padlocks. How to publish it: `docs/app-store.md`.
- `bridge.js` is the list of what the page can ask the iPhone for.
- `page/brain.js` picks the scene and writes the notices: the same rules as the server, in JavaScript.
- `page/widget.js`, `page/lock.js`, `widget.js` and `widgets/DayWidget.js` make the widget.
- `page/look.js` and `page/phone.css` give the page its look on the phone: the drawing from edge to edge and you in each plan of the list.
- `page/phone.js` answers what the server would answer on the computer.
- `App.js` also tells the page the language of the iPhone: Spanish or, for any other, English.
- `build-page.js` joins `../web`, `../catalog` and `page/` into `page.html.js`, which is not in the repo. It runs by itself.

## What leaves the phone

Only some coordinates, to ask for the weather: those of the city you picked or, if you didn't, yours rounded to one decimal (about 11 km). iOS only gives the app an approximate location. Your events stay on the phone, in the app and its widget.

## The light model

It is the same model without the spaCy vectors, which weigh 500 MB. It is a bit less accurate, so it shows "Normal day" a little more. The catalog works the same.

| | Computer | Phone |
| --- | --- | --- |
| 5-fold cross-validation | 77% | 73% |
| Exam, 445 titles it never studied | 93% | 93% |
| Exam titles it dares to answer | 354, 7 wrong | 339, 5 wrong |
