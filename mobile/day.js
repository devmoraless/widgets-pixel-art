// What only the iPhone can give: your calendars, roughly where you are and the weather. Nothing here decides or draws.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Calendar from 'expo-calendar';
import * as Location from 'expo-location';

const CACHE_MS = 10 * 60 * 1000;
const CORRECTIONS = 'corrections';
const LOOK = 'look';
const PLACE = 'place'; // the city you picked
const SEEN = 'seen'; // roughly where you were last time
const DRAWN = 'drawn';

export async function readDay(which, plus = false) {
  const problems = [];
  const calendar = { events: [], calendars: [], allowed: false };
  let forecast = { now: null, today: [], tomorrow: [] };
  try {
    Object.assign(calendar, await readCalendar(which === 'tomorrow' ? 1 : 0));
    if (!calendar.allowed) problems.push("I can't see your calendar. Allow full access and I'll draw your day.");
  } catch {
    problems.push("I couldn't read your calendar. Close the app and open it again.");
    calendar.allowed = true; // it isn't a permission problem
  }
  let place = null;
  let located = false;
  try {
    ({ place, located } = await yourPlace(plus));
    if (place) {
      forecast = await readWeather(place);
      place = { ...place, elevation: forecast.elevation };
    } else problems.push("I don't know where you are. Allow the location or pick your city below.");
  } catch {
    problems.push("I couldn't get the weather. I'll try again in a few minutes.");
  }
  return {
    ...calendar,
    weather: forecast[which],
    now: forecast.now,
    problems,
    corrections: await read(CORRECTIONS, {}),
    look: await read(LOOK, null),
    place,
    located,
    plus,
  };
}

/* ---------- calendar: read-only, and it never leaves the phone ---------- */
async function readCalendar(daysAhead) {
  const { granted } = await Calendar.requestCalendarPermissions();
  if (!granted) return { allowed: false };
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead + 1);
  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  const found = calendars.length ? await Calendar.listEvents(calendars, start, end) : [];
  const names = Object.fromEntries(calendars.map((c) => [c.id, c.title]));
  const { events, counts } = eventsOf(found, start, end, names);
  return {
    allowed: true,
    events,
    // iOS has many calendars nobody uses: only the ones with something that day
    calendars: calendars.filter((c) => counts[c.id]).map((c) => ({ name: c.title, count: counts[c.id], problem: null })),
  };
}

// Hours are decimals: 18.5 = 6:30 pm. What starts the day before counts as 0; what ends the day after, as 24.
export function eventsOf(found, start, end, names = {}) {
  const events = new Map();
  const counts = {};
  const hourOf = (date) => (date <= start ? 0 : date >= end ? 24 : date.getHours() + date.getMinutes() / 60);
  for (const e of found) {
    const from = new Date(e.startDate);
    const to = new Date(e.endDate);
    if (String(e.status).toLowerCase() === 'canceled' || from >= end || to < start || (to <= start && from < start)) continue;
    const title = (e.title || '').trim().slice(0, 120) || 'Untitled';
    const one = e.allDay
      ? { title, hour: null, end: null, all_day: true }
      : { title, hour: hourOf(from), end: hourOf(to), all_day: false };
    counts[e.calendarId] = (counts[e.calendarId] || 0) + 1;
    const key = JSON.stringify(one); // the same event can be in two calendars
    if (!events.has(key)) events.set(key, { ...one, calendar: names[e.calendarId] || null });
  }
  return { events: [...events.values()].sort((a, b) => (a.hour ?? -1) - (b.hour ?? -1)), counts };
}

/* ---------- where you are ---------- */
// Where the phone is, roughly, or the city you picked. Picking another city comes with Plus, except if the app
// can't know where you are: then it's the only way to get your weather. A landscape has no coordinates: it uses yours.
async function yourPlace(plus) {
  const chosen = await read(PLACE, null);
  const city = chosen?.latitude ? chosen : null;
  if (plus && city) return { place: city, located: true };
  finding ??= findYou().finally(() => (finding = null)); // today and tomorrow ask at the same time
  const seen = await finding;
  if (!seen) return { place: city, located: false };
  return { place: { ...seen, id: city ? null : (chosen?.id ?? null) }, located: true };
}
let finding = null;
let found = { when: 0 };

async function findYou() {
  if (Date.now() - found.when < CACHE_MS) return found.place;
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) {
    await AsyncStorage.removeItem(SEEN);
    return null;
  }
  try {
    const last = await Location.getLastKnownPositionAsync({ maxAge: 3 * CACHE_MS });
    const { coords } = last || (await inTime(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Lowest })));
    found = { when: Date.now(), place: roughly(coords) };
    await AsyncStorage.setItem(SEEN, JSON.stringify(found.place));
    return found.place;
  } catch {
    return read(SEEN, null); // no signal: where you were last time
  }
}
const inTime = (promise) => {
  const late = new Promise((_, fail) => setTimeout(() => fail(new Error('location')), 10000));
  return Promise.race([promise, late]);
};
// One decimal is about 11 km: enough for the weather, and it doesn't say where you live
export const roughly = ({ latitude, longitude }) => ({
  latitude: Math.round(latitude * 10) / 10,
  longitude: Math.round(longitude * 10) / 10,
});

/* ---------- weather: only the coordinates are sent ---------- */
let cache = { when: 0 };

async function readWeather({ latitude, longitude }) {
  const where = `latitude=${latitude}&longitude=${longitude}`;
  if (cache.where === where && Date.now() - cache.when < CACHE_MS) return cache.weather;
  // hours in the phone's own time, like your calendar, even if you picked a city somewhere else
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto';
  const url =
    `https://api.open-meteo.com/v1/forecast?${where}` +
    '&current=temperature_2m,precipitation,cloud_cover&hourly=temperature_2m,precipitation_probability,cloud_cover' +
    `&timezone=${encodeURIComponent(zone)}&forecast_days=2`;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 8000);
  try {
    const r = await fetch(url, { signal: stop.signal });
    if (!r.ok) throw new Error('weather');
    cache = { when: Date.now(), where, weather: weatherOf(await r.json()) };
  } finally {
    clearTimeout(timer);
  }
  return cache.weather;
}

export function weatherOf({ hourly, current, elevation = null }) {
  const hours = hourly.temperature_2m.map((temperature, i) => ({
    hour: i % 24,
    temperature,
    rain: hourly.precipitation_probability[i] || 0,
    clouds: hourly.cloud_cover[i] || 0,
  }));
  return {
    now: { temperature: current.temperature_2m, raining: current.precipitation > 0, clouds: current.cloud_cover || 0 },
    today: hours.slice(0, 24),
    tomorrow: hours.slice(24),
    elevation, // meters above the sea
  };
}

/* ---------- what you taught it, saved on the phone ---------- */
async function read(key, otherwise) {
  try {
    return JSON.parse(await AsyncStorage.getItem(key)) || otherwise;
  } catch {
    return otherwise;
  }
}
export const saveCorrections = (all) => AsyncStorage.setItem(CORRECTIONS, JSON.stringify(all));
export const saveLook = (look) => AsyncStorage.setItem(LOOK, JSON.stringify(look)); // what you chose in the closet
export const savePlace = (place) => AsyncStorage.setItem(PLACE, JSON.stringify(place)); // null: where you are
export async function lastDrawn(city) {
  if (city) await AsyncStorage.setItem(DRAWN, JSON.stringify(city));
  return read(DRAWN, null);
}
