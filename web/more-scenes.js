// More scenes. Each one receives s (hour, night, rain, event) and T (the animation clock).

/* ---------- shared pieces ---------- */
const LEFT_WINDOW = [14, 50, 54, 66]; // for when the middle of the wall is needed for something else

function table(x, y, w, cloth, k = 0, height = 28) {
  cut(() => {
    rect(x, y, w, 4, k ? 3 : 4.6, k);
    if (cloth) for (let a = 0; a < w; a++) rect(x + a, y + 4, 1, 9 + (a % 8 < 4 ? 2 : 0), a % 8 < 4 ? 2.4 : 1.9, cloth);
    else rect(x + 1, y + 4, w - 2, 3, k ? 2 : 3.4, k);
    rect(x + 3, y + 7, 3, height - 7, k ? 1.6 : 2.4, k);
    rect(x + w - 6, y + 7, 3, height - 7, k ? 1.3 : 2, k);
  });
}
function chair(x, y, d) {
  cut(() => {
    rect(x - (d > 0 ? 9 : -6), y - 27, 3, 27 + 16, 1.7, 3);
    rect(x - 8, y, 17, 3, 2.1, 3);
    rect(x + (d > 0 ? 6 : -9), y + 3, 3, 13, 1.3, 3);
  });
}
function steam(x, y, T, n = 4) {
  for (let i = 0; i < n; i++) px(x + Math.sin(T * 2 + i) * 1.6, y - i * 2 - ((T * 3) % 2), 4.6 - i * 0.4);
}
function frame(x, y, w, h, v, k) {
  cut(() => {
    rect(x, y, w, h, 2.6, 3);
    rect(x + 2, y + 2, w - 4, h - 4, v, k);
  });
}
function awning(T) {
  cut(() => {
    for (let i = 0; i < W; i++)
      rect(
        i,
        52,
        1,
        13 + (i % 12 === 0 || i % 12 === 11 ? -2 : 0),
        (i / 12) | 0 && ((i / 12) | 0) % 2 ? 2 : 3,
        ((i / 12) | 0) % 2 ? 1 : 3,
      );
  });
  for (let i = 0; i < 20; i++) rect(i * 12 + 6, 66 + ((T * 60 + i * 23) % 90), 1, 3, 5);
}
function stringLights(y) {
  for (let i = 0; i <= 12; i++) {
    const yy = y + 4 * Math.sin(i * 1.05);
    line(i * 20, yy, i * 20 + 20, y + 4 * Math.sin((i + 1) * 1.05), 0.8);
    cut(() => disc(i * 20 + 10, yy + 4, 2, 3, 3));
    add(i * 20 + 10, yy + 5, 13, 0.7);
  }
}
const DOG = [
  '...........oo...',
  '..........ooooo.',
  '..........ooeoon',
  '..........oooooo',
  '..bbbbbbbbbooo..',
  '.bbbbbbbbbbrr...',
  '.bbbbbbbbbbb....',
  '.bbbwwwwwbbb....',
];
function dog(x, y, T, d = 1, walking = true) {
  flip = d < 0 ? x : null;
  const p = walking ? Math.round(Math.sin(T * 9) * 2) : 0;
  cut(() => {
    spr(DOG, x - 8, y - 13, { b: [2, 3], o: [2.5, 3], w: [3, 3], e: [0], n: [0], r: [2, 1] });
    for (const [a, q] of [
      [-6, p],
      [-3, -p],
      [1, p],
      [3, -p],
    ])
      rect(x + a + q / 2, y - 5, 2, 5, 1.7, 3);
    line(x - 7, y - 9, x - 10, y - 14 + Math.sin(T * 14) * 2, 2, 3, 2);
  });
  flip = null;
}
// heads seen from behind, for audiences
function backOfHead(x, y, hair, clothes, k) {
  cut(() => {
    rect(x - 9, y + 8, 19, 40, clothes, k);
    disc(x, y, 8, (a, b) => hair + (b < -4 && a < 0 ? 0.8 : 0));
  });
}
function finish(v, n) {
  rect(0, 185, W, 3, 0);
  clip = [0, 0, W, H];
}

/* ---------- school ---------- */
function school(s, T) {
  s.lamp = 1;
  room(s, T, 1.8, LEFT_WINDOW);
  cut(() => {
    rect(84, 50, 112, 58, 1.7, 3);
    rect(87, 53, 106, 52, (a, b) => 1.1 + 0.25 * Math.sin(a * 0.2 + b * 0.3), 4);
    rect(84, 108, 112, 3, 2.6, 3);
  });
  tiny('2 + 2 = 4', 94, 58, 3, 4, 2);
  // a chart that draws itself
  const u = (T * 0.25) % 1;
  line(96, 98, 150, 98, 3, 4);
  line(96, 76, 96, 98, 3, 4);
  for (let i = 0; i < 50 * Math.min(1, u * 1.4); i++) px(98 + i, 94 - 14 * Math.sin((i / 50) * 3) - i * 0.08, 3, 3);
  tiny('EXAMEN', 160, 82, 3, 3);
  clock(216, 66, s.h);
  guy({
    x: 206,
    y: 172,
    T,
    d: -1,
    tall: 1,
    hair: 1.4,
    bun: 1,
    tv: 2,
    tk: 1,
    leg: 1,
    hold: Math.sin(T * 0.8) > 0 ? 'reach' : '',
    reach: Math.sin(T * 0.8) > 0,
    seed: 0.4,
  });
  // classmates at their desks; you are the one in the middle
  const desk = (x, y, o) => {
    chair(x, y, 1);
    guy({ x, y, T: T + o.seed * 5, d: 1, pose: 'sit', ...o });
    cut(() => {
      rect(x + 9, y - 9, 24, 3, 3, 3);
      rect(x + 28, y - 6, 3, 22, 1.7, 3);
      rect(x + 14, y - 11, 12, 2, 5);
    });
  };
  desk(34, 164, { hair: 1.7, tv: 2, tk: 4, seed: 0.8 });
  desk(140, 164, { hair: 2.4, bun: 1, tv: 4.4, tk: 0, seed: 0.3 });
  desk(86, 170, { seed: 0.2, hold: Math.sin(T * 0.9) > 0.5 ? 'up' : '' });
  finish();
}

/* ---------- work ---------- */
function work(s, T) {
  s.lamp = 1;
  room(s, T, 1.7, LEFT_WINDOW);
  // board with notes and a chart
  cut(() => rect(86, 50, 96, 54, 5));
  for (let i = 0; i < 6; i++)
    rect(93 + i * 7, 96 - [8, 13, 11, 20, 24, 31][i], 5, [8, 13, 11, 20, 24, 31][i], i === 5 ? 2 : 2.4, i === 5 ? 1 : 0);
  for (const [x, y, k] of [
    [140, 56, 3],
    [156, 58, 1],
    [142, 74, 4],
    [158, 76, 3],
  ]) {
    rect(x, y, 13, 12, 2.7, k);
    rect(x + 2, y + 3, 8, 1, 0.8, k);
    rect(x + 2, y + 6, 6, 1, 0.8, k);
  }
  clock(214, 66, s.h);
  plant(24, 184, 1.3);
  if (s.event?.drawing !== 'homework') guy({ x: 206, y: 178, T, d: -1, hair: 2.6, tv: 2, tk: 1, leg: 1, hold: 'cup', seed: 0.7 });
  chair(104, 166, 1);
  guy({ x: 104, y: 166, T, d: 1, pose: 'sit', reach: 1, seed: 0.2 });
  table(114, 154, 72, 0, 3, 30);
  cut(() => {
    rect(140, 126, 36, 24, 0.6);
    rect(156, 150, 5, 4, 1.4);
    rect(150, 152, 17, 2, 1.8);
  });
  rect(142, 128, 32, 20, 1.4);
  for (let i = 0; i < 6; i++) {
    const span = 6 + hash(i, Math.floor(T / 3)) * 18;
    rect(144 + (i % 3) * 2, 130 + i * 3, Math.min(span, Math.max(0, ((T % 3) / 2) * 30 - i * 3)), 1, 3, 1 + (i % 4));
  }
  add(150, 138, 26, 1.1);
  cut(() => rect(122, 151, 14, 3, 3.6));
  finish();
}

