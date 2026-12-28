// Ties everything together: asks the server, keeps the time and paints 25 times per second.

const CLOUDY = 30; // % chance of rain from which it gets cloudy
const RAINS = 60; // from here on, water falls in the drawing
const OVERCAST = 75; // % of clouds from which it looks gray even without rain
const COLD = 12; // °C
const REFRESH_MS = 10 * 60 * 1000; // reads your calendars and the weather again every 10 minutes

let data = { events: [], weather: [], now: null }; // the last thing the server answered
let parts = baseDay();
let selected = null; // the event you are looking at in the list
let trying = false; // true while you play with a made-up plan
let tomorrow = false; // true while you look at tomorrow
let live = true; // the drawing follows the real time, until you move the bar
let h = realHour();
let T = 3; // animation clock
let paintedScene = '';
let dissolve = 1;
let playing = false;
let before = 0;
let dirty = true;

function baseDay() {
  return buildDay([]);
}
function clockHour() {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
}
// The day bar starts at 6: before that, you are asleep
function realHour() {
  return cl(clockHour(), 6, 23.95);
}

/* ---------- your city ---------- */
let lastPlace = null;
let chosen = null; // the city you picked, or null: the one where you are (only the phone knows)
function useCity(id, place) {
  lastPlace = place;
  chosen = Object.hasOwn(CITIES, id ?? '') ? id : null;
  CITY = chosen ?? cityNear(place);
  $('city').value = chosen ?? '';
  const auto = $('city').querySelector('[value=""]');
  if (auto) auto.textContent = t('Where I am') + (!chosen && place ? `: ${t(here().name)}` : '');
  dirty = true;
}
// Only a city's own coordinates, never yours
const weatherPlace = () => (here().reach ? `&latitude=${here().latitude}&longitude=${here().longitude}` : '');
const isCityLocked = (id) => typeof shop !== 'undefined' && shop.isCityLocked(id);
function listCities() {
  const option = ([id, c]) => new Option(t(c.name) + (isCityLocked(id) ? ' 🔒' : ''), id);
  const places = Object.entries(CITIES);
  const group = (label, some) => {
    const box = document.createElement('optgroup');
    box.label = label;
    box.append(...places.filter(([, c]) => some(c)).map(option));
    return box;
  };
  $('city').replaceChildren(
    ...(typeof phone === 'undefined' ? [] : [new Option(t('Where I am'), '')]),
    group(t('Mexico'), (c) => !c.abroad),
    group(t('The world'), (c) => c.abroad && c.reach),
    group(t('Another landscape'), (c) => !c.reach),
  );
}
$('city').addEventListener('change', async () => {
  const id = $('city').value || null;
  if (id && isCityLocked(id)) {
    $('city').value = chosen ?? '';
    if (id !== CITY) shop.open(t(CITIES[id].name)); // the one where you are is already yours
    return;
  }
  if (id) useCity(id);
  if (typeof phone !== 'undefined') {
    const { latitude, longitude } = CITIES[id] || {}; // a landscape has none: the phone uses yours
    await phone.ask('place', id && { id, latitude, longitude });
  } else {
    try {
      localStorage.setItem('city', id);
    } catch {} // private window: it lasts until you close it
  }
  if (!trying) showDay();
});

addEventListener('plus', () => {
  listCities();
  useCity(chosen, lastPlace);
});

/* ---------- server ---------- */
async function api(path, payload, method = payload ? 'POST' : 'GET') {
  if (typeof phone !== 'undefined') return phone.api(path, payload); // the iPhone app has no server: mobile/page/phone.js
  let r;
  try {
    r = await fetch(`${path}?lang=${language}${weatherPlace()}`, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: payload && JSON.stringify(payload),
    });
  } catch {
    throw new Error(t("I can't find the server. Run start.bat and reload the page."));
  }
  const answer = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(t(typeof answer.detail === 'string' ? answer.detail : "The server didn't understand that"));
  return answer;
}

let turn = 0; // if two answers arrive, only the last one counts
async function load(request) {
  const mine = ++turn;
  try {
    const fresh = await request();
    if (mine !== turn) return false;
    data = fresh;
    parts = buildDay(data.events);
    selected = data.events.find((e) => selected && e.title === selected.title && e.hour === selected.hour) || null;
    render();
    return true;
  } catch (e) {
    if (mine === turn) say(e.message, true);
    return false;
  }
}

