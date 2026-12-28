// Which scene goes at each hour. A base day, with whatever surrounds each event placed on top.
// Each row: [starting hour, id, drawing function, text below the title]

const BASE = [
  [6, 'sleep', home, () => 'Sleep a little longer'],
  [7.5, 'coffee', home, () => 'Coffee first, then the day'],
  [10, 'stroll', reforma, () => 'A normal day in the city'],
  [17, 'tacos', reforma, () => (here().abroad ? 'Something tasty, then home' : 'Tacos al pastor, then home')],
  [19.7, 'night', home, () => 'Home at last'],
  [22.2, 'sleep', home, () => 'Good night'],
];

// Where the rain doesn't fall. In rooms with the lights on, people also don't look dim at night.
const LIT = new Set([
  dinner,
  party,
  school,
  work,
  family,
  gym,
  concert,
  barbershop,
  bills,
  cleaning,
  garage,
  counter,
  church,
  eventHall,
  mall,
  reading,
]);
const INDOORS = new Set([...LIT, home, waitingRoom, clinic, cinema]);

// Hours counted from the event: -1 is one hour before. "lasts" is used if your calendar doesn't say when it ends.
const DRAWINGS = {
  doctor: {
    draw: clinic,
    text: 'The doctor is seeing you',
    lasts: 1,
    before: [
      [-2, 'commute', reforma, () => 'On the way'],
      [-0.75, 'waitingRoom', waitingRoom, (e, h) => `Your turn in ${Math.max(1, Math.round((e.hour - h) * 60))} min`],
    ],
    after: [1.5, 'lollipop', reforma, () => 'You were brave: lollipop'],
  },
  soccer: { draw: pitch, text: 'Game on', lasts: 1.5, before: [[-1, 'commute', reforma, () => 'Off to the pitch']] },
  laundry: { draw: rooftop, text: 'Hanging laundry on the roof', lasts: 1.5, before: [] },
  date: { draw: dinner, text: 'Dinner for two', lasts: 2, before: [[-1, 'flowers', reforma, () => 'Flowers and all']] },
  party: { draw: party, text: 'Time to dance', lasts: 3, before: [[-1, 'commute', reforma, () => 'Off to the party']] },
  birthday: { draw: party, text: 'Cutting the cake', lasts: 3, before: [[-1, 'commute', reforma, () => 'Off to the birthday']] },
  posada: { draw: party, text: 'Breaking the piñata', lasts: 3, before: [[-1, 'commute', reforma, () => 'Off to the posada']] },
  school: { draw: school, text: 'In class', lasts: 2, before: [[-1, 'commute', reforma, () => 'Off to school']] },
  homework: { draw: work, text: 'Working on homework', lasts: 1.5, before: [] },
  work: { draw: work, text: 'Hard at work', lasts: 1, before: [] },
  friends: { draw: friends, text: 'With the crew', lasts: 2, before: [[-1, 'commute', reforma, () => 'Almost there']] },
  family: { draw: family, text: 'Family time', lasts: 3, before: [[-1, 'commute', reforma, () => 'Off to see the family']] },
  exercise: {
    draw: gym,
    text: 'One more, you got this',
    lasts: 1.5,
    before: [[-0.5, 'commute', reforma, () => 'Off to train']],
  },
  trip: { draw: airport, text: 'Off you go', lasts: 2, before: [[-1, 'commute', reforma, () => 'Got everything?']] },
  concert: { draw: concert, text: 'Turn it up', lasts: 3, before: [[-1, 'commute', reforma, () => "It's about to start"]] },
  movies: { draw: cinema, text: 'Shhh, it started', lasts: 2, before: [[-0.5, 'commute', reforma, () => 'Off to the movies']] },
  pet: { draw: park, text: 'A dog day, the good kind', lasts: 1, before: [] },
  grooming: {
    draw: barbershop,
    text: 'Looking sharp',
    lasts: 1,
    before: [[-0.5, 'commute', reforma, () => 'It was about time']],
  },
  bills: { draw: bills, text: 'Bye, money', lasts: 1, before: [] },
  cleaning: { draw: cleaning, text: 'House stuff', lasts: 1.5, before: [] },
  car: { draw: garage, text: 'Car stuff', lasts: 1, before: [] },
  paperwork: {
    draw: counter,
    text: 'Hang in there, almost your turn',
    lasts: 1.5,
    before: [[-1, 'commute', reforma, () => 'Did you bring copies?']],
  },
  mass: { draw: church, text: 'A quiet moment', lasts: 1, before: [[-0.5, 'commute', reforma, () => 'On the way']] },
  ceremony: { draw: eventHall, text: 'Everyone together', lasts: 1.5, before: [[-1, 'commute', reforma, () => 'On the way']] },
  wedding: { draw: church, text: 'To the newlyweds!', lasts: 3, before: [[-1, 'commute', reforma, () => 'Off to the wedding']] },
  shopping: { draw: mall, text: 'Out shopping', lasts: 1.5, before: [[-0.5, 'commute', reforma, () => 'Off to the mall']] },
  reading: { draw: reading, text: 'Lost in a good book', lasts: 1, before: [] },
  rest: { draw: hammock, text: 'Some time for yourself', lasts: 2, before: [] },
  normal: { draw: reforma, text: null, lasts: 1, before: [] },
};

