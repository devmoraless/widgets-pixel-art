// The lock screen: just you and what you are holding, in opaque grays over a transparent background, because iOS takes the colors away.
// Catalog activities already have their own piece (ACTIONS in web/pieces.js). Here is how you look in the scenes that aren't made of pieces.

const lock = (() => {
  const X = 120; // where you stand
  const me = (T, o) => who(0, { x: X, y: FLOOR, T, d: 1, ...o });
  const walk = (T, o) => me(0.5, { pose: 'walk', swing: Math.sin(T * 6), ...o });
  const pack = (T) =>
    walk(T, {
      gear: (a, by) => {
        rect(a - 11, by + 1, 6, 11, 2.6, 1);
        rect(a - 10, by + 6, 4, 4, 3.6, 1);
      },
    });
  const seated = (T, o) => {
    chair(X, 164, 1);
    who(0, { x: X, y: 164, T, d: 1, pose: 'sit', ...o });
  };
  const cake = (x) =>
    cut(() => {
      rect(x, 160, 30, 3, 3, 3);
      rect(x + 3, 163, 3, 19, 2, 3);
      rect(x + 24, 163, 3, 19, 2, 3);
      rect(x + 5, 150, 20, 10, (i, j) => (j < 3 ? 5 : 3), 1);
      for (const i of [9, 15, 21]) {
        rect(x + i, 145, 1, 5, 4);
        rect(x + i, 143, 1, 2, 5, 3);
      }
    });
  const activity = (id) => (T) => {
    const a = ACTIVITIES.find((one) => one.id === id);
    ACTIONS[a.do]({ n: 0, r: 0, h: 12, wet: false, cold: false }, T, a.with || {});
  };

  // By drawing (web/day.js) and by part of the day
  const POSES = {
    doctor: activity('physiotherapy'),
    soccer: (T) => {
      me(T, {
        legs: [
          [-5, 9],
          [10, 6],
        ],
        hands: [
          [-10, 4],
          [9, 5],
        ],
      });
      cut(() => {
        disc(X + 24, FLOOR - 6, 6, 5);
        rect(X + 22, FLOOR - 8, 4, 4, 1.4);
        rect(X + 18, FLOOR - 4, 2, 3, 1.6);
        rect(X + 28, FLOOR - 4, 2, 3, 1.6);
      });
    },
    laundry: (T) => {
      me(T, {
        x: X - 26,
        hands: [
          [10, -6],
          [12, -4],
        ],
      });
      line(X - 34, 148, X + 52, 148, 5);
      for (const [x, k] of [
        [X - 8, 1],
        [X + 16, 4],
        [X + 38, 3],
      ])
        cut(() => {
          rect(x, 149, 12, 16, 3, k);
          rect(x - 4, 149, 20, 6, 3, k);
        });
    },
    date: (T) => ACTIONS.eat({}, T, { item: 'dinner', two: true }),
    party: activity('dance'),
    birthday: (T) => {
      me(T, { x: X - 16, hold: 'up' });
      cake(X + 4);
    },
    posada: (T) => {
      me(T, {
        x: X - 18,
        hands: [
          [9, -3],
          [10, -1],
        ],
        gear: (a, by) => line(a + 10, by - 1, a + 26, by - 8, 3, 3, 2),
      });
      line(X + 22, 140, X + 22, 146, 5);
      cut(() => {
        for (let i = 0; i < 7; i++)
          line(X + 22, 155, X + 22 + Math.cos(i * 0.9) * 13, 155 + Math.sin(i * 0.9) * 11, 3, i % 2 ? 1 : 3, 2);
        disc(X + 22, 155, 7, (a, b) => (b % 3 ? 3.6 : 2.4), 1);
      });
    },
    school: activity('exam'),
    homework: activity('writing'),
    work: activity('programming'),
    friends: (T) => ACTIONS.eat({}, T, { item: 'pizza', two: true }),
    family: (T) => ACTIONS.eat({}, T, { item: 'lunch', two: true }),
    exercise: (T) => {
      me(T, { hold: 'up' });
      cut(() => {
        rect(X - 24, 146, 49, 2, 4);
        for (const x of [X - 27, X + 22]) rect(x, 140, 6, 14, 3);
      });
    },
    trip: (T) => {
      walk(T, {
        hands: [
          [-12, 6],
          [6, 6],
        ],
      });
      cut(() => {
        rect(X - 27, FLOOR - 21, 13, 18, (i) => (i % 4 ? 3 : 2.2), 1);
        rect(X - 16, FLOOR - 27, 2, 7, 4);
        rect(X - 26, FLOOR - 3, 3, 3, 1.4);
        rect(X - 18, FLOOR - 3, 3, 3, 1.4);
      });
    },
    concert: activity('singing'),
    movies: (T) => seated(T, { hands: [[7, 0]], gear: (a, by) => rect(a + 7, by - 1, 8, 9, (i) => (i % 3 ? 5 : 2.2), 1) }),
    pet: (T) => {
      walk(T, { x: X - 14, hands: [[12, 5]] });
      dog(X + 24, FLOOR, 0.5, 1, true);
      line(X, FLOOR - 16, X + 20, FLOOR - 9, 4);
    },
    grooming: activity('teeth'),
    bills: activity('writing'),
    cleaning: (T) => {
      me(T, {
        hands: [
          [8, 2],
          [10, 6],
        ],
      });
      line(X + 13, FLOOR - 30, X + 19, FLOOR - 7, 4, 3, 2);
      cut(() => rect(X + 14, FLOOR - 7, 13, 7, (i, j) => (i % 3 ? 3 : 2), 3));
    },
    car: (T) => {
      me(T, { x: X - 34, hands: [[8, -8]] });
      cut(() => {
        rect(X - 14, FLOOR - 17, 56, 13, 3, 1);
        for (let j = 0; j < 11; j++) rect(X - 2 - j * -0.6, FLOOR - 18 - j, 34 - j * 1.2, 1, j < 2 ? 3 : 4.6, 1);
        rect(X + 13, FLOOR - 28, 2, 11, 3, 1);
        for (const x of [X - 3, X + 31]) disc(x, FLOOR - 4, 5, (a, b) => (a * a + b * b < 5 ? 4.6 : 1.4));
      });
    },
    paperwork: (T) =>
      me(T, {
        hands: [[9, 2]],
        gear: (a, by) => rect(a + 8, by - 5, 11, 14, (i, j) => (j % 3 === 1 && i > 1 && i < 9 ? 2.6 : 5)),
      }),
    ceremony: (T) => {
      me(T, { x: X - 9, hold: 'up' });
      who(1, { x: X + 14, y: FLOOR, T: T + 1, d: -1, hold: 'up' });
    },
    wedding: activity('salsa'),
    mass: (T) =>
      seated(T, {
        hands: [
          [8, 3],
          [9, 3],
        ],
      }),
    shopping: (T) => {
      const bag = (x) =>
        cut(() => {
          rect(x, FLOOR - 15, 9, 11, 3.6, 1);
          rect(x + 2, FLOOR - 18, 5, 3, 4.6);
        });
      walk(T, {
        hands: [
          [12, 6],
          [-13, 6],
        ],
      });
      bag(X + 9);
      bag(X - 18);
    },
    reading: (T) => seated(T, { hold: 'book' }),
    rest: activity('massage'),
    normal: (T) => walk(T),
    // the rest of the day
    sleep: (T) => {
      cut(() => {
        rect(X - 32, 166, 66, 11, 2.4);
        rect(X - 34, 156, 4, 26, 2);
        rect(X + 33, 163, 4, 19, 2);
        rect(X - 29, 160, 17, 7, 5);
      });
      headAt(X - 20, 150, 1, { sleep: true });
      cut(() => rect(X - 10, 158, 43, 13, (i, j) => (j < 3 ? 4.4 : (i + j) % 8 < 2 ? 2.6 : 3), 1));
      tiny('Z', X, 148, 5);
      tiny('Z', X + 8, 143, 5);
    },
    coffee: (T) => me(T, { hold: 'cup' }),
    stroll: (T) => walk(T),
    night: (T) => me(T, { hold: 'cup' }),
    tacos: (T) => me(T, { hold: 'taco' }),
    commute: pack,
    waitingRoom: (T) => seated(T, {}),
    lollipop: (T) => me(T, { hold: 'lolly' }),
    flowers: (T) => walk(T, { hold: 'flowers' }),
  };

  // Pieces whose scene is too wide or too tall to fit here: the same thing, closer together
  const ball = (x, y, kind) =>
    cut(() => {
      if (kind === 'oval')
        for (let i = -7; i <= 7; i++)
          rect(x + i, y - Math.sqrt(1 - (i / 7.5) ** 2) * 4, 1, Math.sqrt(1 - (i / 7.5) ** 2) * 8, i === 0 ? 5 : 3, 3);
      else if (kind === 'disc') rect(x - 7, y, 15, 3, 5);
      else disc(x, y, kind === 'big' ? 6 : 2, (a, b) => (a === 0 || b === 0 ? 3 : 5));
    });
  const box = (x, y) =>
    cut(() => {
      rect(x, y, 18, 15, 3.4, 3);
      rect(x + 8, y, 3, 15, 5);
    });
  const CLOSER = {
    rally(T, o) {
      if (o.gear === 'hands' || o.gear === 'disc') {
        me(T, {
          hands: [
            [10, -5],
            [11, 0],
          ],
        });
        ball(X + 25, 152, o.gear === 'disc' ? 'disc' : o.ball === 'small' ? '' : o.ball || 'big');
      } else {
        const table = o.table;
        ACTIONS.rally({ n: 0, r: 0, h: 12 }, T, o);
        ball(you.x + 34, you.y - (table ? 20 : 30));
      }
    },
    hoop: (T) => {
      me(T, {
        hands: [
          [-8, 5],
          [11, 5],
        ],
      });
      ball(X + 18, 170, 'big');
    },
    fight(T, o) {
      if (!o.bag) return ACTIONS.fight({ n: 0, r: 0, h: 12 }, T, o);
      const glove = (a, by) => {
        disc(a + 15, by + 1, 4, 4.6, 1);
        disc(a + 9, by + 5, 4, 4.6, 1);
      };
      me(T, {
        hands: [
          [11, 0],
          [6, 4],
        ],
        gear: glove,
        ...(o.kicks && {
          legs: [
            [-4, 10],
            [16, -1],
          ],
        }),
      });
      cut(() => {
        rect(X + 24, 146, 14, 31, (i) => (i < 4 ? 3.8 : 3), 1);
        rect(X + 24, 152, 14, 3, 5);
        rect(X + 30, 141, 2, 5, 4);
      });
    },
    game(T, o) {
      seated(T, {
        x: X - 30,
        hands: [
          [9, 4],
          [8, 5],
        ],
        gear: (a, by) => !o.watch && rect(a + 8, by + 3, 8, 4, 4.6),
      });
      cut(() => {
        rect(X - 6, 144, 42, 28, 1.4);
        rect(X - 3, 147, 36, 22, (i, j) => (o.watch ? (j > 14 ? 3 : 4.4) : (i >> 2) + (j >> 2) === 5 || j > 17 ? 5 : 2.6), 5);
        rect(X + 11, 172, 8, 5, 2.4);
        rect(X, 177, 30, 6, 3, 3);
      });
    },
    look: (T) => {
      me(T, {
        x: X - 18,
        hands: [
          [-3, 8],
          [6, 3],
        ],
      });
      cut(() => {
        rect(X + 2, 143, 34, 27, 3, 3);
        rect(X + 5, 146, 28, 21, 5);
        disc(X + 25, 152, 3, 3, 3);
        for (let i = 0; i < 28; i++)
          rect(X + 5 + i, 167 - Math.abs(Math.sin(i * 0.23)) * 9, 1, Math.abs(Math.sin(i * 0.23)) * 9, 2.4, 4);
      });
    },
    help(T, o) {
      me(T, {
        hands: [
          [9, 3],
          [11, 6],
        ],
      });
      box(X + 9, 158);
      if (o.heart)
        [6, 9, 9, 7, 5, 3, 1].forEach((w, j) =>
          j ? rect(X + 18 - (w >> 1), 145 + j, w, 1, 5) : (rect(X + 14, 145, 3, 1, 5), rect(X + 19, 145, 3, 1, 5)),
        );
    },
  };
  const isSkin = (k) => k === 2 || (LOOK && k === RAMP[LOOK.skin]);
  let you = null; // the last time you were drawn

  // The biggest piece of canvas that fits in the widget (it is about 160 x 54 points above the text)
  const WIDE = 124;
  const TALL = 42;
  const sheet = document.createElement('canvas');
  const pen = sheet.getContext('2d');

  // For the list in the app: the same drawing with its midday colors
  function daylight(k, v) {
    const colors = k ? EX[k - 1] : P.blue.m;
    return colors[Math.max(0, Math.min(colors.length - 1, Math.round(k && colors.length < 6 ? v - 0.6 : v)))];
  }

  function picture(part, T, { color = false, wide = WIDE } = {}) {
    const recipe = part.id === 'event' && part.event.recipe;
    const pose = recipe ? null : POSES[part.id === 'event' ? part.event.drawing : part.id] || POSES.normal;
    // paints on an empty canvas and remembers where you are
    const drawGuy = guy;
    you = null;
    mV.fill(-1);
    mK.fill(0);
    clip = [0, 0, W, 188];
    guy = (o) => {
      if (!you && o.hair === undefined) you = o;
      drawGuy(o);
    };
    try {
      if (!recipe) pose(T);
      else if (recipe.do === 'asleep') POSES[recipe.with?.awake ? 'coffee' : 'sleep'](T);
      else if (CLOSER[recipe.do]) CLOSER[recipe.do](T, recipe.with || {});
      else ACTIONS[recipe.do]({ n: 0, r: 0, h: 12, wet: false, cold: false }, T, recipe.with || {});
    } finally {
      guy = drawGuy;
      flip = null;
    }

    const ink = (x, y) => mV[y * W + x] >= 0.5; // the outline lets the wallpaper through
    const spots = [];
    for (let y = 0; y < 188; y++) for (let x = 0; x < W; x++) if (ink(x, y)) spots.push([x, y]);
    if (!spots.length) return '';
    const edges = (list) => {
      const xs = list.map(([x]) => x);
      const ys = list.map(([, y]) => y);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1];
    };
    let [x0, y0, x1, y1] = edges(spots);
    if (x1 - x0 > wide) {
      const at = you ? you.x - (you.d < 0 ? wide * 0.7 : wide * 0.3) : (x0 + x1 - wide) / 2;
      x0 = Math.round(cl(at, x0, x1 - wide));
      x1 = x0 + wide;
    }
    const tall = recipe?.do === 'bath' ? 54 : TALL;
    if (y1 - y0 > tall) {
      y1 = Math.round(cl(you ? you.y + 4 : y1, y0 + tall, y1));
      y0 = y1 - tall;
    }
    // what the frame cut in half and isn't touching you is only noise: another player's hand, a corner of something
    let seen = spots.filter(([x, y]) => x >= x0 && x < x1 && y >= y0 && y < y1);
    const columns = new Set(seen.map(([x]) => x));
    const stray = (from, step) => {
      let x = from;
      while (columns.has(x) || columns.has(x + step) || columns.has(x + 2 * step)) x += step;
      const mine = you && (step > 0 ? you.x < x : you.x > x);
      return mine || Math.abs(x - from) > 40 ? null : x;
    };
    const [left, , right] = edges(spots);
    if (x0 > left && stray(x0, 1) !== null) x0 = stray(x0, 1);
    if (x1 < right && stray(x1 - 1, -1) !== null) x1 = stray(x1 - 1, -1) + 1;
    seen = seen.filter(([x]) => x >= x0 && x < x1);
    [x0, y0, x1, y1] = edges(seen);

    const scale = 4;
    sheet.width = (x1 - x0) * scale;
    sheet.height = (y1 - y0) * scale;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        if (!ink(x, y)) continue;
        const i = y * W + x;
        if (color) pen.fillStyle = `rgb(${daylight(mK[i], mV[i])})`;
        else {
          const tone = Math.round(255 * cl(mV[i] / 5 + (isSkin(mK[i]) ? 0.45 : 0.2))); // Apple asks for light, opaque grays
          pen.fillStyle = `rgb(${tone},${tone},${tone})`;
        }
        pen.fillRect((x - x0) * scale, (y - y0) * scale, scale, scale);
      }
    return sheet.toDataURL('image/png').split(',')[1];
  }

  return { picture };
})();
