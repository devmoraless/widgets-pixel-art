// On the phone there is no server: the iPhone gives the calendar and the weather (App.js), and brain.js decides.

const phone = (() => {
  const waiting = new Map();
  let turns = 0;
  let corrections = {};
  const last = { city: null }; // so the next time it opens it already draws your city

  // The page asks and App.js answers by calling phone.answer
  const ask = (what, payload) =>
    new Promise((done) => {
      const id = ++turns;
      waiting.set(id, done);
      ReactNativeWebView.postMessage(JSON.stringify({ id, what, payload }));
    });
  function answer(id, value) {
    waiting.get(id)?.(value);
    waiting.delete(id);
  }

  async function dayOf(which) {
    const d = await ask('day', which);
    corrections = d.corrections;
    shop.set(d.plus, d.located);
    if (!closet.isOpen) closet.use(d.look);
    useCity(d.place?.id, d.place);
    if (CITY !== last.city) ask('drawn', (last.city = CITY));
    document.body.classList.toggle('no-calendar', !d.allowed);
    const start = which === 'today' ? new Date().getHours() + 1 : 8; // doesn't suggest hours that are gone
    return {
      calendars: d.calendars,
      events: brain.day(d.events, d.weather, corrections, { start, say: t }),
      weather: d.weather,
      now: which === 'today' ? d.now : null,
      problems: d.problems.map((p) => t(p)),
    };
  }

  // The same routes as the server, so app.js doesn't notice the difference
  async function api(path, payload) {
    if (path === '/api/today') return dayOf('today');
    if (path === '/api/tomorrow') return dayOf('tomorrow');
    if (path === '/api/scenes') return brain.scenes;
    if (path === '/api/try') {
      const hour = Math.floor(brain.prepare({ title: payload.title }, [], corrections).hour);
      const weather = brain.simulate(hour, payload.rain, payload.temperature);
      return {
        events: [brain.prepare({ title: payload.title }, weather, corrections, { say: t })],
        weather,
        now: null,
        problems: [],
      };
    }
    if (path === '/api/correct') {
      corrections = { ...corrections, [brain.keyOf(payload.title)]: payload.scene };
      await ask('save', corrections);
      return { ok: true };
    }
    throw new Error(t("The phone can't do that yet"));
  }

  // Apple says on its own that you have Plus, or that you don't anymore
  function plus(on) {
    shop.set(on);
    if (!trying) showDay();
  }

  async function start() {
    const city = await ask('drawn');
    CITY = Object.hasOwn(CITIES, city ?? '') ? city : 'town';
    last.city = CITY;
  }

  document.body.classList.add('phone');
  const settings = document.createElement('button');
  settings.id = 'settings';
  settings.textContent = 'Allow calendar access'; // texts.js translates it with the rest of the page
  settings.addEventListener('click', () => ask('settings'));
  document.getElementById('notice').after(settings);

  // The drawing is above the list: when you pick a plan, go up to see it
  document.getElementById('list').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // The clock and battery at the top of the screen must be readable over the background, day and night
  let shown = '';
  setInterval(() => {
    const color = getComputedStyle(document.body).backgroundColor;
    if (color === shown) return;
    shown = color;
    const [r, g, b] = color.match(/\d+/g).map(Number);
    ask('bar', { light: r + g + b < 330, color });
  }, 500);

  return { api, ask, answer, plus, start };
})();