/* ---------- friends: tacos on the terrace ---------- */
function friends(s, T) {
  clip = [0, 0, W, 188];
  const raining = s.r > 0.25;
  const n = s.n;
  city(0, raining ? 20 : -8, s, T); // with the awning out, the city moves down so it doesn't cut the Angel's head off
  if (raining) rain(s, T); // it rains in the back: the awning covers all of you
  rect(0, 142, W, 46, (i, j) => mix(2.8, 1.4, n) - ((i + (j >> 3) * 9) % 18 === 0 || j % 8 === 7 ? 0.7 : 0) - s.r * 0.4);
  for (let x = 4; x < W; x += 24) cut(() => rect(x, 126, 3, 17, 1));
  cut(() => rect(0, 124, W, 3, 1.4));
  if (raining) awning(T);
  else stringLights(48);
  const laugh = (i) => (Math.sin(T * 1.1 + i * 1.7) > 0.2 ? Math.round(Math.abs(Math.sin(T * 12)) * 1.4) : 0);
  const friend = (i, o) =>
    guy({
      ...o,
      y: o.y - laugh(i),
      T: T + i,
      pose: 'sit',
      leg: 1.4,
      hold: i % 2 ? 'taco' : 'cup',
      seed: i * 0.23,
      scarf: s.cold,
    });
  // two behind the table and one at each end
  friend(1, { x: 103, y: 159, d: 1 }); // you
  friend(2, { x: 138, y: 159, d: -1, hair: 2.5, tv: 2.1, tk: 4 });
  chair(64, 164, 1);
  chair(177, 164, -1);
  friend(0, { x: 64, y: 164, d: 1, hair: 1.6, bun: 1, tv: 2, tk: 1 });
  friend(3, { x: 177, y: 164, d: -1, hair: 0.6, tv: 4.6, tk: 0, bun: 1 });
  table(77, 156, 88, 1);
  for (const x of [84, 116, 148])
    cut(() => {
      rect(x, 153, 9, 2, 5);
      disc(x + 4, 152, 3, (a, b) => (b < 0 ? 2.8 : 2), 3, 0.7);
    });
  const u = (T * 0.35) % 1;
  if (u < 0.7) cut(() => tiny('JAJA', Math.floor(T * 0.35) % 2 ? 48 : 162, 116 - u * 14, 3, 3, 2));
  if (n > 0.3) add(120, 150, 60, 0.9);
  finish();
}

/* ---------- family ---------- */
function family(s, T) {
  s.lamp = 1;
  room(s, T, 1.6);
  frame(16, 54, 22, 26, 3, 2);
  frame(44, 60, 18, 20, 3.4, 0);
  disc(27, 66, 5, 2, 3);
  disc(53, 70, 4, 1.4);
  if (new Date().getMonth() === 11) {
    // there is a Christmas tree in December
    cut(() => {
      rect(210, 168, 6, 14, 1.4, 3);
      for (let j = 0; j < 66; j++) {
        const w = 3 + (j % 22) * 0.7 + j * 0.16;
        rect(213 - w, 104 + j, w * 2, 1, j % 22 > 17 ? 1 : 1.7, 4);
      }
      spr(['..e..', '.eee.', 'eeeee', '.eee.', '.e.e.'], 211, 97, { e: [3, 3] });
    });
    for (let i = 0; i < 16; i++) {
      const j = 8 + i * 3.6;
      const w = (3 + (j % 22) * 0.7 + j * 0.16) * 0.8;
      if (Math.sin(T * 3 + i * 2) > -0.4) rect(213 + Math.sin(i * 2.4) * w, 104 + j, 2, 2, 3, 1 + (i % 2) * 2);
    }
  } else plant(214, 182, 1.6);
  const relative = (i, o) => guy({ ...o, T: T + i * 1.3, pose: 'sit', leg: 1.4, seed: i * 0.27 });
  relative(1, { x: 92, y: 157, d: 1, hair: 0.7, tv: 3.4, tk: 0 });
  relative(2, { x: 145, y: 157, d: -1, hair: 1.6, bun: 1, tv: 2.2, tk: 4 });
  chair(62, 162, 1);
  chair(174, 162, -1);
  relative(0, { x: 62, y: 162, d: 1, hair: 4, bun: 1, old: 1, tv: 2, tk: 1, hold: 'cup' }); // grandma
  relative(3, { x: 174, y: 162, d: -1, hold: 'taco' }); // you
  table(76, 154, 85, 1);
  cut(() => {
    rect(104, 138, 28, 15, (a) => (a < 5 ? 3 : a > 21 ? 1.4 : 2), 1); // the pot
    rect(100, 141, 36, 3, 1.4, 1);
    rect(102, 136, 32, 3, 4.6);
  });
  steam(112, 134, T, 7);
  steam(123, 132, T + 1.4, 7);
  for (const x of [84, 143]) cut(() => rect(x, 150, 11, 4, 5));
  finish();
}

/* ---------- exercise ---------- */
function gym(s, T) {
  s.lamp = 1;
  room(s, T, 1.5, LEFT_WINDOW);
  // mirror and weights
  cut(() => rect(88, 52, 104, 62, 4));
  for (let i = -30; i < 100; i += 26)
    for (let j = 0; j < 58; j++)
      for (let a = 0; a < 7; a++) if (i + j * 0.6 + a > 0 && i + j * 0.6 + a < 100) px(90 + i + j * 0.6 + a, 54 + j, 5);
  cut(() => {
    rect(156, 130, 72, 4, 1.6);
    rect(156, 152, 72, 4, 1.6);
    rect(158, 126, 3, 52, 1.2);
    rect(223, 126, 3, 52, 1.2);
  });
  for (let f = 0; f < 2; f++)
    for (let i = 0; i < 4; i++)
      cut(() => {
        const x = 163 + i * 15;
        const y = 124 + f * 22;
        rect(x, y, 4, 7, 2, 1 + ((i + f) % 4 > 1 ? 2 : 0));
        rect(x + 8, y, 4, 7, 2, 1 + ((i + f) % 4 > 1 ? 2 : 0));
        rect(x + 3, y + 2, 6, 2, 4);
      });
  // treadmill
  guy({ x: 46, y: 172, T: T * 1.8, d: 1, pose: 'walk', hair: 1.6, bun: 1, tv: 2, tk: 4, leg: 0.8, seed: 0.5 });
  cut(() => {
    rect(22, 173, 52, 6, (a) => ((a + Math.floor(T * 30)) % 8 < 1 ? 2 : 0.8));
    line(70, 173, 76, 140, 3, 0, 3);
    rect(66, 137, 14, 5, 2, 1);
  });
  // you with the barbell: feet stay put, arms stretch
  const y = 183;
  const height = 5 + Math.round((0.5 + 0.5 * Math.sin(T * 1.8)) * 7);
  guy({ x: 117, y, T: 0, d: 1, hold: 'up', height, seed: 0.2, leg: 0.9 });
  const b = y - 32 - height;
  cut(() => {
    rect(87, b, 61, 2, 4.6);
    for (const x of [88, 143]) {
      rect(x, b - 8, 4, 18, 2, 1);
      rect(x + (x < 117 ? -4 : 4), b - 5, 4, 12, 1.2, 1);
    }
    for (const x of [105, 127]) rect(x, b, 3, 3, 2.2, 2); // the hands grab the bar
  });
  for (let i = 0; i < 4; i++) {
    const u = (T * 1.2 + i / 4) % 1;
    px(117 + (i % 2 ? 12 : -12) * (0.6 + u * 0.6), y - 30 + u * 12, 5);
  }
  finish();
}

/* ---------- trip ---------- */
function plane(x, y) {
  cut(() => {
    for (let i = 0; i < 74; i++) {
      const r = 8 * Math.sqrt(1 - ((i - 40) / 42) ** 2) || 0;
      if (i > 4) rect(x + i, y - r, 1, r * 2, i % 6 < 3 && i > 14 && i < 60 ? 5 : 5);
    }
    for (let i = 0; i < 16; i++) rect(x + i - 2, y - 20 + i, 9 - i * 0.2, 1, 2, 1);
    for (let i = 0; i < 24; i++) rect(x + 28 - i * 0.9, y + 2 + i * 0.7, 18 - i * 0.4, 1, 3.4);
    rect(x + 12, y + 1, 58, 2, 2, 1);
  });
  for (let i = 0; i < 9; i++) rect(x + 18 + i * 5, y - 4, 3, 3, 1);
  rect(x + 68, y - 4, 6, 3, 1);
}
function airport(s, T) {
  clip = [0, 0, W, 188];
  const n = s.n;
  city(0, 21, s, T);
  rect(0, 130, W, 24, (i, j) => mix(2.2, 1, n) - (j < 2 ? -1 : 0));
  for (let i = 0; i < 8; i++) rect(((i * 34 - T * 8) % 272) - 16, 142, 16, 2, mix(4.6, 3, n));
  const u = (T * 0.09 + 0.35) % 1; // takes off
  clip = [0, 55, W, 188]; // so it doesn't show above the beam
  plane(mix(-80, 250, u), mix(134, 62, ss(0.25, 1, u)));
  clip = [0, 0, W, 188];
  if (s.r > 0.25) rain(s, T);
  // big window
  for (const x of [0, 78, 157, 236]) cut(() => rect(x, 54, 4, 100, 4.6 - n * 1.2));
  cut(() => rect(0, 51, W, 4, 4.6 - n * 1.2));
  rect(0, 152, W, 36, (i, j) => mix(3.4, 2.2, n) - ((i + j) % 40 < 2 ? 0.6 : 0) - j * 0.02);
  cut(() => rect(0, 150, W, 4, 5 - n));
  // departures board
  cut(() => rect(8, 60, 64, 38, 0.3));
  // your destination, if the title says it; otherwise, any three flights
  const going = s.event.destination?.toUpperCase().slice(0, 14);
  const rows = going ? [going, clockText(s.event.hour), 'ON TIME'] : ['CUN 11:30', 'OAX 12:10', 'MID 14:00'];
  rows.forEach((t, i) => tiny(t, 13, 65 + i * 10, (going ? i === 0 : i === Math.floor(T / 2) % 3) ? 3 : 2.4, 3));
  cut(() => {
    for (let i = 0; i < 3; i++) {
      rect(168 + i * 20, 158, 18, 4, 2, 1);
      rect(168 + i * 20, 144, 18, 13, 2.4, 1);
    }
    rect(170, 162, 3, 16, 3);
    rect(223, 162, 3, 16, 3);
  });
  guy({ x: 198, y: 160, T, d: -1, pose: 'sit', hair: 3.4, tv: 2, tk: 4, leg: 1.3, seed: 0.6 });
  // you and your suitcase, which follows you: when you turn around, you walk past it
  const { x, d } = patrol(T, 40, 150, 14);
  const m = patrol(T - 1.7, 40, 150, 14).x;
  cut(() => {
    line(x - Math.sign(x - m) * 4, 167, m, 155, 1.4, 0, 2);
    rect(m - 8, 158, 17, 22, (a, b) => (b % 6 === 0 ? 1.4 : a < 4 ? 2.8 : 2), 1);
    rect(m - 6, 180, 3, 3, 0.4);
    rect(m + 4, 180, 3, 3, 0.4);
  });
  guy({ x, y: 183, T, d, pose: 'walk', seed: 0.2, scarf: s.cold });
  finish();
}