async function showDay() {
  trying = false;
  if (await load(() => api(tomorrow ? '/api/tomorrow' : '/api/today'))) {
    renderCalendars();
    dispatchEvent(new Event('day')); // the iPhone app draws its widget when it hears this
  }
}

function renderCalendars() {
  const any = data.calendars.length > 0;
  $('connect').hidden = any;
  if (!any) $('more').open = true; // nothing to show until you connect one
  $('connected').hidden = !any;
  $('calendars').replaceChildren(
    ...data.calendars.map((c, i) => {
      const row = document.createElement('li');
      const remove = document.createElement('button');
      remove.className = 'textlink';
      remove.textContent = t('Remove');
      remove.setAttribute('aria-label', t('Remove {name}', { name: c.name }));
      remove.addEventListener('click', async () => {
        await api(`/api/calendars/${i}`, null, 'DELETE');
        showDay();
      });
      const count = c.problem
        ? t("couldn't be read")
        : t(c.count === 1 ? '1 event {day}' : '{n} events {day}', { n: c.count, day: dayWord() });
      row.append(`${c.name}: ${count}. `, remove);
      return row;
    }),
  );
}

async function showTrial(goThere) {
  const title = $('title').value.trim();
  if (!title) return;
  trying = true;
  const ok = await load(() => api('/api/try', { title, rain: +$('rain').value, temperature: +$('degrees').value }));
  if (ok && goThere) goTo(data.events[0]);
}

/* ---------- texts ---------- */
const dayWord = () => t(tomorrow ? 'tomorrow' : 'today');
const DayWord = () => t(tomorrow ? 'Tomorrow' : 'Today');
function say(text, important) {
  $('notice').textContent = text;
  $('notice').className = important ? 'on' : '';
}

function nextEvent(hour) {
  return data.events.filter((e) => endOf(e) > hour).sort((a, b) => a.hour - b.hour)[0];
}

function render() {
  const notices = data.events.filter((e) => e.notice && (trying || tomorrow || endOf(e) > realHour()));
  const withNotice = notices.includes(selected) ? selected : notices[0]; // the one you picked, or the next one
  if (withNotice) say(withNotice.notice, true);
  else if (data.problems?.length) say(data.problems.join(' '));
  else if (trying) say(t('Nothing to warn you about for this plan.'));
  else if (!data.calendars?.length) say(t("Connect your calendar and I'll tell you here if the weather gets in the way."));
  else
    say(
      data.events.length
        ? t("{Day} the weather won't get in the way of your plans.", { Day: DayWord() })
        : t('{Day} you have nothing planned.', { Day: DayWord() }),
    );
  if (withNotice && data.problems?.length) $('notice').textContent += ' ' + data.problems.join(' ');

  $('day').hidden = !data.events.length;
  $('when').textContent = t(trying ? 'Trial plan' : 'Your plans');
  $('days').hidden = trying;
  $('today').setAttribute('aria-pressed', !tomorrow);
  $('tomorrow').setAttribute('aria-pressed', tomorrow);
  $('back').hidden = !trying;
  $('list').replaceChildren(
    ...data.events.map((e) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      const hour = document.createElement('span');
      hour.textContent = e.all_day ? t('All day') : clockText(e.hour);
      b.append(hour, document.createTextNode(e.title));
      if (notices.includes(e) && notices.length > 1) {
        const badge = document.createElement('small');
        badge.textContent = t('See notice');
        b.append(badge);
      }
      b.setAttribute('aria-pressed', e === selected);
      b.onclick = () => goTo(e);
      li.append(b);
      return li;
    }),
  );
  $('correction').hidden = !selected;
  if (selected) {
    const s = Math.round(selected.confidence * 100);
    $('scene').value = selected.scene;
    const why = {
      model: t('The model is {s}% sure.', { s }),
      correction: t("That's how you taught me."),
      catalog: t('From the catalog: {name}.', {
        name: t(selected.recipe?.name ?? (selected.scene === 'School' ? 'a school subject' : 'a place')),
      }),
      calendar: t("Because of the calendar it's in."),
      doubt: t('Not sure: it sounded like {scene}, but only {s}%.', { scene: t(selected.guess || ''), s }),
    }[selected.source];
    const missing =
      selected.drawing === 'normal' && selected.scene !== 'Normal day' ? ' ' + t("This scene doesn't have a drawing yet.") : '';
    $('why').textContent = why + missing;
  }
  dispatchEvent(new Event('plans')); // the iPhone app adds its little drawings to the list
  dirty = true;
}

