// Christmas at home: the tree all season and, on the night of the 24th, Santa.

// What there is on that date at hour h
function christmasAt(date, h) {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  return {
    tree: day >= 1201 || day <= 106, // until Three Kings' Day
    santa: (day === 1224 && h >= 19) || (day === 1225 && h < 7.5),
    gifts: day === 1225 && h >= 7.5,
  };
}

const GIFTS = [
  [186, 183, 14, 12, 1, 3],
  [226, 183, 13, 10, 3, 1],
  [201, 185, 11, 9, 4, 3],
];
// x: center, y: floor. color and ribbon are ramps
const gift = ([x, y, w, tall, color, ribbon]) =>
  cut(() => {
    rect(x - w / 2, y - tall, w, tall, (i, j) => (j < 3 ? 2.6 : i > w - 4 ? 1.5 : 2), color);
    rect(x - 1, y - tall, 3, tall, 2.8, ribbon);
    for (const side of [-1, 1]) {
      line(x, y - tall - 1, x + side * 4, y - tall - 4, 2.8, ribbon, 2);
      line(x + side * 4, y - tall - 2, x, y - tall - 1, 2.2, ribbon);
    }
  });

function christmasTree(x, y, tall, T, n = 0) {
  const width = (j) => 3 + (j % 22) * 0.6 + j * 0.17;
  cut(() => {
    rect(x - 3, y - 14, 6, 14, 1.4, 3);
    rect(x - 7, y - 6, 14, 6, (i) => (i < 4 ? 2.4 : 1.7), 1);
    for (let j = 0; j < tall; j++) {
      const w = width(j);
      rect(x - w, y - 12 - tall + j, w * 2, 1, (i) => (j % 22 > 18 ? 0.9 : i < w * 0.7 ? 2.2 : 1.6), 4);
    }
  });
  const top = y - 12 - tall;
  cut(() => spr(['...e...', '...e...', 'eeeeeee', '.eeeee.', '..eee..', '.ee.ee.'], x - 3, top - 5, { e: [3, 3] }));
  // gold garland, one on each layer
  for (let j = 14; j < tall; j += 22)
    for (let i = -width(j); i < width(j); i++) px(x + i, top + j + Math.sin((i / width(j)) * 1.6) * 3, 2.6, 3);
  for (let i = 0; i < 20; i++) {
    const j = 8 + (i * (tall - 12)) / 20;
    const on = Math.sin(T * 2.4 + i * 2) > -0.3;
    const lx = x + Math.sin(i * 2.4) * width(j) * 0.75;
    rect(lx, top + j, 2, 2, on ? 3 : 1.4, [1, 3, 5][i % 3]);
    if (on && n > 0.3) add(lx + 1, top + j + 1, 6, 1.5 * n);
  }
  if (n > 0.3) {
    add(x, top - 2, 16, 1.6 * n);
    add(x, y - 34, 60, 0.7 * n);
  }
}

// Little lights hanging from the top of the window
function windowLights([wx, wy, ww], T, n) {
  for (let i = 0; i <= ww + 8; i++) px(wx - 4 + i, wy - 1 + Math.sin(((i % 20) / 20) * 3.14) * 4, 1, 4);
  for (let i = 0; i < 10; i++) {
    const on = Math.sin(T * 2 + i * 2.1) > -0.4;
    const x = wx - 2 + i * 10.3;
    const y = wy + 1 + Math.sin((((i * 10.3 + 2) % 20) / 20) * 3.14) * 4;
    rect(x, y, 2, 3, on ? 3 : 1.3, [1, 3, 4][i % 3]);
    if (on && n > 0.3) add(x + 1, y + 1, 6, 0.9 * n);
  }
}

function reindeer(x, y, T, red) {
  const gallop = Math.sin(T * 9);
  for (const [foot, side] of [
    [-4, 1],
    [-2, -1],
    [3, 1],
    [5, -1],
  ])
    line(x + foot, y + 2, x + foot + gallop * side * 3, y + 7, 1.2, 3);
  rect(x - 5, y - 2, 11, 5, (i, j) => (j < 1 ? 2.2 : 1.5), 3);
  px(x - 6, y - 3, 5);
  line(x + 5, y - 1, x + 8, y - 6, 1.7, 3, 2);
  rect(x + 7, y - 8, 5, 3, 1.9, 3);
  px(x + 12, y - 7, red ? 2.4 : 0, red ? 1 : 0);
  for (const [a, b] of [
    [0, 0],
    [0, -1],
    [-1, -2],
    [1, -2],
    [-2, -3],
    [2, -3],
  ])
    px(x + 8 + a, y - 9 + b, 2.8, 3);
}