/* ---------- concert ---------- */
function concert(s, T) {
  clip = [0, 0, W, 188];
  rect(0, 0, W, 188, (i, j) => 0.7 + j * 0.004);
  // spotlights
  for (let q = 0; q < 6; q++) {
    const a = Math.sin(T * 0.9 + q * 1.3) * 0.55;
    const x0 = 24 + q * 38;
    for (let j = 46; j < 134; j++) {
      const w = 2 + (j - 46) * 0.13;
      for (let i = -w; i <= w; i++)
        if ((Math.round(x0 + i) + j) % 2)
          px(x0 + (j - 46) * a + i, j, 2.3 - (j - 46) * 0.008, 1 + (q % 4 === 1 ? 2 : q % 4 === 2 ? 3 : 0));
    }
    cut(() => rect(x0 - 4, 40, 9, 7, 2));
  }
  cut(() => rect(0, 38, W, 3, 2.4));
  // screen and stage
  cut(() => rect(76, 62, 88, 40, 1.2));
  for (let i = 0; i < 20; i++) {
    const h = 4 + Math.abs(Math.sin(T * 5 + i * 1.3) * Math.sin(T * 2.1 + i)) * 30;
    rect(79 + i * 4.1, 100 - h, 3, h, 2 + (h > 20 ? 1 : 0), [1, 3, 4][i % 3]);
  }
  for (const x of [18, 200])
    cut(() => {
      rect(x, 96, 24, 38, 0.5);
      for (const y of [105, 122]) disc(x + 12, y, 7, 1.7 + (Math.sin(T * 10) > 0 ? 0.8 : 0));
    });
  cut(() => rect(0, 134, W, 10, (i, j) => (j < 2 ? 4 : 1.8)));
  for (let i = 0; i < 16; i++) rect(i * 16 + 4, 139, 7, 2, Math.sin(T * 6 + i) > 0 ? 3 : 1.4, 3);
  const br = (r) => Math.round(Math.abs(Math.sin(T * 5 + r)) * 3);
  // drums, guitar and vocals
  guy({ x: 162, y: 124, T: T * 4, d: -1, hold: 'up', hair: 0.4, tv: 1.8, tk: 1, seed: 0.5 });
  cut(() => {
    disc(162, 126, 8, (a, b) => (a * a + b * b < 30 ? 4.6 : 2), 0);
    for (const x of [149, 175]) {
      rect(x, 120, 1, 14, 3);
      disc(x, 118, 5, 2, 1);
    }
    for (const x of [140, 184]) {
      rect(x, 109, 1, 25, 3);
      disc(x, 108, 5, 3, 3, 0.3); // cymbals
    }
  });
  guy({ x: 74, y: 133 - br(1), T, d: 1, hair: 2.6, tv: 1.2, tk: 0, leg: 1, reach: 1, seed: 0.8 });
  cut(() => {
    const g = br(1); // the guitar jumps with whoever plays it
    disc(76, 118 - g, 5, 2, 1);
    disc(80, 115 - g, 3.6, 2, 1);
    line(82, 114 - g, 97, 105 - g, 2.4, 3, 2);
  });
  guy({ x: 118, y: 133 - br(0), T, d: 1, hair: 1.4, bun: 1, tv: 3, tk: 3, leg: 1, seed: 0.1 });
  cut(() => {
    line(130, 133, 130, 108, 4);
    disc(129, 107, 2, 0.8);
  });
  add(118, 112, 40, 1.5);
  // the crowd, seen from behind, with arms up and a phone here and there
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 9; i++) {
      const x = i * 28 + (row ? 4 : -8);
      const y = 150 + row * 14 - br(i * 1.7 + row);
      const isYou = row && i === 4;
      const armsUp = Math.sin(T * 1.2 + i * 2.1 + row) > -0.2;
      cut(() => {
        rect(x - 7, y + 7, 15, 40, isYou ? 2 : row ? 0.9 : 1.3, isYou ? 3 : 0);
        disc(x, y, 6.5, isYou ? 2.2 : row ? 0.5 : 0.9);
        if (armsUp) {
          line(x - 8, y + 9, x - 11, y - 8, isYou ? 2 : row ? 0.9 : 1.3, isYou ? 3 : 0, 3);
          line(x + 6, y + 9, x + 9, y - 8, isYou ? 2 : row ? 0.9 : 1.3, isYou ? 3 : 0, 3);
        }
        if (armsUp && (i + row) % 4 === 1) rect(x + 7, y - 15, 6, 8, 5);
      });
      if (armsUp && (i + row) % 4 === 1) add(x + 10, y - 11, 10, 1);
    }
  finish();
}

/* ---------- movies ---------- */
function cinema(s, T) {
  clip = [0, 0, W, 188];
  rect(0, 0, W, 188, (i, j) => 0.9 - Math.abs(i - 120) * 0.002);
  for (const x of [0, 212]) rect(x, 40, 28, 148, (i) => (i % 7 < 3 ? 1.5 : 0.9), 1); // curtains
  const glow = 0.25 * Math.sin(T * 3) + 0.2 * Math.sin(T * 7.3);
  add(120, 92, 110, 1.5 + glow);
  cut(() => rect(38, 50, 164, 74, 4.6));
  // the movie: a rocket on its way to the moon
  clip = [41, 53, 199, 121];
  rect(41, 53, 158, 68, (i, j) => 1.1 + j * 0.012);
  for (let i = 0; i < 30; i++)
    px(41 + ((hash(i, 1) * 158 - T * (6 + 12 * hash(i, 3)) + 1580000) % 158), 53 + hash(i, 2) * 68, hash(i, 3) > 0.5 ? 5 : 3.4);
  disc(172, 74, 14, 5);
  for (const [a, b, r] of [
    [-5, -3, 3],
    [4, 4, 4],
    [5, -6, 2],
  ])
    disc(172 + a, 74 + b, r, 3.8);
  const cy = 92 + Math.sin(T * 1.6) * 7;
  for (let i = 0; i < 12; i++)
    disc(84 - i * 2.6 - ((T * 20) % 3), cy + Math.sin(T * 20 + i) * 1.6, 5 - i * 0.36, i < 4 ? 3 : 2, i < 6 ? 3 : 1);
  cut(() => {
    for (let i = 0; i < 38; i++) {
      const r = i < 24 ? 8 : 8 * Math.sqrt(Math.max(0, 1 - ((i - 24) / 14) ** 2));
      rect(86 + i, cy - r, 1, r * 2, i > 28 ? 2 : 5, i > 28 ? 1 : 0);
    }
    for (const q of [-1, 1]) for (let i = 0; i < 10; i++) rect(82 + i, cy + q * (14 - i * 0.6) - (q > 0 ? 6 : 0), 3, 6, 2, 1);
    disc(106, cy, 4, 1.6);
  });
  clip = [0, 0, W, 188];
  // seats and audience
  const popcorn = () =>
    cut(() => {
      for (let a = 0; a < 16; a++) rect(104 + a, 157, 1, 9, a % 5 < 2 ? 2 : 3, a % 5 < 2 ? 1 : 2);
      for (let i = 0; i < 9; i++) disc(105 + i * 1.8, 155 - (i % 3), 2.2, 3, 3);
    });
  for (let row = 0; row < 2; row++) {
    const y = 146 + row * 18;
    if (row) {
      backOfHead(95, y - 6, 1.1, 2, 3); // you
      backOfHead(128, y - 6, 2.2, 2, 4); // whoever came with you
      popcorn();
    }
    for (let i = 0; i < 8; i++) {
      const x = i * 33 + (row ? -4 : 10);
      if (!row && i % 3 === 1) backOfHead(x, y - 6, 0.7, 0.8, 0);
      cut(() => {
        rect(x - 13, y + 4, 27, 40, (a) => (a < 4 ? 2.2 : 1.6), 1);
        rect(x - 10, y + 1, 21, 4, 2.4, 1);
      });
    }
  }
  for (let i = 0; i < 2; i++) {
    const u = (T * 0.8 + i * 0.5) % 1;
    px(112 + i * 5 + u * 4, 152 - Math.sin(u * 3.1) * 10, 3, 3);
  }
  finish();
}