function goTo(event) {
  selected = event;
  stop();
  moveTo(event.hour + Math.min(0.4, (endOf(event) - event.hour) / 2));
  render();
}

/* ---------- weather at a given hour ---------- */
// rain: 0 clear, .22 cloudy, .6 to 1 raining
function weatherAt(hour) {
  if (live && !trying && data.now && Math.abs(hour - h) < 0.01) {
    const a = data.now; // live mode draws what is happening, not the forecast
    return {
      rain: a.raining ? 0.8 : a.clouds >= OVERCAST ? 0.22 : 0,
      degrees: a.temperature,
      chance: data.weather[Math.floor(hour)]?.rain ?? 0,
      cold: a.temperature <= COLD,
      storm: false,
    };
  }
  const c = data.weather.find((x) => x.hour === Math.floor(hour));
  if (!c) return { rain: 0, degrees: null, chance: 0, cold: false, storm: false };
  const nextHour = data.weather.find((x) => x.hour === Math.floor(hour) + 1) || c;
  const t = ss(0.7, 1, hour % 1); // changes smoothly from one hour to the next
  const p = mix(c.rain, nextHour.rain, t);
  const degrees = mix(c.temperature, nextHour.temperature, t);
  let rain = 0;
  if (p >= RAINS) rain = mix(0.6, 1, (p - RAINS) / (100 - RAINS));
  else if (p >= CLOUDY || c.clouds >= OVERCAST) rain = 0.22;
  return { rain, degrees, chance: p, cold: degrees <= COLD, storm: p >= 85 };
}

/* ---------- big numbers and the day bar ---------- */
const DIGITS = {
  0: '0e1b1b1b1b1b0e',
  1: '060e0606060f0f',
  2: '1e03030e18181f',
  3: '1e03030e03031e',
  4: '1b1b1b1f030303',
  5: '1f18181e03031e',
  6: '0e18181e1b1b0e',
  7: '1f030306060c0c',
  8: '0e1b1b0e1b1b0e',
  9: '0e1b1b0f03030e',
};
function paintTime(text, x, y) {
  for (const [shadow, tone] of [
    [2, 0],
    [0, 5],
  ]) {
    let X = x + shadow;
    for (const c of text) {
      if (c === ':') {
        rect(X, y + 6 + shadow, 4, 4, tone);
        rect(X, y + 14 + shadow, 4, 4, tone);
        X += 7;
        continue;
      }
      for (let j = 0; j < 7; j++) {
        const row = parseInt(DIGITS[c].substr(j * 2, 2), 16);
        for (let i = 0; i < 5; i++) if ((row >> (4 - i)) & 1) rect(X + i * 3, y + j * 3 + shadow, 3, 3, tone);
      }
      X += 18;
    }
  }
}

const BAR_X = 17;
const BAR_WIDTH = 206;
const xOfHour = (q) => BAR_X + ((q - 6) / 18) * BAR_WIDTH;
const HEIGHT = {
  sleep: 4,
  coffee: 6,
  stroll: 7,
  commute: 11,
  waitingRoom: 15,
  event: 24,
  lollipop: 7,
  flowers: 13,
  tacos: 9,
  night: 5,
};

function paintBar(s) {
  rect(0, 188, W, 52, 0);
  const x = xOfHour(h);
  for (let i = 0; i < 36; i++) {
    const q = 6 + i / 2;
    const id = partAt(parts, q + 0.01).id;
    const bx = xOfHour(q);
    if (Math.abs(bx + 2 - x) < 9) continue;
    const height = HEIGHT[id];
    rect(bx, 222 - height, 4, height, id === 'event' ? 2.3 : q < h ? 3.9 : 1.8, id === 'event' ? 1 : 0);
    if (weatherAt(q).rain > 0.25) rect(bx + 1, 191, 2, 4, 3.4); // little drop: it rains at this hour
  }
  const y = 213;
  if (s.id === 'event' && s.event.drawing === 'doctor') {
    cut(() => {
      rect(x - 3, y - 9, 7, 19, 2.4, 1);
      rect(x - 9, y - 3, 19, 7, 2.4, 1);
    });
  } else if (s.id === 'event' && s.event.drawing === 'date') {
    cut(() =>
      spr(
        ['.rrr..rrr.', 'rrrrrrrrrr', 'rrrrrrrrrr', 'rrrrrrrrrr', '.rrrrrrrr.', '..rrrrrr..', '...rrrr...', '....rr....'],
        x - 5,
        y - 4,
        { r: [2.4, 1] },
      ),
    );
  } else if (s.r > 0.5) {
    for (let j = 0; j < 20; j++) {
      const w = j < 11 ? j * 0.62 : Math.sqrt(Math.max(0, 49 - (j - 12) ** 2));
      rect(x - w, y - 11 + j, w * 2 + 1, 1, 5);
    }
  } else {
    disc(x, y, 8, 5);
    if (s.n > 0.5) disc(x + 4, y - 3, 7, 0);
  }
}