// How to draw an event: from the catalog, if it has a recipe, or one of the scenes above
const drawingOf = (e) =>
  e.recipe
    ? {
        draw: compose,
        text: e.recipe.text,
        lasts: e.recipe.lasts,
        before: e.recipe.home ? [] : [[-0.5, 'commute', reforma, () => 'On the way']],
      }
    : DRAWINGS[e.drawing];

const clockText = (h) => {
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};

const endOf = (e) => (e.end > e.hour ? e.end : e.hour + drawingOf(e).lasts);

// Returns the parts of the day in order: [{ from, id, draw, text, event }]
function buildDay(events) {
  let parts = BASE.map(([from, id, draw, text]) => ({ from, id, draw, text }));
  let busy = 0; // the previous event lasts until here: the commute to the next one doesn't cover it
  for (const e of [...events].sort((a, b) => a.hour - b.hour)) {
    const d = drawingOf(e);
    const end = endOf(e);
    const mine = d.before.map(([x, id, draw, text]) => ({ from: e.hour + x, id, draw, text, event: e }));
    mine.push({
      from: e.hour,
      id: 'event',
      draw: d.draw,
      text: () => d.text || t('{from} to {to}', { from: clockText(e.hour), to: clockText(Math.min(end, 23.99)) }),
      event: e,
    });
    let exit = end;
    if (d.after) {
      const [lasts, id, draw, text] = d.after;
      mine.push({ from: end, id, draw, text, event: e });
      exit = end + lasts;
    }
    const visible = mine
      .map((p, i) => ({ ...p, until: mine[i + 1]?.from ?? exit }))
      .filter((p) => p.id === 'event' || p.until > busy)
      .map((p) => ({ ...p, from: p.id === 'event' ? p.from : Math.max(p.from, busy) }));
    const start = visible[0].from;
    const following = parts.findLast((p) => p.from <= exit) || parts[0];
    parts = [
      ...parts.filter((p) => p.from < start),
      ...visible,
      { ...following, from: exit },
      ...parts.filter((p) => p.from > exit),
    ];
    busy = Math.max(busy, end);
  }
  return parts;
}

// The part of the day at hour h, and how far along it is (k from 0 to 1)
function partAt(parts, h) {
  let i = 0;
  while (i < parts.length - 1 && h >= parts[i + 1].from - 1e-6) i++;
  const until = parts[i + 1]?.from ?? 24;
  return { ...parts[i], k: cl((h - parts[i].from) / Math.max(until - parts[i].from, 0.01)) };
}
