// The same decisions as the server (Python), so the phone doesn't need a computer.
// tests/test_mobile.py checks that both give the same answers: if you change one, change the other.
// It expects four globals that build-page.js puts on the page: ACTIVITIES, DESTINATIONS, SUBJECTS and MODEL.

const brain = (() => {
  /* ---------- text: classifier/model.py ---------- */
  const EMOJIS = { '💕': ' amor ', '❤': ' amor ', '🎂': ' pastel ', '✈': ' avión ', '⚽': ' fútbol ', '🐶': ' perro ' };
  const withoutEmojis = (title) => {
    for (const [emoji, word] of Object.entries(EMOJIS)) title = title.replaceAll(emoji, word);
    return title.toLowerCase();
  };
  // 'Análisis de SANGRE!!' -> ['analisis', 'de', 'sangre']
  const clean = (title) =>
    withoutEmojis(title)
      .normalize('NFD')
      .replace(/\p{Mn}/gu, '')
      .match(/[a-z0-9]+/g) || [];
  const any = (words, set) => words.some((w) => set.has(w));
  const setOf = (text) => new Set(text.split(' '));

  /* ---------- the light model ---------- */
  const STOP_WORDS = new Set(MODEL.stop_words);
  // Every piece of 3 to 5 letters of each word, with a space at each end: "fut" -> " fu", "fut", "ut ", " fut"...
  function piecesOf(words) {
    const all = [];
    for (const word of words) {
      const w = ` ${word} `;
      for (let n = 3; n <= 5; n++) {
        all.push(w.slice(0, n));
        for (let i = 1; i + n <= w.length; i++) all.push(w.slice(i, i + n));
        if (w.length <= n) break;
      }
    }
    return all;
  }
  function addClues(clues, table, smooth, scores) {
    const times = new Map();
    for (const c of clues) if (Object.hasOwn(table, c)) times.set(c, (times.get(c) || 0) + 1);
    const found = [...times].map(([c, n]) => [table[c], (smooth ? 1 + Math.log(n) : n) * table[c][0]]);
    const size = Math.hypot(...found.map(([, v]) => v));
    for (const [row, v] of found) for (let i = 0; i < scores.length; i++) scores[i] += ((v / size) * row[i + 1]) / 100;
  }
  function classify(title) {
    const words = clean(title);
    const scores = [...MODEL.base];
    addClues(
      words.filter((w) => !STOP_WORDS.has(w)),
      MODEL.words,
      false,
      scores,
    );
    addClues(piecesOf(words), MODEL.pieces, true, scores);
    const top = Math.max(...scores);
    const total = scores.reduce((sum, s) => sum + Math.exp(s - top), 0);
    return { scene: MODEL.scenes[scores.indexOf(top)], confidence: 1 / total };
  }

  /* ---------- the catalog: catalog/catalog.py ---------- */
  const ANOTHER_THING = setOf(
    'comprar compra compras pagar pago vender regalo regalos recoger devolver lavar cumple cumpleanos fiesta boda posada inscripcion cancelar renovar boletos',
  );
  const FILLERS = setOf('hoy manana la el mi hora de a tomar rapida rapido ligera temprano tarde solo');
  const NOT_ALONE = setOf('sofia belen asia chile china cuba india roma wake cali bernal tequila disney');
  const PLACE_NAMES = new Set(DESTINATIONS);
  const PHRASES = ACTIVITIES.flatMap((a) => a.words.map((w) => [clean(w), a])).sort((p, q) => q[0].length - p[0].length);

  function alone(words) {
    for (const a of ACTIVITIES)
      for (const w of a.alone || []) if (words.includes(w) && words.every((x) => x === w || FILLERS.has(x))) return a;
    return null;
  }
  function find(title) {
    const words = clean(title);
    const only = alone(words);
    if (only) return only;
    const padded = ` ${words.join(' ')} `;
    const other = words.filter((w) => ANOTHER_THING.has(w));
    for (const [phrase, a] of PHRASES)
      if (padded.includes(` ${phrase.join(' ')} `) && other.every((w) => phrase.includes(w)))
        return (a.unless || []).some((w) => words.includes(w)) ? null : a;
    return null;
  }
  const RECIPE = ['id', 'name', 'place', 'do', 'with', 'props', 'at', 'text', 'lasts', 'home'];
  const recipe = (a) => Object.fromEntries(RECIPE.filter((k) => k in a).map((k) => [k, a[k]]));
  function destination(title) {
    const words = clean(title);
    for (let size = Math.min(5, words.length); size > 0; size--)
      for (let i = 0; i + size <= words.length; i++) {
        const name = words.slice(i, i + size).join(' ');
        if (PLACE_NAMES.has(name)) return name;
      }
    return null;
  }
  const isJustAPlace = (title) => {
    const name = destination(title);
    return name !== null && name === clean(title).join(' ') && !NOT_ALONE.has(name);
  };

  const BEFORE_A_CLASS = setOf('clase clases materia de');
  const AFTER_A_CLASS = setOf('clase online linea en virtual zoom meet teams salon aula grupo i ii iii iv v vi');
  const NOT_A_CLASS = new Set([
    ...ANOTHER_THING,
    ...setOf('junta reunion cliente clientes call cita entrevista trabajo oficina'),
  ]);
  const SUBJECT_NAMES = new Set(SUBJECTS.names);
  function isASubject(title) {
    const words = clean(title).filter((w) => !/\d/.test(w));
    while (BEFORE_A_CLASS.has(words[0])) words.shift();
    while (AFTER_A_CLASS.has(words.at(-1))) words.pop();
    return SUBJECT_NAMES.has(words.join(' '));
  }
  function mentionsASubject(title) {
    const words = clean(title);
    if (any(words, NOT_A_CLASS)) return false;
    if (SUBJECTS.starts.some((s) => words.join(' ').startsWith(s + ' '))) return true;
    for (let i = 0; i < words.length; i++)
      for (let j = i + 2; j <= words.length; j++) if (SUBJECT_NAMES.has(words.slice(i, j).join(' '))) return true;
    return false;
  }
  const CALENDAR_HINTS = {
    School: setOf(
      'escuela clases clase universidad uni facultad prepa colegio materias semestre horario school ipn upiicsa unam uam tec',
    ),
    Work: setOf('trabajo oficina chamba work job'),
  };
  const sceneOfCalendar = (name) => Object.keys(CALENDAR_HINTS).find((s) => any(clean(name || ''), CALENDAR_HINTS[s]));

  /* ---------- hours written in the title: server/hours.py ---------- */
  const WITH_AM_PM = '\\b(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)\\b';
  const A_LAS = '\\ba las? (\\d{1,2})(?::(\\d{2}))?\\b';
  // prettier-ignore
  const USUAL_HOUR = {
    Doctor: 11, Soccer: 18, 'Romantic date': 20, Home: 13, Party: 21, Birthday: 17, School: 9, Work: 10, Friends: 15,
    Family: 14, Exercise: 8, Trip: 12, Concert: 20, Movies: 19, Pet: 17, Car: 11, Paperwork: 10, Shopping: 16, Reading: 20, Rest: 16,
  };
  function findHour(title) {
    const t = title.toLowerCase();
    let m = t.match(new RegExp(WITH_AM_PM));
    const minutes = m && +(m[2] || 0);
    if (m) return +m[1] <= 12 && minutes < 60 ? (+m[1] % 12) + (m[3] === 'pm' ? 12 : 0) + minutes / 60 : null;
    m = t.match(new RegExp(A_LAS));
    if (m && +m[1] < 24 && +(m[2] || 0) < 60) return (+m[1] >= 1 && +m[1] <= 7 ? +m[1] + 12 : +m[1]) + +(m[2] || 0) / 60;
    return null;
  }
  const removeHour = (title) =>
    title
      .replace(new RegExp(`(\\ba las? )?${WITH_AM_PM}|${A_LAS}`, 'gi'), ' ')
      .split(/\s+/)
      .filter(Boolean)
      .join(' ') || title;

  /* ---------- weather against your plans: server/notices.py ---------- */
  const MIGHT_RAIN = 30;
  const WILL_RAIN = 60;
  const COLD = 12;
  const HOT = 28;
  const HOMEWORK = setOf('tarea tareas estudiar repasar');
  const CHURCH = setOf('misa misas iglesia rosario rezo oracion novenario funeral velorio velacion entierro sepelio cremacion');
  const ONLINE = setOf('zoom meet teams online linea virtual');
  const OUTDOORS = setOf('correr corrida running trotar bici bicicleta caminar caminata parque rodada');
  const OPEN_AIR = setOf('field park mountain beach sea snow garden clouds');
  const VET = setOf('vet veterinario veterinaria vacuna vacunas estetica');
  const niceHour = (q) => `${q % 12 || 12} ${q < 12 ? 'am' : 'pm'}`;

  function activity(scene, title) {
    const words = clean(title);
    if (scene === 'Home' && any(words, setOf('ropa lavanderia tender lavadora'))) return 'Laundry';
    if (scene === 'School' && any(words, HOMEWORK)) return 'Homework';
    if (scene === 'Party' && any(words, setOf('posada posadas pinata'))) return 'Posada';
    if (scene === 'Ceremony' && any(words, setOf('boda bodas'))) return 'Wedding';
    if (scene === 'Ceremony' && any(words, CHURCH)) return 'Mass';
    return scene;
  }
  function bestHour(hour, weather, dry, { start = 8, end = 18, busy = new Set(), free = 1 }) {
    const rain = new Map(weather.map((w) => [w.hour, w.rain]));
    let best = null;
    for (let q = Math.max(8, start); q <= end - dry; q++) {
      let good = true;
      for (let i = 0; i < dry; i++) if ((rain.get(q + i) ?? 100) >= MIGHT_RAIN) good = false;
      for (let i = 0; i < free; i++) if (busy.has(q + i)) good = false;
      if (good && (best === null || Math.abs(q - hour) < Math.abs(best - hour))) best = q;
    }
    return best;
  }
  const IF_IT_RAINS = {
    Soccer: ['during your match', 'Pack a change of clothes.', 'Pack a towel just in case.'],
    Party: ['around your party', 'Take an umbrella and leave early.', null],
    Birthday: ['around the birthday', "If it's outdoors, look for some cover.", 'Have a plan with a roof.'],
    Posada: ['at the posada', 'Find a roof for the piñata.', 'Think of a covered spot for the piñata.'],
    Wedding: ['at the wedding', 'Take an umbrella and mind your shoes.', 'Pack an umbrella.'],
    School: ['around school time', 'Take an umbrella and leave early.', null],
    Friends: ['when you meet up', 'Pick a place with a roof.', 'Better pick a place with a roof.'],
    Trip: ['around your trip', 'Leave extra time for traffic.', null],
    Concert: ['at the concert', "Take a raincoat: umbrellas aren't always allowed in.", 'Pack a raincoat.'],
  };
  function makeNotice(scene, title, hour, weather, { end = null, start = 8, busy, place = null } = {}) {
    const words = clean(title);
    let what = activity(scene, title);
    if (any(words, ONLINE)) return null;
    if (place) what = OPEN_AIR.has(place) ? 'Outdoors' : 'Indoors';

    const begins = Math.floor(hour);
    const ends = end ? Math.max(begins + 1, Math.ceil(end)) : begins + (what === 'Laundry' ? 3 : 2);
    const during = weather.filter((w) => begins <= w.hour && w.hour < ends);
    if (!during.length) return null;
    const rain = Math.round(Math.max(...during.map((w) => w.rain)));
    const lowest = Math.round(Math.min(...during.map((w) => w.temperature)));
    const highest = Math.round(Math.max(...during.map((w) => w.temperature)));

    if (what === 'Laundry' && rain >= MIGHT_RAIN) {
      const other = bestHour(begins, weather, 3, { start, busy });
      if (other === null) return `${rain}% chance of rain. It won't dry, better do it another day.`;
      return `${rain}% chance of rain and it'll get soaked. Better hang it at ${niceHour(other)}.`;
    }
    if (what === 'Romantic date') {
      const tips = [];
      if (lowest <= COLD) tips.push(`It'll be cold, ${lowest}°. Take a jacket.`);
      if (rain >= MIGHT_RAIN) tips.push(`${rain}% chance of rain: umbrella for two.`);
      return tips.join(' ') || null;
    }
    const walk = what === 'Pet' && !any(words, VET);
    const outside = what === 'Outdoors' || (what === 'Exercise' && any(words, OUTDOORS));
    if ((walk || outside) && rain >= MIGHT_RAIN) {
      const length = ends - begins;
      const other = bestHour(begins, weather, length, { start, end: 21, busy, free: length });
      const when = walk ? 'during the walk' : "while you're out there";
      if (other !== null) return `${rain}% chance of rain ${when}. Better go at ${niceHour(other)}.`;
      return `${rain}% chance of rain ${when}. ${walk ? 'Keep it short and take an umbrella.' : 'Have a plan B with a roof.'}`;
    }
    if (what in IF_IT_RAINS && rain >= MIGHT_RAIN) {
      const [when, certain, possible] = IF_IT_RAINS[what];
      if (rain >= WILL_RAIN) return `${rain}% chance of rain ${when}. ${certain}`;
      if (possible) return `It might rain ${when} (${rain}%). ${possible}`;
    }
    if (highest >= HOT) {
      if (walk) return `It'll be hot, ${highest}°. The pavement burns paws: stick to the shade and take water.`;
      if (outside || what === 'Soccer') return `It'll be hot, ${highest}°. Take extra water.`;
    }
    if (lowest <= COLD && ['Party', 'Posada', 'Concert', 'Friends', 'Outdoors'].includes(what))
      return `It'll be cold, ${lowest}°. Take a jacket.`;
    return null;
  }

  /* ---------- putting it together: server/main.py ---------- */
  // prettier-ignore
  const DRAWING = {
    Doctor: 'doctor', Soccer: 'soccer', Laundry: 'laundry', 'Romantic date': 'date', Party: 'party', Birthday: 'birthday',
    Posada: 'posada', School: 'school', Homework: 'homework', Work: 'work', Friends: 'friends', Family: 'family',
    Exercise: 'exercise', Trip: 'trip', Concert: 'concert', Movies: 'movies', Pet: 'pet', Grooming: 'grooming', Bills: 'bills',
    Home: 'cleaning', Car: 'car', Paperwork: 'paperwork', Ceremony: 'ceremony', Mass: 'mass', Wedding: 'wedding',
    Shopping: 'shopping', Reading: 'reading', Rest: 'rest', 'Normal day': 'normal',
  };
  const keyOf = (title) => clean(removeHour(title)).join(' ') || withoutEmojis(removeHour(title)).trim();

  function pickScene(title, corrections, calendar) {
    const key = keyOf(title);
    if (Object.hasOwn(corrections, key)) return { scene: corrections[key], confidence: 1, source: 'correction' };
    if (isASubject(title)) return { scene: 'School', confidence: 1, source: 'catalog' };
    const found = find(title);
    if (found) return { scene: found.scene, confidence: 1, source: 'catalog', found };
    if (mentionsASubject(title)) return { scene: 'School', confidence: 1, source: 'catalog' };
    if (isJustAPlace(title)) return { scene: 'Trip', confidence: 1, source: 'catalog' };
    const guess = classify(title);
    if (guess.confidence >= MODEL.min_confidence) return { ...guess, source: 'model' };
    const hint = sceneOfCalendar(calendar);
    if (hint) return { scene: hint, confidence: guess.confidence, source: 'calendar' };
    return { scene: 'Normal day', confidence: guess.confidence, source: 'doubt', guess: guess.scene };
  }
  function prepare(event, weather, corrections = {}, options = {}) {
    const { title, end = null, all_day = false } = event;
    const { found, ...r } = pickScene(removeHour(title), corrections, event.calendar);
    const hour = event.hour ?? findHour(title) ?? (found?.hour || (USUAL_HOUR[r.scene] ?? 12));
    return {
      ...r,
      title,
      hour,
      end,
      all_day,
      drawing: found ? 'catalog' : DRAWING[activity(r.scene, title)],
      recipe: found ? recipe(found) : null,
      destination: r.scene === 'Trip' ? destination(title) : null,
      notice: makeNotice(r.scene, title, hour, weather, { end, place: found?.place, ...options }),
    };
  }
  function day(events, weather, corrections, start = 8) {
    return events.map((e) => {
      const busy = new Set(); // hours when you already have another plan
      for (const o of events)
        if (o !== e && !o.all_day)
          for (let q = Math.floor(o.hour); q < Math.max(Math.floor(o.hour) + 1, Math.ceil(o.end)); q++) busy.add(q);
      return prepare(e, weather, corrections, { start, busy });
    });
  }
  // Made-up weather: the rain you picked falls around the event
  const simulate = (hour, rain, temperature) =>
    Array.from({ length: 24 }, (_, q) => ({
      hour: q,
      rain: hour - 1 <= q && q <= hour + 2 ? rain : Math.min(rain, 10),
      temperature,
      clouds: 0,
    }));

  return { classify, day, prepare, simulate, keyOf, scenes: [...MODEL.scenes].sort() };
})();
