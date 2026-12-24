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

## How it works

- `App.js` shows the page and connects it with the iPhone.
- `day.js` reads the calendar (read-only) and the weather.
- `page/brain.js` picks the scene and writes the notices: the same rules as the server, in JavaScript.
- `page/phone.js` answers what the server would answer on the computer.
- `build-page.js` joins `../web`, `../catalog` and `page/` into `page.html.js`, which is not in the repo. It runs by itself.

## What leaves the phone

Only the coordinates of the Angel of Independence, to ask for the weather. Your events stay on the phone.

## The light model

It is the same model without the spaCy vectors, which weigh 500 MB. It is less accurate, so it answers less often and shows "Normal day" more. The catalog works the same.

| | Computer | Phone |
| --- | --- | --- |
| 5-fold cross-validation | 75% | 59% |
| Exam, 209 titles it never studied | 89% | 85% |
| Exam titles it dares to answer | 161, 4 wrong | 105, 2 wrong |