/* ---------- painting ---------- */
let ahead = 0; // days from today of what's being drawn: the widget also paints tomorrow
function state() {
  const date = new Date();
  date.setDate(date.getDate() + (tomorrow ? 1 : ahead));
  const christmas = christmasAt(date, h);
  const c = weatherAt(h);
  const p = partAt(parts, h);
  const upcoming = p.event || nextEvent(h);
  const quiet = christmas.santa && p.id === 'sleep' ? t('Shhh, Santa is on his way') : null;
  return {
    ...p,
    h,
    christmas,
    n: h < 12 ? 1 - ss(6.3, 7.3, h) : ss(18.1, 19.1, h), // how dark it is outside
    r: c.rain,
    wet: c.rain > 0.25,
    cold: c.cold,
    flash: c.storm && T % 7 < 0.14 && !calm,
    fs: Math.floor(T / 7),
    degrees: c.degrees,
    chance: Math.round(c.chance),
    name: upcoming ? upcoming.title : data.events.length ? t('Nothing left {day}', { day: dayWord() }) : t('Day off'),
    sub:
      p.event || !upcoming
        ? quiet || t(p.text(p.event, h))
        : t('{Day} at {hour}', { Day: DayWord(), hour: clockText(upcoming.hour) }),
  };
}

const setText = (id, text) => {
  if ($(id).textContent !== text) $(id).textContent = text;
};

function paint() {
  const s = state();
  const recipe = s.draw === compose;
  const indoors = recipe ? inside(s.event) : INDOORS.has(s.draw);
  setPal(h, s.flash && !indoors, Math.min(1, s.r * 1.15) * (indoors ? 0.5 : 1), s.n, recipe ? indoors : LIT.has(s.draw));
  const key = CITY + s.id + s.draw.name + (recipe ? s.event.recipe.id : '');
  if (paintedScene && paintedScene !== key) {
    old.set(out);
    dissolve = calm ? 1 : 0;
  }
  paintedScene = key;
  clip = [0, 0, W, H];
  s.draw(s, T);
  clip = [0, 0, W, H];
  paintBar(s);
  paintTime(clockText(live ? clockHour() : h).padStart(5, '0'), 145, 14);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const b = B[(y & 7) * 8 + (x & 7)];
      if (dissolve < 1 && b > dissolve) {
        out[i] = old[i];
        continue;
      }
      const R = ramp[mK[i]];
      const v = mV[i];
      const q = Math.floor(v) + (v - Math.floor(v) > b ? 1 : 0);
      out[i] = R[q < 0 ? 0 : q >= R.length ? R.length - 1 : q];
    }
  cx.putImageData(img, 0, 0);
  setText('name', s.name);
  setText('sub', s.sub);
  setText('temperature', s.degrees === null ? '' : `${Math.round(s.degrees)}°`);
  $('drop').hidden = s.degrees === null || s.chance < 10; // the drop only shows up when there is something to say
  setText('chance', `${s.chance}%`);
  $('h').setAttribute('aria-valuetext', `${clockText(live ? clockHour() : h)}, ${s.name}, ${s.sub}`);
}

function loop(t) {
  requestAnimationFrame(loop);
  if (t - before < 40) return;
  const d = Math.min(0.1, (t - before) / 1000);
  before = t;
  if (!calm) T += d;
  if (closet.isOpen) return closet.paint(t / 1000);
  if (dissolve < 1) dissolve = Math.min(1, dissolve + d / 0.4);
  if (live && realHour() !== h) setHour(realHour());
  if (playing) {
    moveTo(h + d * 0.62);
    if (h >= 23.95) stop();
  }
  if (!calm || dirty || dissolve < 1) paint();
  dirty = false;
}