/* ---------- pet: a walk in the park ---------- */
function park(s, T) {
  clip = [0, 0, W, 188];
  city(0, -14, s, T);
  const n = s.n;
  rect(0, 134, W, 54, (i, j) => 2.1 - n * 0.6 - s.r * 0.3 + (hash(i >> 1, j >> 1) > 0.86 ? 0.6 : 0), 4);
  for (let x = 0; x < W; x++)
    rect(
      x,
      167 + Math.round(2 * Math.sin(x * 0.03)),
      1,
      17,
      (a, b) => (b < 1 ? 1.6 : hash(x >> 1, b >> 1) > 0.85 ? 2.5 : 3) - n - s.r * 0.4,
      3,
    );
  for (const [x, y, r] of [
    [24, 98, 20],
    [214, 92, 24],
  ]) {
    cut(() => rect(x - 3, y + 8, 7, 48, (a) => (a < 2 ? 2.2 : 1.4), 3));
    cut(() => {
      for (const [a, b, q] of [
        [0, 0, 1],
        [-0.7, 0.4, 0.7],
        [0.7, 0.4, 0.7],
        [0, -0.5, 0.7],
      ])
        disc(x + a * r, y + b * r, r * q, (i, j) => (i + j < -r * 0.5 ? 2.6 : i + j > r * 0.5 ? 1 : 1.7) - n * 0.4, 4);
    });
  }
  for (let i = 0; i < 12; i++) {
    const x = hash(i, 6) * W;
    const y = 140 + hash(i, 7) * 18;
    rect(x, y, 2, 2, 3, i % 2 ? 1 : 3);
  }
  // another dog chasing a ball: the ball is half a second ahead and turns around first
  const other = patrol(T, 50, 200, 34);
  const ball = patrol(T + 0.6, 50, 200, 34);
  dog(other.x, 156, T * 1.4, other.d);
  cut(() => disc(ball.x, 154 - Math.abs(Math.sin(T * 5)) * 8, 3, 2.4, 1));
  // you and your dog, who pulls ahead
  const you = patrol(T, 56, 176, 13);
  const pup = patrol(T + 2.5, 56, 176, 13);
  dog(pup.x, 184, T, pup.d);
  line(you.x + you.d * 5, 168, pup.x + pup.d * 3, 174, 2, 1);
  guy({ x: you.x, y: 184, T, d: you.d, pose: 'walk', seed: 0.2, scarf: s.cold, hold: s.r > 0.25 ? 'umb' : '' });
  if (s.r > 0.25) rain(s, T);
  finish();
}

/* ---------- grooming ---------- */
function barbershop(s, T) {
  s.lamp = 1;
  room(s, T, 1.7, LEFT_WINDOW);
  for (let j = 0; j < 34; j++) for (let i = 0; i < W; i++) if (((i >> 3) + (j >> 2)) % 2) px(i, 154 + j, 3.4 - s.n);
  cut(() => rect(92, 50, 76, 62, 2.4, 3));
  rect(95, 53, 70, 56, 4.2);
  for (let j = 0; j < 56; j++) for (let a = 0; a < 9; a++) if (j * 0.7 + a < 40) px(108 + j * 0.7 + a, 53 + 55 - j, 5);
  for (let i = 0; i < 6; i++) cut(() => disc(97 + i * 13, 48, 3, 5));
  add(130, 54, 60, 0.7);
  // shelf with bottles
  cut(() => rect(180, 100, 48, 3, 2.4, 3));
  [
    [183, 12, 1],
    [191, 9, 4],
    [199, 14, 3],
    [208, 10, 1],
    [217, 12, 4],
  ].forEach(([x, h, k]) =>
    cut(() => {
      rect(x, 100 - h, 6, h, 2.2, k);
      rect(x + 1, 97 - h, 4, 3, 4.6);
    }),
  );
  // barber pole, standing on the floor
  cut(() => {
    rect(214, 132, 12, 44, 2, 1);
    rect(212, 128, 16, 5, 4.4);
    rect(212, 175, 16, 5, 4.4);
    rect(210, 180, 20, 3, 3.4);
  });
  for (let b = 0; b < 44; b++)
    for (let a = 0; a < 12; a++) {
      const q = (a + b - Math.floor(T * 12) + 6000) % 15;
      px(214 + a, 132 + b, q >= 10 ? 5 : q < 5 ? 2 : 3, q >= 10 ? 0 : 1);
    }
  // the barber stands behind the chair; you look ahead with your cape on
  guy({ x: 100, y: 180, T, d: 1, tall: 1, hair: 0.5, tv: 2, tk: 1, leg: 1, reach: 1, seed: 0.6 });
  cut(() => {
    rect(114, 146, 7, 20, 1.6, 1);
    rect(114, 162, 28, 7, 2, 1);
    rect(126, 169, 6, 10, 3);
    rect(117, 178, 24, 4, 2.4);
  });
  guy({ x: 129, y: 162, T: 0.6, d: 1, pose: 'sit', seed: 0.2 });
  cut(() => {
    for (let j = 0; j < 18; j++) rect(129 - 6 - j * 0.3, 151 + j, 13 + j * 0.75, 1, j % 6 === 5 ? 3.8 : 5);
  });
  const open = Math.sin(T * 9) > 0 ? 2 : 0;
  cut(() => {
    line(113, 147, 121, 141 - open, 4.6, 0, 2);
    line(113, 145, 121, 142 + open, 4.6, 0, 2);
  });
  for (let i = 0; i < 7; i++) {
    const u = (T * 0.7 + hash(i, 2)) % 1;
    rect(113 + hash(i, 1) * 9 + Math.sin(u * 8) * 2, 144 + u * 38, 2, 1, 0.8);
  }
  finish();
}

/* ---------- bills ---------- */
function bills(s, T) {
  s.lamp = 1;
  room(s, T, 1.6);
  cut(() => {
    rect(190, 54, 36, 40, 5);
    rect(190, 54, 36, 8, 2, 1);
  });
  for (let i = 0; i < 15; i++) rect(194 + (i % 5) * 6, 66 + ((i / 5) | 0) * 8, 3, 3, i === 13 ? 2 : 2.6, i === 13 ? 1 : 0);
  frame(18, 58, 34, 26, 3, 4);
  tiny('CASA', 27, 68, 0.6, 4);
  chair(96, 166, 1);
  guy({ x: 96, y: 166, T, d: 1, pose: 'sit', reach: 1, seed: 0.2 });
  table(104, 154, 96, 0, 3, 30);
  // bills to pay
  [
    ['LUZ', 110, 3],
    ['GAS', 132, 1],
  ].forEach(([t, x, k], i) =>
    cut(() => {
      rect(x, 126 + i * 2, 19, 28, 5);
      rect(x, 126 + i * 2, 19, 7, 2.2, k);
      tiny(t, x + 4, 136 + i * 2, 0.6);
      rect(x + 3, 144 + i * 2, 12, 1, 2.6);
      rect(x + 3, 147 + i * 2, 9, 1, 2.6);
    }),
  );
  // calculator and piggy bank
  cut(() => {
    rect(155, 140, 13, 14, 1);
    rect(157, 142, 9, 3, 2.6, 4);
    for (let i = 0; i < 6; i++) rect(157 + (i % 3) * 3, 147 + ((i / 3) | 0) * 3, 2, 2, 4);
  });
  cut(() => {
    disc(184, 145, 10, (a, b) => (a + b < -6 ? 3 : 2.3), 1, 0.8);
    rect(177, 151, 4, 4, 2, 1);
    rect(187, 151, 4, 4, 2, 1);
    rect(172, 143, 4, 5, 3, 1);
    rect(178, 135, 4, 3, 2, 1);
    rect(183, 137, 5, 1, 0.5);
  });
  px(177, 143, 0);
  // the money flying away
  for (let i = 0; i < 4; i++) {
    const u = (T * 0.16 + i / 4) % 1;
    const x = 130 + u * 70 + Math.sin(u * 9 + i) * 8;
    const y = 124 - u * 78;
    const wing = Math.sin(T * 12 + i) > 0 ? 3 : -1;
    if (u < 0.92)
      cut(() => {
        rect(x, y, 17, 9, 2, 4);
        rect(x + 6, y + 2, 5, 5, 3, 4);
        line(x - 1, y + 4, x - 7, y + 3 - wing, 5, 0, 2);
        line(x + 17, y + 4, x + 22, y + 3 - wing, 5, 0, 2);
      });
  }
  finish();
}