// Crosses the sky from left to right. It's drawn inside the window (win), over the city
function sleigh(T, u, win) {
  const [wx, wy, ww, wh] = win;
  clip = [wx, wy, wx + ww, wy + wh];
  const x = wx - 14 + u * (ww + 100);
  const yAt = (a) => wy + 40 - Math.sin(((a - wx) / ww) * 2.4) * 11 + Math.sin(T * 3 + a * 0.05) * 1.5;
  for (let i = 0; i < 26; i++) {
    const a = x - 82 - i * 2.6;
    if (hash(i, Math.floor(T * 6)) > 0.35) px(a, yAt(a) + 4 + hash(i, 4) * 9, i < 12 ? 5 : 3, i % 2 ? 3 : 0);
  }
  line(x - 62, yAt(x - 62), x - 4, yAt(x - 4) - 1, 2.6, 3); // the reins
  cut(() => {
    for (let i = 0; i < 3; i++) reindeer(x - 6 - i * 19, yAt(x - 6 - i * 19), T + i * 0.2, i === 0);
  });
  add(x + 6, yAt(x - 6) - 7, 8, 1.2); // the red nose shines
  const sx = x - 72;
  const sy = Math.round(yAt(sx));
  cut(() => {
    disc(sx - 5, sy - 6, 6, (i) => (i < -1 ? 2.4 : 1.8), 3); // the sack
    rect(sx - 1, sy - 9, 8, 9, 2, 1);
    rect(sx, sy - 14, 6, 5, 2.4, 2);
    rect(sx, sy - 11, 7, 4, 5);
    rect(sx - 1, sy - 17, 7, 2, 5);
    rect(sx, sy - 20, 5, 3, 2, 1);
    px(sx - 1, sy - 19, 5);
    rect(sx - 12, sy - 2, 23, 6, (i, j) => (j < 1 ? 3 : 1.7), 1);
    rect(sx - 13, sy - 5, 3, 5, 3, 3);
    line(sx - 12, sy + 7, sx + 12, sy + 7, 2.8, 3);
    line(sx + 12, sy + 7, sx + 15, sy + 4, 2.8, 3);
    line(sx - 7, sy + 4, sx - 7, sy + 7, 2, 3);
    line(sx + 6, sy + 4, sx + 6, sy + 7, 2, 3);
  });
  clip = [0, 0, W, 188];
}

function santa(o) {
  guy({
    ...o,
    y: 184,
    tall: 1,
    hair: 4.6,
    tv: 2,
    tk: 1,
    leg: 1.4,
    shoe: 0.3,
    gear(x, by, hy) {
      if (o.sack) disc(x - 11, by + 8, 10, (i, j) => (i + j < -5 ? 2.8 : i > 4 ? 1.4 : 2), 3);
      disc(x + 1, by + 12, 9, (i) => (i < -4 ? 1.4 : 2), 1, 1.05); // the belly
      rect(x - 8, by + 14, 19, 3, 0.4);
      rect(x + 3, by + 13, 5, 5, 2.8, 3);
      rect(x - 7, by + 20, 17, 3, 5);
      // beard, mustache and hat
      disc(x + 2, hy + 15, 5, (i, j) => (j > 2 ? 4 : 5));
      rect(x - 6, hy + 5, 3, 7, 5);
      rect(x - 2, hy + 10, 9, 2, 5);
      rect(x + 2, hy + 12, 3, 1, 1.4, 1);
      rect(x - 8, hy + 1, 15, 4, 5);
      for (let j = 0; j < 9; j++) rect(x - 6 - j * 0.3, hy - j, 12 - j * 1.1, 1, j > 5 ? 1.6 : 2.1, 1);
      line(x - 8, hy - 7, x - 11, hy - 1, 1.7, 1, 3);
      disc(x - 11, hy + 1, 2, 5);
      if (o.gift) {
        rect(x + 7, by + 5 + o.low, 12, 10, (i, j) => (j < 3 ? 2.6 : 2), o.gift[4]);
        rect(x + 12, by + 5 + o.low, 3, 10, 2.8, o.gift[5]);
        rect(x + 6, by + 9 + o.low, 3, 3, 5);
      }
    },
  });
}

// The night of the 24th while you sleep. Each round lasts 27 seconds: he flies by, comes in, leaves a gift and goes.
const ROUND = 27;
const FLIGHT = 5.6;
const flight = (T, win) => T % ROUND < FLIGHT && sleigh(T, (T % ROUND) / FLIGHT, win);

function santaVisit(T) {
  const q = T % ROUND;
  const round = Math.floor(T / ROUND) % GIFTS.length;
  const left = q > 14;
  GIFTS.slice(0, round + (left ? 1 : 0)).forEach(gift);
  const mine = GIFTS[round];
  const stop = 164;
  if (q > 7 && q < 11.5) santa({ x: Math.round(mix(262, stop, (q - 7) / 4.5)), T, d: -1, pose: 'walk', sack: 1 });
  else if (q >= 11.5 && q < 14)
    santa({ x: stop, T, d: 1, gift: mine, low: Math.round(ss(12.3, 14, q) * 12), hands: [[8, 8 + ss(12.3, 14, q) * 12]] });
  else if (q >= 14 && q < 17.5) {
    santa({ x: stop, T, d: 1, hands: [[7, -3]] }); // a finger to his lips
    cut(() => tiny('SHH', stop - 12, 124 - Math.min(4, (q - 14) * 6), 5, 0, 2));
  } else if (q >= 17.5 && q < 22) santa({ x: Math.round(mix(stop, 262, (q - 17.5) / 4.5)), T, d: 1, pose: 'walk', sack: 1 });
  if (left && q < 19)
    for (let i = 0; i < 9; i++) {
      const u = (q * 0.7 + hash(i, 3)) % 1;
      const x = mine[0] + (hash(i, 1) - 0.5) * 30;
      const y = mine[1] - 6 - u * 24;
      px(x, y, 5);
      if (i % 3 === 0)
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          px(x + a, y + b, 3, 3);
    }
}