/* ---------- controls ---------- */
function setHour(q) {
  h = cl(q, 6, 23.95);
  $('h').value = h;
  dirty = true;
}
function moveTo(q) {
  live = false;
  $('now').hidden = false;
  setHour(q);
}
function stop() {
  playing = false;
  $('play').textContent = t('Play the whole day');
}
$('play').addEventListener('click', () => {
  if (playing) return stop();
  moveTo(6);
  playing = true;
  $('play').textContent = t('Pause');
});
$('now').addEventListener('click', () => {
  const changed = trying || tomorrow;
  stop();
  live = true;
  tomorrow = false;
  $('now').hidden = true;
  if (changed) showDay();
});
$('today').addEventListener('click', () => $('now').click());
$('tomorrow').addEventListener('click', async () => {
  stop();
  tomorrow = true;
  selected = null;
  moveTo(9);
  await showDay();
  if (tomorrow && data.events.length) moveTo(data.events[0].hour + 0.4);
});
$('back').addEventListener('click', () => ($('now').hidden ? showDay() : $('now').click()));

const drag = (e) => {
  const b = $('card').getBoundingClientRect();
  moveTo(6 + ((((e.clientX - b.left) / b.width) * W - BAR_X) / BAR_WIDTH) * 18);
  stop();
};
$('h').addEventListener('input', (e) => {
  moveTo(+e.target.value);
  stop();
});
$('h').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  $('h').focus({ preventScroll: true });
  $('h').setPointerCapture(e.pointerId);
  drag(e);
});
$('h').addEventListener('pointermove', (e) => e.buttons && drag(e));

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  showTrial(true);
});
$('examples').addEventListener('click', (e) => {
  if (e.target.tagName !== 'BUTTON') return;
  $('title').value = e.target.textContent;
  showTrial(true);
});

let timer;
for (const id of ['rain', 'degrees'])
  $(id).addEventListener('input', () => {
    $('rainN').textContent = $('rain').value + '%';
    $('degreesN').textContent = $('degrees').value + '°';
    clearTimeout(timer);
    timer = setTimeout(() => showTrial(!trying), 120);
  });

$('scene').addEventListener('change', async () => {
  try {
    await api('/api/correct', { title: selected.title, scene: $('scene').value });
    await (trying ? showTrial() : showDay());
  } catch (e) {
    $('why').textContent = e.message;
  }
});

/* ---------- calendars ---------- */
$('connect').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('linkStatus').textContent = t('Reading your calendar…');
  try {
    await api('/api/calendars', { link: $('link').value });
    $('link').value = '';
    $('linkStatus').textContent = '';
    await showDay();
  } catch (e) {
    $('linkStatus').textContent = e.message;
  }
});
$('another').addEventListener('click', () => {
  $('connect').hidden = false;
  $('link').focus();
});

/* ---------- startup ---------- */
const widget = new URLSearchParams(location.search).has('widget');
document.body.classList.toggle('widget', widget);
setHour(h);
// Each pixel of the drawing takes a whole number of screen pixels, so it looks sharp
function fit() {
  const r = devicePixelRatio || 1;
  const fits = Math.min($('side').clientWidth, innerHeight - (widget ? 90 : 110), 720);
  const k = Math.max(1, Math.floor((fits * r) / W));
  $('card').style.width = ((k * W) / r > fits * 0.8 ? (k * W) / r : fits) + 'px';
}
addEventListener('resize', fit);
fit();
$('axis').innerHTML = [
  [7, '7 am'],
  [11, '11 am'],
  [15, '3 pm'],
  [19, '7 pm'],
  [23, '11 pm'],
]
  .map(([q, l]) => `<span style="left:${xOfHour(q) / 2.4}%">${l}</span>`)
  .join('');
addEventListener('look', () => {
  render();
  dirty = true;
});
textsReady
  .then(listCities)
  .then(async () => {
    if (typeof phone !== 'undefined') return phone.start();
    let saved = null;
    try {
      saved = localStorage.getItem('city');
    } catch {}
    useCity(Object.hasOwn(CITIES, saved ?? '') ? saved : 'cdmx');
  })
  .then(() => api('/api/scenes'))
  .then((list) => list.map((x) => new Option(t(x), x)).sort((a, b) => a.text.localeCompare(b.text)))
  .then((options) => $('scene').replaceChildren(...options))
  .catch(() => {})
  .then(showDay);
setInterval(() => trying || showDay(), REFRESH_MS);
requestAnimationFrame(loop);