/* ---------- home: cleaning ---------- */
function cleaning(s, T) {
  s.lamp = 1;
  room(s, T, 1.7);
  cat(158, 125, T);
  // washing machine
  const shake = Math.round(Math.sin(T * 30) * 0.6);
  cut(() => {
    rect(16 + shake, 128, 40, 50, 5);
    rect(16 + shake, 128, 40, 9, 3.6);
    rect(20 + shake, 131, 10, 3, 2, 1);
    disc(49 + shake, 132, 2, 1.4);
    disc(36 + shake, 157, 14, 3);
    disc(36 + shake, 157, 11, 1.4);
  });
  for (let i = 0; i < 5; i++) {
    const a = T * 5 + i * 1.26;
    disc(36 + Math.cos(a) * 6, 157 + Math.sin(a) * 6, 3, 2.4, [1, 3, 4, 0, 1][i]);
  }
  // sofa
  cut(() => {
    rect(178, 136, 48, 24, 2, 1);
    rect(178, 156, 48, 16, (a, b) => (a === 24 ? 1 : b < 3 ? 2.8 : 2.3), 1);
    for (const x of [171, 224]) rect(x, 146, 9, 27, (a, b) => (b < 3 ? 2.9 : 2.2), 1);
    for (const x of [173, 227]) rect(x, 173, 4, 4, 1.4, 3);
    rect(182, 144, 14, 13, 3, 3);
  });
  frame(188, 58, 34, 26, 3.6, 0);
  disc(205, 71, 6, 2.6, 3);
  // bucket
  cut(() => {
    for (let j = 0; j < 14; j++) rect(74 + j * 0.25, 166 + j, 18 - j * 0.5, 1, 2.2, 3);
    disc(83, 165, 7, 5, 0, 0.4);
  });
  // you with the mop
  const m = Math.sin(T * 3) * 10;
  guy({ x: 124, y: 181, T, d: 1, reach: 1, seed: 0.2 });
  cut(() => {
    line(134, 146, 146 + m, 178, 2.6, 3, 2);
    for (let i = -7; i < 8; i++) rect(146 + m + i, 177, 1, 5 + (Math.abs(i) % 3), i % 2 ? 5 : 4);
  });
  for (let i = 0; i < 9; i++) {
    const u = (T * 0.25 + hash(i, 1)) % 1;
    const x = 60 + hash(i, 2) * 110 + Math.sin(u * 9 + i) * 5;
    const y = 176 - u * 100;
    const r = 2 + hash(i, 5) * 3;
    for (let a = 0; a < 18; a++) px(x + Math.cos(a * 0.35) * r, y + Math.sin(a * 0.35) * r, 5);
    px(x - 1, y - 1, 5);
  }
  finish();
}

/* ---------- car ---------- */
function garage(s, T) {
  s.lamp = 1;
  room(s, T, 1.4, [52, 46, 136, 84]);
  // tools and tires
  cut(() => rect(8, 58, 34, 46, 2, 3));
  [
    [12, 62, 3, 16],
    [19, 62, 3, 12],
    [26, 62, 3, 20],
    [34, 62, 3, 14],
  ].forEach(([x, y, w, h]) =>
    cut(() => {
      rect(x, y, w, h, 4.6);
      rect(x - 1, y, w + 2, 4, 3.4);
    }),
  );
  for (let i = 0; i < 4; i++)
    cut(() => {
      disc(212, 176 - i * 10, 15, 0.6, 0, 0.42);
      disc(212, 173 - i * 10, 8, 2.4, 0, 0.36);
    });
  // lift with the Beetle on top
  cut(() => {
    rect(66, 92, 6, 90, 2, 1);
    rect(170, 92, 6, 90, 2, 1);
    rect(66, 132, 110, 4, 2.6);
  });
  const cx2 = 121;
  cut(() => {
    disc(cx2, 116, 36, (a, b) => (b < 2 ? (a + b < -26 ? 3 : 2.3) : -9), 3, 0.86);
    rect(cx2 - 50, 113, 100, 14, (a, b) => (b < 3 ? 2.9 : 2), 3);
    disc(cx2 - 34, 124, 16, (a, b) => (b < 0 ? 2.4 : -9), 3);
    disc(cx2 + 34, 124, 16, (a, b) => (b < 0 ? 2.4 : -9), 3);
  });
  cut(() => {
    for (let b = 0; b < 17; b++)
      for (let a = -25 - 0 + (16 - b) * 0.5; a < 25 - (16 - b) * 0.5; a++)
        if (Math.abs(a) > 1.5) px(cx2 + a, 92 + b, a - b > 2 && a - b < 8 ? 5 : 1.6);
  });
  for (const x of [cx2 - 34, cx2 + 34])
    cut(() => {
      disc(x, 127, 10, 0.4);
      disc(x, 127, 4.5, 4.4);
      px(x + Math.cos(T * 2) * 3, 127 + Math.sin(T * 2) * 3, 1);
    });
  cut(() => disc(cx2 + 50, 118, 4, 5));
  // whoever fixes it and you, worried about the bill
  guy({ x: 104, y: 182, T, d: 1, hair: 0.5, tv: 2, tk: 1, leg: 1.6, hold: 'up', seed: 0.6 });
  for (let i = 0; i < 7; i++) {
    const u = (T * 2.4 + hash(i, 1)) % 1;
    if (Math.sin(T * 1.4) > -0.2) px(116 + (hash(i, 2) - 0.5) * 34 * u, 140 + u * u * 34, 3, 3);
  }
  guy({ x: 152, y: 183, T, d: -1, seed: 0.2 });
  finish();
}

/* ---------- paperwork ---------- */
function counter(s, T) {
  s.lamp = 1;
  room(s, T, 1.8, LEFT_WINDOW);
  // turn display: it moves very, very slowly
  cut(() => rect(86, 50, 68, 34, 0.4));
  tiny('TURNO', 111, 54, 4.6);
  const f = Math.floor(T / 7);
  tiny('A' + String(12 + (f % 30)).replace(/[5-69]/g, '7'), 106, 64, T % 7 < 1.2 && Math.sin(T * 14) > 0 ? 3 : 2.4, 1, 3);
  clock(216, 68, s.h + T * 0.5); // the clock flies in here
  // counter with a glass window
  cut(() => {
    rect(160, 92, 72, 52, 3.8);
    rect(164, 96, 64, 46, 2.4);
  });
  clip = [164, 96, 228, 142];
  guy({ x: 196, y: 162, T: T * 0.5, d: -1, tall: 1, hair: 3.4, bun: 1, old: 1, tv: 2, tk: 4, seed: 0.6 });
  clip = [0, 0, W, 188];
  for (let j = 0; j < 46; j++) for (let a = 0; a < 5; a++) if ((j + a) % 2) px(172 + (45 - j) * 0.6 + a, 96 + j, 5);
  cut(() => {
    rect(152, 142, 88, 6, 4.6);
    rect(156, 148, 84, 34, (a) => (a % 16 === 0 ? 1.4 : 2.2), 3);
  });
  cut(() => {
    for (let i = 0; i < 5; i++) rect(210 + (i % 2), 138 - i * 2, 16, 2, i % 2 ? 4 : 5);
  });
  // the line
  const queue = [
    { x: 140, hair: 2.6, tv: 2, tk: 1 },
    { x: 108, seed: 0.2 }, // you
    { x: 76, hair: 1.5, bun: 1, tv: 4.4, tk: 0 },
    { x: 46, hair: 4, old: 1, tv: 2.2, tk: 4 },
    { x: 16, hair: 0.6, tv: 2, tk: 1 },
  ];
  queue.forEach((g, i) => guy({ y: 178 + (i % 2), T: T * 0.7 + i, d: 1, seed: i * 0.19, leg: 1.4, ...g }));
  cut(() => rect(112, 160, 11, 14, 5));
  rect(114, 163, 7, 1, 2);
  rect(114, 166, 7, 1, 2);
  rect(114, 169, 5, 1, 2);
  for (const x of [30, 92, 154]) cut(() => rect(x, 162, 3, 22, 4));
  for (let x = 32; x < 154; x++) {
    const y = 165 + 5 * Math.sin((((x - 32) % 62) / 62) * Math.PI);
    rect(x, y, 1, 2, 2, 1);
  }
  const u = (T * 0.3) % 1;
  tiny('Z', 122 + u * 10, 136 - u * 22, 5 - u, 0, u > 0.4 ? 2 : 1);
  finish();
}

