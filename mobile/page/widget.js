// Draws the widget's pictures. iOS can't run the scenes inside a widget: it shows one picture and changes it at each hour we ask for.
// So, while the app is open, this paints the rest of today and tomorrow with the same scenes and hands them over.

(() => {
  // Part of the canvas each size shows, how much it grows and how far down the shade behind the texts goes.
  // iOS refuses pictures that are too big.
  const SIZES = {
    small: { top: 0, height: H, scale: 2, shade: 0.42 }, // with the day bar
    medium: { top: 76, height: 112, scale: 4, shade: 0.75 }, // wide: only where things happen
    large: { top: 0, height: H, scale: 3, shade: 0.36 },
  };
  const MOST = 30; // pictures for this many moments
  const sheet = document.createElement('canvas');
  const pen = sheet.getContext('2d');
  let done = '';
  let working = false;

  function pictures(dark) {
    return Object.fromEntries(
      Object.entries(SIZES).map(([size, { top, height, scale, shade }]) => {
        sheet.width = W * scale;
        sheet.height = height * scale;
        pen.imageSmoothingEnabled = false; // sharp pixels
        pen.drawImage($('c'), 0, top, W, height, 0, 0, sheet.width, sheet.height);
        const shadow = pen.createLinearGradient(0, 0, 0, sheet.height * shade);
        shadow.addColorStop(0, dark + 'd0');
        shadow.addColorStop(0.55, dark + '90');
        shadow.addColorStop(1, dark + '00');
        pen.fillStyle = shadow;
        pen.fillRect(0, 0, sheet.width, sheet.height);
        return [size, sheet.toDataURL('image/png').split(',')[1]];
      }),
    );
  }

  // Borrows the page's canvas for a moment. It all happens before the screen refreshes, so nobody sees it.
  function snapshot(day, dayParts, q, isNow, days) {
    const page = { data, parts, h, T, live, trying, tomorrow, selected, dissolve, paintedScene, paintTime, ahead };
    ahead = days;
    data = day;
    parts = dayParts;
    h = q;
    T = 3;
    live = isNow; // "live" draws what is happening outside, not the forecast
    trying = tomorrow = false; // when the widget shows it, tomorrow will be today
    dissolve = 1;
    paintedScene = '';
    paintTime = () => {}; // a still clock would be wrong a minute later
    try {
      paint();
      const s = state();
      const card = $('card').style;
      const dark = hex(card.getPropertyValue('--dark'));
      return {
        pictures: { ...pictures(dark), lock: lock.picture(s, 3) },
        texts: {
          name: s.name,
          sub: s.sub,
          ...lineOf(s, q),
          notice: (s.event || nextEvent(q))?.notice || '',
          degrees: s.degrees === null ? '' : `${Math.round(s.degrees)}°`,
          rain: s.degrees === null || s.chance < 10 ? '' : `${s.chance}%`,
          light: hex(card.getPropertyValue('--light')),
          dark,
        },
      };
    } finally {
      ({ data, parts, h, T, live, trying, tomorrow, selected, dissolve, paintedScene, paintTime, ahead } = page);
      paint();
    }
  }
  // One line for the lock screen: what and until when, or what's next and at what time
  function lineOf(s, q) {
    const next = s.event || nextEvent(q);
    if (!next) return { plan: s.sub, when: '' };
    if (next.all_day) return { plan: next.title, when: '' };
    return {
      plan: next.title,
      when: s.id === 'event' ? t('until {hour}', { hour: clockText(Math.min(endOf(next), 23.98)) }) : clockText(next.hour),
    };
  }
  const hex = (color) =>
    '#' +
    color
      .match(/\d+/g)
      .slice(0, 3)
      .map((c) => (+c).toString(16).padStart(2, '0'))
      .join('');

  // When to change the picture: at each new scene and, in between, as the light changes
  function momentsOf(dayParts, from, step) {
    const hours = dayParts.map((p) => p.from);
    for (let q = 6; q < 24; q += step) hours.push(q);
    hours.push(18.6, 19.2); // sunset goes fast
    return hours
      .filter((q) => q > from + 0.1 && q < 23.9)
      .sort((a, b) => a - b)
      .filter((q, i, all) => !i || q - all[i - 1] > 0.05);
  }

  async function refresh() {
    if (working || document.hidden || closet.isOpen || document.body.classList.contains('no-calendar')) return;
    working = true;
    try {
      const days = [await phone.api('/api/today'), await phone.api('/api/tomorrow')];
      const summary = JSON.stringify([new Date().toDateString(), Math.floor(realHour()), days, LOOK, CITY]);
      if (summary === done) return;
      const [today, next] = days.map((d) => buildDay(d.events));
      const moments = [
        { day: 0, q: realHour(), now: true },
        ...momentsOf(today, realHour(), 2).map((q) => ({ day: 0, q })),
        { day: 1, q: 6, midnight: true },
        ...momentsOf(next, 6, 4).map((q) => ({ day: 1, q })),
      ].slice(0, MOST);
      const midnight = new Date();
      midnight.setHours(0, 0, 0, 0);
      const batch = Date.now();
      const entries = [];
      for (const m of moments) {
        const { pictures, texts } = snapshot(days[m.day], m.day ? next : today, m.q, !!m.now, m.day);
        const date = new Date(midnight);
        date.setDate(date.getDate() + m.day);
        date.setMinutes(m.midnight ? 0 : Math.round(m.q * 60));
        const files = await phone.ask('picture', { name: `${batch}-${entries.length}`, pictures });
        if (!files) return; // no widgets on this phone
        entries.push({ date: m.now ? batch : date.getTime(), props: { ...texts, ...files } });
        await new Promise((next) => setTimeout(next, 30)); // lets the page breathe
      }
      await phone.ask('widget', { batch, entries });
      done = summary;
    } finally {
      working = false;
    }
  }

  addEventListener('day', refresh); // app.js announces it when there are new events or weather
  addEventListener('look', refresh); // and closet.js when you change clothes
})();