/* ---------- ceremony: the event hall, with families at their tables ---------- */
function eventHall(s, T) {
  s.lamp = 1;
  clip = [0, 0, W, 188];
  const n = s.n;
  rect(0, 0, W, 150, (i, j) => 1.7 + j * 0.006 - n * 0.3 - (i % 30 === 0 ? 0.35 : 0));
  rect(0, 146, W, 4, 4 - n);
  rect(0, 150, W, 38, (i, j) => 2.7 - n * 0.6 - ((i + j * 2) % 28 < 1 || (i - j * 2 + 400) % 28 < 1 ? 0.5 : 0));
  // drapes hanging from the ceiling
  for (let x = 0; x < W; x++) {
    const y = 40 + 9 * Math.abs(Math.sin((x / W) * Math.PI * 4));
    rect(x, 36, 1, y - 36, 4.6 - (x % 9 < 2 ? 0.7 : 0) - n * 0.6);
    px(x, y, 1);
  }
  // stage
  cut(() => rect(74, 58, 92, 74, (a) => 1.7 + 0.5 * Math.sin(a * 0.9), 1));
  cut(() => rect(73, 56, 94, 15, 5));
  tiny('FELICIDADES', 77, 59, 2, 1, 2);
  cut(() => rect(68, 132, 104, 10, (a, b) => (b < 3 ? 3 : 2), 3));
  for (let i = 0; i < 9; i++) rect(73 + i * 11, 137, 5, 2, Math.sin(T * 2 + i) > 0 ? 3 : 2.2, 3);
  // balloons
  for (const [gx, side] of [
    [30, 1],
    [210, -1],
  ])
    for (let i = 0; i < 4; i++) {
      const x = gx + side * [-10, 2, 13, 4][i] + Math.round(Math.sin(T * 0.9 + i * 1.7) * 2);
      const y = [84, 72, 86, 95][i] + Math.round(Math.sin(T * 1.3 + i * 2) * 1.5);
      line(x, y + 9, gx + side * 3, 132, 4);
      cut(() => {
        disc(x, y, 7, (a, b) => (a + b < -5 ? 3 : 2.2), [1, 3, 4, 1][i], 1.15);
        rect(x, y + 8, 1, 2, 2, [1, 3, 4, 1][i]);
      });
    }
  // whoever is saying a few words
  const applause = T % 9 > 6;
  guy({
    x: 113,
    y: 132,
    T,
    d: 1,
    tall: 1,
    hair: 0.7,
    tv: 1.1,
    tk: 0,
    leg: 0.9,
    reach: !applause,
    hold: applause ? 'up' : '',
    seed: 0.5,
  });
  cut(() => {
    rect(124, 112, 14, 20, (a) => (a < 3 ? 2.8 : 2.1), 3);
    rect(122, 109, 18, 4, 2.8, 3);
  });
  cut(() => line(127, 109, 124, 102, 3.6, 0, 2));
  // the tables: two in the back and one on each side
  const guest = (i, o) => {
    const cheer = applause && (i * 3 + Math.floor(T)) % 4 < 3;
    guy({ ...o, T: T + i * 1.1, pose: 'sit', leg: 1.3, hold: cheer ? 'up' : i % 3 === 1 ? 'cup' : '', seed: i * 0.17 });
  };
  const families = [
    [
      { hair: 4, old: 1, bun: 1, tv: 2, tk: 1 }, // grandma
      { hair: 1.5, tv: 2.1, tk: 4, kid: 1 },
      { hair: 1.7, bun: 1, tv: 4.4, tk: 0 },
      {}, // you
    ],
    [
      { hair: 0.6, tv: 2.1, tk: 4 },
      { hair: 2.5, bun: 1, tv: 2.2, tk: 1 },
      { hair: 1.2, tv: 3, tk: 3, kid: 1 },
      { hair: 4, old: 1, tv: 1.6, tk: 0 }, // grandpa
    ],
  ];
  families.forEach((f, m) => {
    const cx = m ? 180 : 60;
    guest(m * 4 + 1, { ...f[1], x: cx - 12, y: f[1].kid ? 160 : 157, d: 1 });
    guest(m * 4 + 2, { ...f[2], x: cx + 12, y: f[2].kid ? 160 : 157, d: -1 });
    chair(cx - 34, 165, 1);
    chair(cx + 34, 165, -1);
    guest(m * 4, { ...f[0], x: cx - 34, y: 165, d: 1 });
    guest(m * 4 + 3, { ...f[3], x: cx + 34, y: 165, d: -1 });
    cut(() => {
      for (let j = 0; j < 22; j++) rect(cx - 21 - j * 0.12, 159 + j, 43 + j * 0.24, 1, (a) => (a % 9 < 2 ? 3.8 : 4.7));
      disc(cx, 159, 22, 5, 0, 0.24);
    });
    for (const q of [-14, 13]) disc(cx + q, 159, 4, 3.6, 0, 0.4);
    cut(() => {
      rect(cx - 2, 150, 5, 8, 3.4);
      for (let i = 0; i < 6; i++)
        disc(cx + Math.sin(i * 2.4) * 4, 147 + Math.cos(i * 2.4) * 3, 2, i % 3 ? 2.6 : 2, i % 3 ? 1 : 4);
    });
  });
  if (applause)
    for (let i = 0; i < 34; i++) {
      const u = (T * (0.3 + hash(i, 4) * 0.2) + hash(i, 1)) % 1;
      rect(hash(i, 2) * W + Math.sin(T * 3 + i) * 4, 48 + u * 130, 2, 2, 3, 1 + (i % 4));
    }
  add(120, 100, 90, 0.5);
  finish();
}

/* ---------- mass (quiet) and wedding ---------- */
function church(s, T) {
  const wedding = s.event.drawing === 'wedding';
  s.lamp = 1;
  clip = [0, 0, W, 188];
  const n = s.n;
  const daylight = 1 - n * 0.6 - s.r * 0.3;
  rect(0, 0, W, 188, (i, j) => 1.6 + j * 0.008 - n * 0.4 - (j % 14 === 0 || (i + ((j / 14) | 0) * 11) % 22 === 0 ? 0.25 : 0));
  // rose window and stained glass
  cut(() => disc(120, 82, 31, 4.4));
  disc(
    120,
    82,
    28,
    (a, b) => {
      const g = Math.floor(((Math.atan2(b, a) + 3.1416) / 6.2832) * 12);
      const r = Math.hypot(a, b);
      return Math.abs(((Math.atan2(b, a) + 3.1416) / 6.2832) * 12 - g) * r < 1.4 || Math.abs(r - 14) < 1
        ? 0.3
        : 1.4 + daylight * (r < 14 ? 1.6 : 1.1);
    },
    3,
  );
  for (let b = -28; b <= 28; b++)
    for (let a = -28; a <= 28; a++) {
      const r = Math.hypot(a, b);
      const g = Math.floor(((Math.atan2(b, a) + 3.1416) / 6.2832) * 12);
      if (r < 28 && r > 15 && V[(82 + b) * W + 120 + a] > 0.6) K[(82 + b) * W + 120 + a] = [1, 0, 4][g % 3];
      if (r < 28 && r > 15 && g % 3 === 1 && V[(82 + b) * W + 120 + a] > 0.6) V[(82 + b) * W + 120 + a] = 3 + daylight;
    }
  for (const x of [38, 202]) {
    cut(() => {
      disc(x, 72, 13, 4.4);
      rect(x - 13, 72, 27, 48, 4.4);
    });
    for (let j = -10; j < 45; j++)
      for (let i = -10; i < 11; i++)
        if (j > 0 || i * i + j * j < 100)
          px(
            x + i,
            72 + j,
            i % 7 === 0 || (j + 20) % 11 === 0 ? 0.4 : 1.3 + daylight * 1.4,
            [1, 3, 4][(Math.floor((i + 10) / 7) + Math.floor((j + 20) / 11)) % 3],
          );
  }
  // light rays
  if (daylight > 0.6)
    for (let j = 100; j < 180; j++)
      for (let i = 0; i < 40; i++)
        if ((i + j) % 2) V[j * W + Math.round(100 + i + (j - 100) * 0.35 * (s.h < 12 ? 1 : -1))] += 0.5;
  // columns, altar and carpet
  for (const x of [66, 164])
    cut(() => {
      rect(x, 44, 10, 104, (a) => 4.4 - a * 0.25);
      rect(x - 3, 40, 16, 5, 4.6);
      rect(x - 3, 146, 16, 5, 3.8);
    });
  rect(0, 150, W, 38, (i, j) => 2.6 - n * 0.5 - ((i + j * 2) % 24 < 1 || j % 10 === 9 ? 0.5 : 0));
  if (wedding) for (let j = 0; j < 38; j++) rect(106 - j * 0.6, 150 + j, 28 + j * 1.2, 1, j % 38 < 1 ? 1.2 : 2, 1);
  cut(() => {
    rect(94, 128, 52, 4, 5);
    rect(97, 132, 46, 18, (a) => (a % 9 < 1 ? 3.8 : 4.8));
  });
  for (const x of [98, 138]) {
    cut(() => rect(x, 116, 3, 12, 5));
    cut(() => rect(x, 111 - (Math.sin(T * 8 + x) > 0 ? 1 : 0), 3, 4, 3, 3));
    add(x + 1, 113, 24, 1.1);
  }
  // flowers on both sides
  if (wedding)
    for (const x of [84, 156])
      cut(() => {
        rect(x - 4, 136, 9, 14, 3);
        for (let i = 0; i < 11; i++)
          disc(x + Math.sin(i * 2.4) * 8, 131 + Math.cos(i * 2.4) * 6, 2.6, i % 3 ? 3 : 2, i % 3 === 0 ? 4 : 1);
      });
  if (!wedding)
    cut(() => {
      rect(152, 140, 8, 18, 3, 3); // the lectern with the open book
      for (let i = -8; i < 9; i++) rect(156 + i, 136 + Math.abs(i) * 0.2, 1, 4, i ? 5 : 2.4);
    });
  if (wedding) {
    cut(() => {
      for (let j = 0; j < 30; j++) rect(137 + j * 0.3, 132 + j, 5 + j * 0.25, 1, j % 7 === 6 ? 4.2 : 5); // veil
    });
    guy({ x: 108, y: 166, T, d: 1, hair: 0.7, tv: 0.9, tk: 0, leg: 0.8, seed: 0.3 });
    guy({ x: 133, y: 166, T: T + 1, d: -1, hair: 1.5, tv: 5, tk: 0, leg: 5, bun: 1, seed: 0.7, hold: 'flowers' });
    cut(() => {
      for (let j = 0; j < 12; j++) rect(133 - 5 - j * 0.6, 155 + j, 11 + j * 1.2, 1, j % 5 === 4 ? 4 : 5); // dress
    });
    for (let i = 0; i < 26; i++) {
      const u = (T * (0.15 + hash(i, 4) * 0.1) + hash(i, 1)) % 1;
      rect(hash(i, 2) * W + Math.sin(T * 2 + i) * 5, 46 + u * 138, 2, 1, 3, 1);
    }
    for (let i = 0; i < 3; i++) {
      const u = (T * 0.3 + i / 3) % 1;
      if (u < 0.88)
        cut(() => spr(['rr.rr', 'rrrrr', '.rrr.', '..r..'], 118 + Math.sin(u * 6 + i * 2) * 7, 130 - u * 30, { r: [2.4, 1] }));
    }
  }
  // pews with people seen from behind
  for (let f = 0; f < 2; f++) {
    const y = 158 + f * 15;
    for (const [x, hair, clothes, k] of [
      [16, 0.7, 1.4, 0],
      [44 - f * 8, 3.6, 2, 4],
      [198 + f * 6, 1.5, 2, 1],
      [226, 0.9, 1.6, 0],
    ]) {
      const isYou = f === 1 && x === 36;
      backOfHead(x, y - 8, isYou ? 1.1 : hair, isYou ? 2 : clothes, isYou ? 3 : k);
    }
    for (const x of [0, 176 + f * 8])
      cut(() => rect(x, y + 6, 64 - f * 8, 30, (a, b) => (b < 3 ? 2.6 : a % 12 < 1 ? 1 : 1.7), 3));
  }
  finish();
}

/* ---------- shopping ---------- */
function mall(s, T) {
  s.lamp = 1;
  clip = [0, 0, W, 188];
  const n = s.n;
  rect(0, 0, W, 152, (i, j) => 2 + j * 0.006 - n * 0.4);
  clip = [0, 0, W, 54]; // the skylight
  city(0, 30, s, T);
  clip = [0, 0, W, 188];
  for (let x = 0; x < W; x += 40) rect(x, 0, 2, 54, 4);
  cut(() => rect(0, 52, W, 4, 4.6));
  rect(
    0,
    150,
    W,
    38,
    (i, j) => 3.6 - n * 0.8 - (Math.floor((i - 120) * (26 / (j + 9)) + 400) % 24 < 1 || j % 12 === 11 ? 0.6 : 0),
  );
  // three shops
  const shop = (x, w, k, label) => {
    cut(() => rect(x, 60, w, 90, 4.4));
    rect(x + 4, 86, w - 8, 60, 3.4);
    add(x + w / 2, 110, 36, 1);
    cut(() => {
      for (let a = 0; a < w + 4; a++)
        rect(x - 2 + a, 74, 1, 11 + (a % 8 === 0 || a % 8 === 7 ? -1 : 1), ((a / 8) | 0) % 2 ? 2 : 5, ((a / 8) | 0) % 2 ? k : 0);
    });
    tiny(label, x + w / 2 - label.length * 2, 65, 0.8);
  };
  shop(8, 66, 1, 'ROPA');
  shop(86, 68, 3, 'ZAPATOS');
  shop(166, 66, 4, 'REGALOS');
  // mannequins, shoes and gifts
  for (const [x, k] of [
    [26, 1],
    [50, 4],
  ])
    cut(() => {
      disc(x, 100, 4, 5);
      rect(x - 6, 106, 13, 17, 2, k);
      rect(x - 5, 123, 4, 18, 1.4);
      rect(x + 2, 123, 4, 18, 1.4);
      rect(x - 7, 141, 15, 3, 4);
    });
  for (let f = 0; f < 3; f++) {
    cut(() => rect(94, 107 + f * 17, 52, 2, 2.4, 3));
    for (let i = 0; i < 3; i++)
      cut(() => {
        rect(98 + i * 17, 103 + f * 17, 10, 4, 2, 1 + ((i + f) % 3 === 1 ? 2 : (i + f) % 3 === 2 ? 3 : 0));
        rect(98 + i * 17, 99 + f * 17, 4, 5, 2, 1 + ((i + f) % 3 === 1 ? 2 : (i + f) % 3 === 2 ? 3 : 0));
      });
  }
  [
    [174, 126, 20, 18, 1, 3],
    [198, 118, 24, 26, 3, 1],
    [182, 108, 16, 17, 4, 3],
  ].forEach(([x, y, w, h, k, m]) =>
    cut(() => {
      rect(x, y, w, h, (a) => (a < 4 ? 2.8 : 2), k);
      rect(x + w / 2 - 2, y, 4, h, 3, m);
      disc(x + w / 2 - 3, y - 2, 3, 3, m);
      disc(x + w / 2 + 3, y - 2, 3, 3, m);
    }),
  );
  const step = Math.round(Math.abs(Math.sin(T * 6)));
  const bag = (x, y, k) =>
    cut(() => {
      rect(x - 5, y - step, 11, 12, (a) => (a < 3 ? 2.9 : 2.1), k);
      line(x - 2, y - step, x - 1, y - 4 - step, 1);
      line(x + 2, y - step, x + 1, y - 4 - step, 1);
    });
  guy({ x: 270 - Math.round((T * 13 + 60) % 300), y: 168, T, d: -1, pose: 'walk', hair: 2.6, bun: 1, tv: 2, tk: 4, seed: 0.5 });
  const { x, d } = patrol(T, 50, 190, 13);
  bag(x - d * 11, 169, 1);
  guy({ x, y: 183, T, d, pose: 'walk', seed: 0.2, scarf: s.cold });
  bag(x + d * 16, 168, 3);
  bag(x + d * 10, 170, 4);
  finish();
}

/* ---------- reading: the armchair, and what you imagine ---------- */
const STORIES = [
  // a ship at sea
  (x, y, T) => {
    const up = Math.round(Math.sin(T * 2));
    rect(x - 9, y + 2 + up, 19, 4, 2, 3);
    rect(x - 7, y + 6 + up, 15, 2, 1.4, 3);
    rect(x, y - 11 + up, 1, 13, 1, 3);
    for (let i = 0; i < 9; i++) rect(x + 2, y - 10 + i + up, i, 1, 2, 1);
    for (let i = -24; i < 25; i++) rect(x + i, y + 7 + Math.sin(i * 0.5 + T * 3) * 1.2, 1, 3, 2.2);
  },
  // a castle
  (x, y, T) => {
    for (const [a, h] of [
      [-14, 14],
      [8, 14],
      [-6, 9],
    ]) {
      rect(x + a, y + 9 - h, a === -6 ? 14 : 7, h, 2.6, 3);
      for (let i = 0; i < (a === -6 ? 14 : 7); i += 3) rect(x + a + i, y + 7 - h, 2, 2, 2.6, 3);
    }
    rect(x - 2, y + 3, 5, 6, 0.8);
    for (const a of [-11, 11]) {
      rect(x + a, y - 14, 1, 8, 1);
      rect(x + a + 1, y - 14 + (Math.sin(T * 5 + a) > 0 ? 1 : 0), 5, 3, 2, 1);
    }
  },
  // a planet with its ring
  (x, y, T) => {
    disc(x, y, 9, (a, b) => (a + b < -4 ? 3 : b % 4 === 0 ? 1.6 : 2.2), 1);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * 6.283;
      if (Math.sin(a) > -0.2) rect(x + Math.cos(a) * 16, y + Math.sin(a) * 4, 2, 2, 1.7, 3);
    }
    for (let i = 0; i < 5; i++)
      if (Math.sin(T * 3 + i * 2) > -0.3) rect(x + [-21, 20, -17, 15, 23][i], y + [-6, -8, 8, 9, 3][i], 2, 2, 2.4, 3);
  },
];
function reading(s, T) {
  s.lamp = 1;
  room(s, T, 1.6, LEFT_WINDOW);
  // bookshelf
  cut(() => rect(182, 58, 50, 122, 1.4, 3));
  for (let f = 0; f < 5; f++) {
    rect(185, 62 + f * 23, 44, 20, 0.7, 3);
    for (let i = 0, x = 186; x < 224; i++) {
      const w = 3 + Math.floor(hash(i, f + 11) * 3);
      const h = 12 + Math.floor(hash(i, f + 31) * 6);
      if (hash(i, f + 51) > 0.12) {
        rect(x, 82 + f * 23 - h, w, h, (a) => (a ? 2 : 2.8), [1, 3, 4, 0][Math.floor(hash(i, f + 71) * 4)]);
        rect(x, 85 + f * 23 - h, w, 1, 4.6);
      }
      x += w + 1;
    }
    rect(182, 82 + f * 23, 50, 3, 2.4, 3);
  }
  // rug
  cut(() => disc(118, 179, 56, (a, b) => (Math.hypot(a, b * 7) % 16 < 5 ? 3 : 2), 1, 0.13));
  // floor lamp
  cut(() => {
    rect(82, 114, 2, 64, 1.4);
    rect(77, 177, 12, 3, 1.4);
    for (let j = 0; j < 14; j++) rect(77 - j * 0.35, 102 + j, 12 + j * 0.7, 1, 3, 3);
  });
  add(83, 122, 70, 0.6 + s.n * 1.1);
  // armchair and you
  cut(() => {
    rect(94, 130, 13, 44, (a) => (a < 3 ? 2.5 : 1.8), 4);
    rect(96, 160, 46, 14, (a, b) => (b < 3 ? 2.6 : 1.8), 4);
    rect(97, 174, 4, 5, 1.4, 3);
    rect(136, 174, 4, 5, 1.4, 3);
  });
  guy({ x: 116, y: 161, T, d: 1, pose: 'sit', hold: 'book', seed: 0.2, scarf: s.cold });
  cut(() => rect(104, 157, 22, 6, (a, b) => (b < 2 ? 2.8 : 2.1), 4)); // armrest
  // side table with something warm
  cut(() => {
    rect(152, 158, 24, 3, 3, 3);
    rect(155, 161, 3, 19, 2, 3);
    rect(170, 161, 3, 19, 1.6, 3);
  });
  cut(() => {
    rect(159, 150, 8, 8, 5);
    rect(167, 152, 2, 4, 4);
  });
  steam(163, 147, T, 5);
  // the thought bubble: a different story every 6 seconds
  const cx = 132;
  const cy = 84 + Math.round(Math.sin(T * 1.1) * 1.4);
  const t = T % 6;
  const size = Math.min(1, t * 2.5, (6 - t) * 2.5); // opens and closes between stories
  if (size > 0.15) {
    cut(() => {
      for (const [a, b, r] of [
        [0, 0, 19],
        [-18, 3, 14],
        [18, 3, 14],
        [-9, -8, 13],
        [10, -8, 13],
      ])
        disc(cx + a * size, cy + b * size, r * size, 5);
    });
    if (size === 1) STORIES[Math.floor(T / 6) % 3](cx, cy, T);
  }
  for (const [x, y, r, when] of [
    [123, 124, 2, 0.1],
    [126, 115, 3, 0.25],
  ])
    if (size > when) cut(() => disc(x, y, r, 5));
  cat(60, 176, T);
  finish();
}

/* ---------- rest: the hammock ---------- */
// The head lying down: the same as always, rotated to face the sky
const HEAD_LYING = HEAD[0].split('').map((_, j) => HEAD.map((row) => row[15 - j]).join(''));

function hammock(s, T) {
  clip = [0, 0, W, 188];
  const n = s.n;
  const raining = s.r > 0.25;
  city(0, raining ? 20 : -6, s, T); // with the awning out, the city moves down so it doesn't cut the Angel's head off
  if (raining) rain(s, T);
  rect(0, 146, W, 42, (i, j) => (j % 9 === 8 || (i + ((j / 9) | 0) * 37) % 74 === 0 ? 1.2 : 2.1) - n * 0.5, 3);
  for (let x = 2; x < W; x += 13) cut(() => rect(x, 122, 3, 24, 4.4 - n));
  cut(() => rect(0, 119, W, 4, 4.8 - n));
  if (raining) awning(T);
  for (const x of [30, 204]) cut(() => rect(x, 56, 7, 126, (a) => (a < 2 ? 2.6 : 1.7), 3));

  // The hammock sways sideways and everything inside hangs from the same curve: edge(t), with t from 0 to 1
  const sway = Math.sin(T * 1.2) * 4;
  const X0 = 60;
  const LENGTH = 120;
  const x = (t) => Math.round(X0 + t * LENGTH + sway * Math.sin(t * Math.PI));
  const edge = (t) => 124 + 22 * Math.sin(t * Math.PI);
  const bottom = (t) => 126 + 42 * Math.sin(t * Math.PI);
  const cloth = (from, until, tone) => {
    for (let i = 0; i <= LENGTH; i++) {
      const t = i / LENGTH;
      const y = Math.round(from(t));
      const stripe = (i >> 3) % 2;
      rect(x(t), y, 2, Math.max(1, Math.round(until(t)) - y), (stripe ? 2 : 2.8) + tone, stripe ? 1 : 3);
    }
  };
  for (let i = -44; i < 44; i++)
    for (let j = -3; j < 4; j++) if ((i / 44) ** 2 + (j / 3.4) ** 2 < 1) V[(179 + j) * W + Math.round(120 + sway + i)] -= 0.8; // shadow
  for (const [post, t] of [
    [37, 0],
    [203, 1],
  ])
    for (const q of [-6, -2, 2]) line(post, 94, x(t), edge(t) + q + 2, 4.6);
  cut(() => cloth((t) => edge(t) - 7 * Math.sin(t * Math.PI), edge, -0.7)); // back edge
  // you, sunk into the cloth: the head, the body that follows the curve and the feet
  const breath = Math.sin(T * 1.5) > 0 ? 1 : 0;
  cut(() => {
    for (let i = 30; i <= 96; i++) {
      const t = i / LENGTH;
      const belly = i > 38 && i < 58 ? 1 + breath : 0;
      const knee = Math.max(0, 5 - Math.abs(i - 76) * 0.5);
      const height = 9 + belly + knee;
      rect(x(t), edge(t) - height + 2, 2, height + 6, (a, b) => (b < 2 ? 2.7 : 2) - (i > 62 ? 0.5 : 0), i > 62 ? 0 : 3);
    }
    rect(x(0.8), edge(0.8) - 10, 5, 9, 4.6);
    rect(x(0.84), edge(0.84) - 9, 5, 8, 3.8);
  });
  const h = 0.9;
  cut(() =>
    spr(HEAD_LYING, x(0.17), Math.round(edge(0.2)) - 11, {
      h: [h],
      H: [h + 1.1],
      s: [2, 2],
      S: [1.2, 2],
      e: [1.1, 2],
      c: [2.2, 1],
      m: [1, 1],
    }),
  );
  cut(() => cloth(edge, bottom, 0)); // front edge, which covers you
  // the hanging arm
  const bx = x(0.43);
  const by = Math.round(edge(0.43));
  cut(() => {
    rect(bx, by - 3, 4, 12, 2.4, 3);
    rect(bx + Math.round(Math.sin(T * 1.2 - 0.6)), by + 9, 4, 4, 2.2, 2);
  });
  for (let i = 0; i < 3; i++) {
    const u = (T * 0.28 + i / 3) % 1;
    cut(() => tiny('Z', 92 + sway + u * 22 + Math.sin(u * 7) * 3, 122 - u * 34, 5, 0, u > 0.45 ? 2 : 1));
  }
  cat(222, 176, T);
  // lemonade
  cut(() => {
    rect(4, 160, 22, 3, 3, 3);
    rect(6, 163, 3, 19, 2, 3);
    rect(21, 163, 3, 19, 1.6, 3);
  });
  cut(() => {
    rect(10, 149, 7, 11, 3, 3);
    line(14, 149, 17, 143, 2, 1);
  });
  finish();
}
