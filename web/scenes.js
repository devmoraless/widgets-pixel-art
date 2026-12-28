/* ---------- rain, on top of any outdoor scene ---------- */
function rain(s, T) {
  const r = s.r;
  if (r > 0.25) {
    for (let i = 0; i < 95 * r; i++) {
      const u = (T * (1.5 + hash(i, 5) * 0.6) + hash(i, 4)) % 1,
        x = hash(i, Math.floor(T * 1.5 + hash(i, 4))) * 270,
        y = u * 200 - 12;
      line(x - u * 24, y, x - u * 24 - 2, y + 7, i % 3 ? 3.9 : 5);
    }
    for (let i = 0; i < 16; i++) {
      const u = (T * 1.3 + hash(i, 7)) % 1,
        x = hash(i, Math.floor(T * 1.3 + hash(i, 7)) + 20) * W,
        y = 158 + hash(i, 8) * 27,
        q = 1 + u * 6;
      for (let a = 0; a < 14; a++) px(x + Math.cos(a * 0.449) * q, y + Math.sin(a * 0.449) * q * 0.4, 4.4 - u * 1.6);
    }
    if (s.flash) {
      let x = 52,
        y = 0;
      while (y < 92) {
        const a = x + (hash(y, s.fs) - 0.5) * 17,
          b = y + 7 + hash(y, 3) * 6;
        line(x, y, a, b, 5, 0, 2);
        if (hash(y, s.fs + 1) > 0.7) line(a, b, a + 12, b + 12, 5);
        x = a;
        y = b;
      }
    }
  }
}
/* ---------- outdoors: the main street, or the boardwalk if you live by the sea ---------- */
function traffic(s, T) {
  const n = s.n;
  const bx = ((T * 26 + 150) % 420) - 90;
  cut(() => {
    rect(bx, 137, 70, 25, (i, j) => (j < 2 ? 2.8 : j > 22 ? 0.7 : 2), here().bus);
    rect(bx + 3, 140, 64, 7, (i) => (i % 9 == 8 ? 1.4 : n > 0.4 ? 4.7 : 3.6));
    rect(bx + 3, 150, 64, 7, (i) => (i % 9 == 8 ? 1.4 : n > 0.4 ? 4.7 : 3.6));
    rect(bx + 67, 150, 3, 7, 4.8);
    for (const q of [13, 53]) {
      disc(bx + q, 162, 4, 0.3);
      disc(bx + q, 162, 1, 3);
    }
  });
  if (n > 0.4) add(bx + 78, 158, 22, 2);
  const vx = 300 - ((T * 19 + 190) % 380);
  cut(() => {
    disc(vx + 13, 158, 11, (i, j) => (j < -1 ? (Math.abs(i) < 7 && j > -7 && i != 0 ? 4.6 : 2.4) : -9), 3, 0.8);
    rect(vx, 157, 27, 7, (i, j) => (j < 1 ? 2.9 : 2), 3);
    disc(vx + 6, 164, 3.2, 0.3);
    disc(vx + 20, 164, 3.2, 0.3);
    px(vx + 6, 164, 3);
    px(vx + 20, 164, 3);
    rect(vx - 1, 158, 2, 2, 5);
  });
  if (n > 0.4) add(vx - 8, 161, 18, 1.8);
}
// what the stand has on show: the meat for tacos or, outside Mexico, pretzels
function spit(T) {
  cut(() => {
    for (let j = 0; j < 16; j++) {
      const w = 6 - Math.abs(j - 5) * 0.5;
      rect(203 - w / 2, 138 + j, w, 1, (i) => 1.4 + ((i + j) % 3) * 0.5, 1);
    }
    rect(202, 135, 2, 3, 2, 3);
  });
}
function pretzels() {
  cut(() => {
    rect(202, 134, 2, 20, 1);
    rect(197, 135, 12, 1, 1);
    for (const y of [139, 146])
      for (let a = 0; a < 6.28; a += 0.2) {
        px(200 + 2.4 * Math.cos(a), y + 2.4 * Math.sin(a), 2 - Math.sin(a) * 0.5, RAMP.ginger);
        px(205 + 2.4 * Math.cos(a), y + 2.4 * Math.sin(a), 2 - Math.sin(a) * 0.5, RAMP.ginger);
      }
  });
}
function boardwalk(s, T) {
  const n = s.n,
    r = s.r;
  rect(0, 155, W, 13, (i, j) => (hash(i >> 1, j >> 1) > 0.86 ? 2.4 : 3) - n * 0.9 - r * 0.4, 3);
  rect(
    0,
    168,
    W,
    20,
    (i, j) => (j < 1 ? 3 : (i + (j > 9 ? 9 : 0)) % 18 === 0 || j === 9 ? 1 : 2.5) - n * 0.8 - r * 0.4,
    RAMP.wood,
  );
  // a crab, sideways
  const { x } = patrol(T, 120, 170, 5);
  const step = Math.sin(T * 9) > 0 ? 1 : 0;
  cut(() => {
    rect(x - 4, 161, 9, 4, (i, j) => (j < 1 ? 2.8 : 2) - n * 0.4, 1);
    for (const side of [-1, 1]) {
      rect(x + side * 6 - 1, 158 - (side > 0 ? step : 1 - step), 3, 3, 2.3 - n * 0.4, 1);
      px(x + side * 3, 165 + step, 1.3, 1);
      px(x + side * 5, 166 - step, 1.3, 1);
      px(x + side * 2, 160, 0);
    }
  });
}
function reforma(s, T) {
  clip = [0, 0, W, 188];
  city(0, 0, s, T);
  const n = s.n,
    r = s.r;
  if (here().beach) boardwalk(s, T);
  else {
    rect(0, 155, W, 14, (i, j) => mix(1.75, 0.75, n) + (j == 0 ? 0.7 : 0) - r * 0.2);
    for (let i = 0; i < 9; i++) rect(i * 30 + 4, 161, 14, 1, mix(4, 2.4, n));
    rect(0, 167, W, 2, mix(4.2, 2.4, n));
    rect(0, 169, W, 20, (i, j) => mix(3.05, 1.35, n) - ((i + j * 2) % 26 == 0 || j % 9 == 8 ? 0.6 : 0) - j * 0.02 - r * 0.5);
  }
  if (r > 0.2 || s.wet)
    for (let y = 156; y < 186; y++)
      for (let x = 0; x < W; x++) {
        const w = Math.sin(y * 1.7 + T * 2 + x * 0.05);
        if (x > 112 + w * 3 && x < 128 + w * 3 && y % 3) V[y * W + x] += 1.2;
        else if (hash(x >> 2, 9) > 0.7 && y % 2) V[y * W + x] += 0.5;
      }
  /* street lights */
  for (const x of [18, 222]) {
    cut(() => {
      line(x, 112, x, 170, 1, 0, 2);
      rect(x - 3, 168, 8, 3, 1);
      line(x, 112, x + (x < 99 ? 10 : -10), 109, 1);
      rect(x + (x < 99 ? 7 : -12), 109, 7, 2, n > 0.3 ? 5 : 2);
    });
    if (n > 0.3) {
      add(x + (x < 99 ? 10 : -9), 112, 24, 1.7 * n);
      add(x + (x < 99 ? 10 : -9), 172, 30, 1.3 * n);
    }
  }
  if (!here().beach) traffic(s, T);
  const me = { y: 182, T, x: 0, d: 1 };
  const carries = s.r > 0.25 ? 'umb' : { lollipop: 'lolly', flowers: 'flowers' }[s.id];
  if (s.id != 'tacos') Object.assign(me, patrol(T, 34, 200, 13), { pose: 'walk', hold: carries, scarf: s.cold });
  if (s.id == 'tacos') {
    cut(() => {
      for (const q of [46, 82]) {
        rect(q, 172, 3, 13, 1);
      }
      rect(40, 171, 50, 3, 2);
      rect(40, 157, 50, 3, 2.3);
      rect(40, 162, 50, 3, 2);
      rect(44, 157, 2, 15, 1);
      rect(84, 157, 2, 15, 1);
    });
    Object.assign(me, { x: 60, y: 173, pose: 'sit', hold: s.r > 0.25 ? 'umb' : 'taco', swing: 1, scarf: s.cold });
    cut(() => {
      const x = 168;
      rect(x, 154, 44, 28, (i, j) => (j < 3 ? 5 : i % 8 < 4 ? 4.6 : 2), 1);
      rect(x, 154, 44, 28, (i, j) => (j < 3 ? 5 : j < 16 ? 3.4 : 2.5));
      rect(x + 2, 130, 2, 24, 1);
      rect(x + 40, 130, 2, 24, 1);
      for (let i = 0; i < 52; i++)
        rect(x - 4 + i, 124, 1, 8 + (i % 8 == 0 || i % 8 == 7 ? -1 : 1), ((i / 8) | 0) % 2 ? 2 : 3, ((i / 8) | 0) % 2 ? 1 : 3);
    });
    add(190, 146, 24, 1.5 + n);
    if (here().abroad) pretzels();
    else spit(T);
    guy({ x: 184, y: 176, T, d: -1, hair: 0.6, tv: 5, tk: 0, seed: 0.4 });
    rect(166, 155, 48, 3, 4.6);
    rect(166, 158, 48, 20, (i, j) => 3.3 - (i % 2 && j % 2 ? 0.4 : 0));
    rect(168, 160, 43, 14, 5);
    tiny(here().abroad ? 'SNACK' : 'TACOS', 170, 162, 0, 0, 2);
    for (let i = 0; i < 7; i++) px(198 + i, 150 - ((T * 5 + i * 3) % 14), 4.6);
  }
  guy(me);
  rain(s, T);
  for (let x = 0; x < W; x++) {
    const g =
      188 -
      3 -
      3.5 * hash(x, 1) -
      (hash(x >> 1, 2) > 0.8 ? 5 * hash(x, 3) : 0) -
      (Math.abs(x - 120) > 86 ? (Math.abs(x - 120) - 86) * 0.22 : 0);
    rect(x, g, 1, 188 - g, 0);
  }
  clip = [0, 0, W, H];
}
/* ---------- indoors ---------- */
const WINDOW = [76, 47, 92, 77];
function room(s, T, wall, win = WINDOW, outside = null) {
  const n = s.n,
    [wx, wy, ww, wh] = win,
    lit = n * (s.lamp ?? 1);
  clip = [0, 0, W, 188];
  rect(0, 0, W, 152, (i, j) => wall + j * 0.0085 - (Math.abs(i - 122) / 122) ** 2 * 0.5);
  rect(0, 152, W, 36, (i, j) => {
    const z = j + 7,
      gx = Math.floor(((i - 120) * 26) / z / 13 + 90),
      gy = Math.floor((90 / z) * 2.2);
    return ((gx + gy) % 2 ? 2.35 : 1.75) - n * 0.55;
  });
  rect(0, 148, W, 4, 4 - n * 1.4);
  rect(0, 152, W, 1, 0.6);
  clip = [wx, wy, wx + ww, wy + wh];
  city(Math.round(wx + ww / 2) - 120 + (ww < 60 ? here().narrow || 0 : 0), 4, s, T);
  outside?.(win); // whatever passes by the window
  clip = [wx, wy, wx + ww, wy + wh];
  if (s.r > 0.25)
    for (let i = 0; i < 40; i++) {
      const u = (T * 1.7 + hash(i, 4)) % 1;
      line(
        wx + hash(i, Math.floor(T * 1.7 + hash(i, 4))) * ww,
        wy + u * wh,
        wx + hash(i, Math.floor(T * 1.7 + hash(i, 4))) * ww - 1,
        wy + u * wh + 5,
        4.4,
      );
    }
  clip = [0, 0, W, 188];
  const fr = 5 - n * 1.6;
  rect(wx - 4, wy - 4, ww + 8, 4, fr);
  rect(wx - 4, wy - 4, 4, wh + 8, fr - 0.4);
  rect(wx + ww, wy - 4, 4, wh + 8, fr - 0.9);
  rect(wx - 8, wy + wh, ww + 16, 4, fr);
  rect(wx - 6, wy + wh + 4, ww + 12, 2, 1);
  rect(wx - 5, wy - 4, 1, wh + 4, 0.7);
  rect(wx + ww + 4, wy - 4, 1, wh + 4, 0.7);
  rect(wx - 5, wy - 5, ww + 10, 1, 0.7);
  rect(wx + 22, wy, 2, wh, fr - 0.6);
  rect(wx + ww - 24, wy, 2, wh, fr - 0.6);
  /* window light on the floor */
  if (n < 0.5 && s.r < 0.5)
    for (let y = 154; y < 188; y++) {
      const k = (12 - s.h) * 2.6,
        o = (y - 150) * k * 0.12;
      for (let x = wx + o; x < wx + ww + o; x++)
        if (x >= 0 && x < W && Math.abs(x - o - wx - 23) > 1 && Math.abs(x - o - wx - ww + 23) > 1)
          V[y * W + Math.round(x)] += 0.95 * (1 - n * 2);
    }
}
const plant = (x, y, z = 1) =>
  cut(() => {
    for (let i = 0; i < 9; i++) {
      const a = -2.75 + i * 0.29,
        l = (17 + 5 * hash(i, 6)) * z;
      for (let q = 0; q < l; q++) {
        const w = Math.sin((q / l) * 3.14) * 2.2;
        rect(x + Math.cos(a) * q - w / 2, y - 9 + Math.sin(a) * q + q * q * 0.012, w + 1, 1, i % 2 ? 1.3 : 2);
      }
    }
    rect(x - 7, y - 11, 14, 3, 2.6, 1);
    rect(x - 6, y - 8, 12, 8, (i) => (i < 4 ? 2.3 : 1.6), 1);
  });
function clock(x, y, h) {
  cut(() => {
    disc(x, y, 9, 5);
    for (let i = 0; i < 12; i++) px(x + Math.sin(i * 0.5236) * 7, y - Math.cos(i * 0.5236) * 7, 2);
    const a = (h / 12) * 6.283,
      b = (h % 1) * 6.283;
    line(x, y, x + Math.sin(a) * 4, y - Math.cos(a) * 4, 0);
    line(x, y, x + Math.sin(b) * 6, y - Math.cos(b) * 6, 2, 1);
  });
}
function clinic(s, T) {
  room(s, T, 1.95);
  /* eye chart, diplomas, poster */
  cut(() => {
    rect(18, 50, 34, 50, 5);
    tiny('E', 31, 54, 0, 0, 3);
    tiny('F P', 26, 73, 0.4, 0, 2);
    tiny('T O Z', 25, 86, 0.6);
    tiny('LPED', 27, 93, 1);
  });
  cut(() => {
    rect(186, 48, 38, 48, 4.7);
    rect(188, 50, 34, 44, 4);
    const b = 1 + 0.12 * Math.max(0, Math.sin(T * 5));
    disc(200, 64, 5.5 * b, 2, 1);
    disc(209, 64, 5.5 * b, 1.6, 1);
    for (let j = 0; j < 13 * b; j++) rect(195 + j * 0.75, 66 + j, 19 - j * 1.5, 1, j < 5 ? 2 : 1.6, 1);
    disc(199, 62, 1.5, 3, 1);
    line(203, 58, 201, 53, 1.2, 1, 2);
    line(207, 58, 211, 53, 2.4, 1, 2);
    for (let j = 0; j < 3; j++) rect(192, 84 + j * 3, 26 - j * 7, 1, 2);
  });
  /* cabinet */
  cut(() => {
    rect(10, 122, 46, 58, (i, j) => (j < 3 ? 5 : i < 23 ? 4 : 3.5));
    rect(33, 126, 1, 50, 2);
    rect(29, 146, 2, 7, 1.5);
    rect(36, 146, 2, 7, 1.5);
  });
  cut(() => {
    rect(14, 111, 9, 11, 4.5);
    rect(14, 108, 9, 3, 2, 1);
    rect(16, 114, 5, 5, 3, 3);
  });
  cut(() => {
    rect(26, 113, 8, 9, 3.4);
    rect(26, 110, 8, 3, 1.2);
  });
  cut(() => {
    rect(38, 106, 14, 16, 5);
    rect(43, 109, 4, 10, 2, 1);
    rect(40, 112, 10, 4, 2, 1);
  });
  /* scale */
  cut(() => {
    rect(212, 112, 3, 66, 3.8);
    rect(203, 110, 21, 4, 4.6);
    rect(207, 109, 3, 6, 2, 1);
    rect(202, 177, 24, 5, 2.4);
  });
  /* exam table */
  cut(() => {
    rect(132, 155, 66, 8, (i, j) => (j < 2 ? 3 : 2.1), 1);
    rect(134, 153, 50, 3, 5);
    rect(182, 148, 16, 8, (i, j) => (j < 2 ? 5 : 4));
    rect(136, 163, 58, 4, 4);
    rect(138, 167, 4, 15, 3.4);
    rect(188, 167, 4, 15, 3);
    rect(142, 174, 46, 2, 2.6);
  });
  guy({ x: 151, y: 156, T, d: -1, pose: 'sit', swing: 1, seed: 0.2 });
  guy({ x: 125, y: 182, T, d: 1, tall: 1, coat: 1, old: 1, hair: 3.6, leg: 1.2, tv: 3.4, tk: 0, reach: 1, seed: 0.6 });
  /* stethoscope */
  const w = Math.round(Math.sin(T * 2.2)),
    hx = 139,
    hy = 152 + w;
  line(124, 148, 126, 157, 0);
  line(126, 157, 133, 159, 0);
  line(133, 159, hx, hy + 1, 0);
  cut(() => disc(hx + 3, hy, 2, 5));
  for (let i = 0; i < 3; i++) {
    const u = (T * 0.45 + i / 3) % 1,
      x = 140 + Math.sin(u * 6 + i) * 4,
      y = 140 - u * 26;
    if (u < 0.85) cut(() => spr(['rr.rr', 'rrrrr', '.rrr.', '..r..'], x - 13, y - 9, { r: [2.4, 1] }));
  }
  plant(226, 186, 0.7);
}
function waitingRoom(s, T) {
  room(s, T, 1.8);
  clock(36, 66, s.h);
  cut(() => {
    rect(186, 54, 42, 28, 0.4);
    rect(188, 56, 38, 24, 1.2);
    tiny('TURNO', 197, 59, 4.6);
    const f = s.h > 10.75 && Math.sin(T * 4) > 0;
    tiny(s.h > 10.75 ? '08' : '07', 200, 67, f ? 3 : 2.6, s.h > 10.75 ? 3 : 1, 2);
  });
  cut(() => {
    rect(20, 88, 32, 22, 4.6);
    rect(33, 91, 6, 16, 2, 1);
    rect(28, 96, 16, 6, 2, 1);
  });
  /* door */
  for (let i = 0; i < 4; i++) {
    const x = 62 + i * 34;
    cut(() => {
      rect(x, 146, 27, 17, (q, j) => (j < 2 ? 3 : 2 - (q > 20 ? 0.5 : 0)), i % 2 ? 3 : 1);
      rect(x - 1, 163, 29, 5, (q, j) => (j < 2 ? 2.9 : 1.5), i % 2 ? 3 : 1);
      rect(x + 2, 168, 2, 13, 3.6);
      rect(x + 23, 168, 2, 13, 3);
    });
  }
  rect(60, 170, 134, 2, 2.6);
  guy({ x: 75, y: 165, T, d: 1, pose: 'sit', hair: 3.8, bun: 1, tv: 3.6, tk: 0, leg: 1.2, seed: 0.7 });
  cut(() => {
    rect(80, 155, 13, 10, (i, j) => (j < 2 ? 1 : 1.7), 1);
    line(82, 155, 85, 150, 1, 1);
    line(90, 155, 86, 150, 1, 1);
  });
  guy({ x: 144, y: 165, T, d: 1, pose: 'sit', swing: 1, seed: 0.2 });
  cut(() => {
    rect(202, 158, 28, 3, 4.6);
    rect(205, 161, 3, 20, 2.4);
    rect(224, 161, 3, 20, 2);
    rect(206, 154, 14, 4, 3, 1);
    rect(208, 151, 13, 3, 2.6, 3);
  });
  plant(26, 184, 1.3);
}
function cat(x, y, T, asleep = false) {
  if (LOOK?.pet) return pet(LOOK.pet, x, y, T, -1, asleep);
  const t = Math.sin(T * 1.5) * 3;
  cut(() => {
    disc(x, y - 5, 6, 0.9, 0, 0.9);
    disc(x + 6, y - 10, 4.4, 1);
    px(x + 3, y - 15, 1);
    px(x + 4, y - 14, 1);
    px(x + 3, y - 14, 1);
    px(x + 9, y - 15, 1);
    px(x + 8, y - 14, 1);
    px(x + 9, y - 14, 1);
    line(x - 5, y - 2, x - 9, y + 4, 0.9, 0, 2);
    line(x - 9, y + 4, x - 9 + t, y + 9, 0.9, 0, 2);
    px(x + 5, y - 11, (T * 0.3) % 1 < 0.06 ? 1 : 2.8, 3);
    px(x + 8, y - 11, (T * 0.3) % 1 < 0.06 ? 1 : 2.8, 3);
  }, 2.6);
}
function home(s, T) {
  const sleep = s.id == 'sleep';
  s.lamp = sleep ? 0 : 1;
  const { tree, santa, gifts } = s.christmas || {};
  room(s, T, 1.65 - s.n * (sleep ? 0.7 : 0.1), WINDOW, santa ? (win) => flight(T, win) : null);
  if (tree) windowLights(WINDOW, T, s.n);
  /* shelf and calendar */
  cut(() => {
    rect(186, 82, 42, 3, 3.4);
    [
      [188, 12, 2, 1],
      [193, 15, 2.4, 3],
      [198, 11, 3.6, 0],
      [203, 14, 1.6, 1],
      [208, 13, 4.4, 0],
    ].forEach(([x, h, v, k]) => rect(x, 82 - h, 4, h, v, k));
    disc(220, 77, 4, 2, 1);
    rect(219, 70, 2, 4, 2);
  });
  cut(() => {
    rect(22, 56, 32, 34, 5);
    rect(22, 56, 32, 8, 2, 1);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) rect(25 + i * 5, 67 + j * 6, 2, 2, 3);
    disc(41, 80, 3.6, 2, 1);
    disc(41, 80, 2, 5);
    px(41, 80, 1);
  });
  cat(158, 125, T, sleep);
  /* nightstand with a lamp */
  cut(() => {
    rect(6, 150, 22, 30, (i, j) => (j < 2 ? 3.4 : 2.4));
    rect(10, 158, 14, 1, 1);
    rect(10, 168, 14, 1, 1);
  });
  cut(() => {
    rect(15, 138, 3, 12, 3);
    rect(12, 149, 9, 2, 2.4);
    for (let j = 0; j < 10; j++) rect(13 - j * 0.5, 128 + j, 7 + j, 1, s.n > 0.3 && !sleep ? 3 : 2, 3);
  });
  if (s.n > 0.3 && !sleep) {
    add(17, 134, 72, 2.2 * s.n);
    add(120, 100, 120, 0.5 * s.n);
  }
  /* bed */
  cut(() => {
    rect(32, 134, 5, 48, 2.2);
    rect(37, 154, 76, 16, 4.6);
    rect(37, 170, 80, 8, 2);
    rect(112, 150, 5, 32, 2);
    rect(38, 146, 22, 10, (i, j) => (j < 3 ? 5 : 4.3));
  });
  if (sleep) {
    cut(() => {
      head(53, 137, { T, sleep: 1 });
    });
    cut(() => {
      const b = Math.sin(T * 1.5) * 1.3;
      for (let i = 0; i < 54; i++) {
        const h = 9 + 4 * Math.sin(cl(i / 16) * 1.57) + b * Math.sin((i / 54) * 3.14) - (i > 40 ? (i - 40) * 0.35 : 0);
        rect(
          59 + i,
          157 - h,
          1,
          h + 14,
          (q, j) => (((i + j) >> 3) % 2 ? 2.2 - (j > h + 6 ? 0.6 : 0) : 1.7 - (j > h + 6 ? 0.6 : 0)),
          1,
        );
      }
    });
    for (let i = 0; i < 3; i++) {
      const u = (T * 0.3 + i / 3) % 1;
      tiny('Z', 66 + u * 20 + Math.sin(u * 7) * 3, 134 - u * 30, 5 - u * 1.5, 0, u > 0.45 ? 2 : 1);
    }
  } else {
    cut(() => {
      for (let i = 0; i < 50; i++)
        rect(
          63 + i,
          151 + (i % 9 < 2 ? 1 : 0),
          1,
          20,
          (q, j) => (((i + j) >> 3) % 2 ? 2.2 - (j > 14 ? 0.6 : 0) : 1.7 - (j > 14 ? 0.6 : 0)),
          1,
        );
    });
    guy({ x: 140, y: 182, T, d: s.h < 12 ? -1 : 1, hold: 'cup', seed: 0.2 });
  }
  cut(() => {
    for (let i = -36; i <= 36; i++) {
      const q = Math.sqrt(1 - (i / 37) ** 2) * 4;
      rect(160 + i, 184 - q, 1, q * 2, Math.abs(i) % 8 < 2 ? 3 : 2, 3);
    }
  });
  if (!sleep) guy({ x: 140, y: 182, T, d: s.h < 12 ? -1 : 1, hold: 'cup', seed: 0.2 });
  if (tree) christmasTree(208, 182, 76, T, s.n);
  else plant(214, 180, 1.5);
  if (gifts) GIFTS.forEach(gift);
  if (santa && sleep) santaVisit(T);
}
/* ---------- pitch: soccer ---------- */
function pitch(s, T) {
  clip = [0, 0, W, 188];
  city(0, -16, s, T);
  const n = s.n,
    soaked = s.r > 0.25;
  for (let i = 0; i < 22; i++) disc(i * 12, 132, 6 + 3 * hash(i, 2), (a, b) => (b < -2 ? 1.7 - n * 0.5 : 0.9 - n * 0.3), 4);
  rect(0, 134, W, 54, (i, j) => (Math.floor(((i - 120) * 30) / (j + 22) / 22 + 60) % 2 ? 2.15 : 1.75) - n * 0.6 - s.r * 0.35, 4);
  rect(0, 135, W, 1, mix(4.6, 3, n));
  for (let i = -62; i <= 62; i++) {
    const q = Math.sqrt(1 - (i / 62) ** 2) * 13;
    px(96 + i, 160 - q, mix(4.4, 2.8, n));
    px(96 + i, 160 + q, mix(4.4, 2.8, n));
  }
  if (soaked)
    for (const [x, y, w] of [
      [52, 170, 26],
      [128, 178, 34],
      [150, 152, 18],
      [24, 152, 14],
    ])
      for (let j = -w / 4; j <= w / 4; j++) {
        const q = Math.sqrt(1 - (j / (w / 4 + 0.1)) ** 2) * w;
        for (let i = -q; i <= q; i++) px(x + i, y + j, Math.abs(i) > q - 3 ? 0.35 : 1 + 0.35 * Math.sin(i * 0.4 + T * 3 + j), 2);
      }
  for (const x of [14, 226]) {
    cut(() => {
      rect(x - 1, 78, 3, 58, 1);
      rect(x - 9, 70, 19, 9, (i, j) => (n > 0.25 ? 5 : i % 5 == 4 || j == 4 ? 1.5 : 3));
    });
    if (n > 0.25) {
      add(x, 75, 40, 2 * n);
      add(x < 99 ? 70 : 170, 165, 80, 0.8 * n);
    }
  }
  /* goal and goalkeeper */
  cut(() => {
    rect(196, 112, 3, 52, 5);
    rect(228, 104, 3, 66, 4.4);
    line(197, 112, 229, 104, 5, 0, 3);
  });
  for (let y = 114; y < 164; y += 5) line(199, y, 228, y - 6 + (y - 114) * 0.12, 3.6);
  for (let x = 203; x < 228; x += 5) line(x, 113 - (x - 203) * 0.2, x, 163 + (x - 203) * 0.1, 3.6);
  /* there is a shot every 3.4 seconds: run, kick, fly and goal */
  const u = (T % 3.4) / 3.4,
    shot = u > 0.38,
    v = cl((u - 0.38) / 0.24),
    goal = u > 0.62,
    you = Math.round(mix(58, 104, cl(u / 0.38)));
  guy({
    x: Math.round(150 + 9 * Math.sin(T * 1.1)),
    y: 156,
    T: T * 1.3,
    d: -1,
    pose: 'walk',
    hair: 0.7,
    tv: 2,
    tk: 1,
    leg: 4.4,
    seed: 0.5,
  });
  guy({
    x: Math.round(42 + 8 * Math.sin(T * 0.9)),
    y: 158,
    T: T * 1.4 + 1,
    d: 1,
    pose: 'walk',
    hair: 2.4,
    tv: 2.2,
    tk: 3,
    leg: 1.3,
    seed: 0.8,
    bun: 1,
  });
  guy({
    x: 186,
    y: Math.round(172 - (shot && !goal ? 9 * Math.sin(v * 3.1) : 0)),
    T,
    d: -1,
    pose: 'stand',
    hold: shot ? 'up' : '',
    hair: 0.5,
    tv: 4,
    tk: 0,
    leg: 0.8,
    seed: 0.1,
  });
  const bx = shot ? mix(you + 9, 214, v) : you + 9 + 2 * Math.sin(T * 9),
    by = shot
      ? mix(180, 136, v) - 22 * Math.sin(v * 3.14) + (goal ? Math.min(26, (u - 0.62) * 150) : 0)
      : 180 - Math.abs(Math.sin(T * 9)) * 2;
  guy({
    x: you,
    y: 183,
    T: shot ? 2 : T * 1.6,
    d: 1,
    pose: shot ? 'stand' : 'walk',
    hold: goal ? 'up' : '',
    seed: 0.2,
    leg: 1.2,
    scarf: false,
  });
  if (soaked) {
    for (let i = 0; i < 9; i++) {
      const q = (T * 2.2 + hash(i, 3)) % 1;
      px(you - 7 + i * 2 + (hash(i, 1) - 0.5) * 14 * q, 182 - Math.sin(q * 3.14) * 9, 1.4, 2);
    }
    for (const [a, b] of [
      [-3, -13],
      [2, -16],
      [0, -8],
      [4, -10],
    ])
      rect(you + a, 183 + b, 2, 2, 0.8, 2);
  }
  cut(() => {
    disc(bx, by, 4, 5);
    px(bx, by, 0.5);
    px(bx - 2, by + 2, 0.5);
    px(bx + 2, by - 2, 0.5);
    px(bx + 2, by + 2, 1.5);
  });
  if (goal) {
    cut(() => tiny('GOL', 88, 66 + Math.round(2 * Math.sin(T * 10)), 3, 3, 5));
    for (let i = 0; i < 26; i++) rect(60 + hash(i, 1) * 120, 56 + hash(i, 2) * 44 + (u - 0.62) * 70, 2, 2, 3, 1 + (i % 3));
  }
  rain(s, T);
  rect(0, 185, W, 3, 0);
  clip = [0, 0, W, H];
}
/* ---------- rooftop: laundry ---------- */
function waterTank() {
  cut(() => {
    rect(12, 130, 44, 5, 2.4);
    rect(16, 135, 4, 34, 1.8);
    rect(48, 135, 4, 34, 1.4);
  });
  cut(() => {
    rect(14, 92, 40, 38, (i, j) => (j % 8 == 7 ? 0.2 : 0.9) + (i > 5 && i < 11 ? 1.1 : 0) - (i > 30 ? 0.4 : 0));
    for (let j = 0; j < 7; j++) rect(20 + (6 - j) * 1.2 - 6, 85 + j, 28 + j * 1.8, 1, 1);
    rect(30, 82, 9, 4, 0.7);
  });
}
function chimney(s, T) {
  const n = s.n;
  cut(() => {
    rect(
      20,
      104,
      30,
      60,
      (i, j) => (j % 5 == 4 || (i + (((j / 5) | 0) % 2) * 4) % 8 == 7 ? 1.1 : i > 22 ? 1.6 : 2.2) - n * 0.5,
      1,
    );
    rect(17, 100, 36, 5, (i, j) => (j < 1 ? 4.4 : 3.4) - n);
    for (const x of [22, 38]) rect(x, 91, 9, 9, (i, j) => (j < 2 ? 2.8 : i > 5 ? 1.4 : 2.1) - n * 0.4, RAMP.ginger);
  });
  for (let i = 0; i < 6; i++) {
    const u = (i / 6 + T * 0.05) % 1;
    disc(26 + (i % 2) * 16 + u * 14 + Math.sin(i * 2 + T * 0.5), 89 - u * 26, 1.5 + u * 4, mix(4.5, 2.3, n) - s.r);
  }
}
function rooftop(s, T) {
  clip = [0, 0, W, 188];
  city(0, -4, s, T);
  const n = s.n,
    soaked = s.r > 0.25,
    sop = soaked ? 2.4 : 1.1;
  rect(0, 140, W, 14, (i, j) => (j < 2 ? 4.3 : 3.2) - n * 1.5 - (((i >> 3) + (j >> 2)) % 2 ? 0.25 : 0) - s.r * 0.5);
  rect(0, 154, W, 34, (i, j) => mix(2.7, 1.2, n) - (j % 11 == 10 || (i + j * 2) % 47 == 0 ? 0.5 : 0) - s.r * 0.5);
  if (soaked)
    for (let i = 0; i < 5; i++) {
      const x = 20 + i * 48,
        y = 164 + hash(i, 2) * 16;
      for (let a = -14; a < 14; a++)
        for (let b = -2; b < 3; b++) if ((a * a) / 196 + (b * b) / 7 < 1) px(x + a, y + b, 3.4 + 0.6 * Math.sin(a * 0.7 + T * 3));
    }
  if (here().abroad) chimney(s, T);
  else waterTank();
  /* antenna and clothesline */
  cut(() => {
    rect(66, 86, 3, 90, 2.6);
    rect(224, 86, 3, 90, 2);
    rect(60, 88, 15, 2, 2.6);
    rect(218, 88, 15, 2, 2);
  });
  const rope = (x) => 90 + 7 * Math.sin(((x - 67) / 158) * Math.PI);
  for (let x = 68; x < 225; x++) px(x, rope(x), 5);
  const R = [
    [78, 'shirt', 2.2, 3],
    [104, 'trousers', 1.7, 0],
    [130, 'sheet', 4.6, 0],
    [172, 'shirt', 2, 1],
    [200, 'sock', 3.4, 0],
    [211, 'sock', 2, 1],
  ];
  R.forEach(([x, q, v, k], i) =>
    cut(() => {
      const y0 = Math.round(rope(x + 6)) + 1,
        wave = (j) => Math.sin(T * (1.4 + s.r * 2) + i * 1.7 + j * 0.09) * j * 0.045 * sop;
      if (soaked && k == 0) v -= 1;
      const row = (j, a, w) => {
        for (let q = 0; q < w; q++)
          px(
            x + a + q + wave(j),
            y0 + j,
            v - (q > w * 0.7 ? 0.5 : 0) - (j % 9 == 8 ? 0.25 : 0) - (soaked && hash(x + q, j) > 0.8 ? 0.5 : 0),
            k,
          );
      };
      if (q == 'shirt') for (let j = 0; j < 24; j++) j < 8 ? row(j, j < 1 ? 4 : 0, j < 1 ? 12 : 20) : row(j, 4, 12);
      if (q == 'trousers') for (let j = 0; j < 31; j++) j < 9 ? row(j, 0, 15) : (row(j, 0, 6), row(j, 9, 6));
      if (q == 'sheet') for (let j = 0; j < 36; j++) row(j, 0, 34);
      if (q == 'sock') for (let j = 0; j < 13; j++) row(j, 0, j > 8 ? 8 : 5);
      rect(x + 2, y0 - 3, 2, 4, 3, 3);
    }),
  );
  if (soaked)
    for (let i = 0; i < 20; i++) {
      const x = 80 + hash(i, 1) * 134,
        q = (T * 1.4 + hash(i, 2)) % 1;
      rect(x, 122 + q * q * 44, 1, 3, 5);
    }
  cat(140, 140, T);
  cut(() => {
    for (let j = 0; j < 12; j++) rect(166 + j * 0.4, 171 + j, 26 - j * 0.8, 1, (i) => (i % 4 == 0 || j % 4 == 3 ? 1.4 : 2.4), 3);
    for (let i = 0; i < 5; i++) disc(171 + i * 4, 170, 3, [4.6, 2.4, 3.6, 2, 4][i], [0, 1, 0, 3, 0][i], 0.8);
  });
  guy({
    x: soaked ? Math.round(150 + 6 * Math.sin(T * 2)) : 152,
    y: 182,
    T: T * (soaked ? 1.7 : 1),
    d: soaked ? -1 : 1,
    pose: soaked ? 'walk' : 'stand',
    hold: 'up',
    seed: 0.2,
    scarf: s.cold,
  });
  rain(s, T);
  rect(0, 185, W, 3, 0);
  clip = [0, 0, W, H];
}
/* ---------- dinner for two ---------- */
function dinner(s, T) {
  s.lamp = 1;
  room(s, T, 1.35);
  for (let i = 0; i <= 12; i++) {
    const x = i * 20,
      y = 33 + 4 * Math.sin(i * 1.05);
    line(x, y, x + 20, 33 + 4 * Math.sin((i + 1) * 1.05), 0.8);
    cut(() => disc(x + 10, y + 4, 2, 3, 3));
    add(x + 10, y + 5, 13, 0.7);
  }
  cut(() => {
    rect(16, 64, 36, 44, 4.4);
    rect(19, 67, 30, 38, 1.4, 1);
    disc(34, 82, 8, (i, j) => (j < 0 && Math.abs(i) < 2 ? 0.8 : 2.5), 1);
    rect(33, 90, 2, 12, 1, 4);
  });
  for (const [x, d] of [
    [80, 1],
    [164, -1],
  ])
    cut(() => {
      rect(x - (d > 0 ? 9 : -5), 136, 4, 46, 1.6, 3);
      rect(x - 8, 166, 18, 4, 2, 3);
      rect(x + (d > 0 ? 6 : -9), 170, 3, 12, 1.3, 3);
    });
  guy({ x: 82, y: 166, T, d: 1, pose: 'sit', seed: 0.2, scarf: s.cold, hold: s.cold ? 'cup' : '' });
  guy({
    x: 162,
    y: 166,
    T: T + 1.3,
    d: -1,
    pose: 'sit',
    seed: 0.7,
    hair: 1.4,
    bun: 1,
    tv: 2,
    tk: 1,
    leg: 1,
    scarf: s.cold,
    hold: s.cold ? 'cup' : '',
  });
  cut(() => {
    rect(96, 152, 52, 4, 5);
    for (let i = 0; i < 52; i++) rect(96 + i, 156, 1, 8 + (i % 8 < 4 ? 2 : 0), 4.4 - (i % 8 < 4 ? 0 : 0.7));
    rect(119, 166, 5, 14, 1.6);
    rect(110, 180, 23, 3, 1.6);
  });
  cut(() => {
    rect(120, 140, 4, 12, 4.8);
    rect(117, 150, 10, 3, 3.2);
  });
  const f = Math.sin(T * 9) > 0 ? 1 : 0;
  cut(() => {
    rect(121, 135 - f, 2, 5 + f, 3, 3);
    px(121, 138, 2, 1);
  });
  add(122, 138, 46, 1.9 + 0.25 * Math.sin(T * 7));
  for (const x of [101, 136])
    cut(() => {
      rect(x, 149, 10, 3, 4.6);
      rect(x + 2, 147, 6, 2, 2, 1);
    });
  if (!s.cold)
    for (const x of [113, 130])
      cut(() => {
        rect(x, 142, 5, 5, 2, 1);
        rect(x + 2, 147, 1, 4, 4.6);
        rect(x + 1, 151, 3, 1, 4.6);
      });
  for (let i = 0; i < 3; i++) {
    const u = (T * 0.3 + i / 3) % 1,
      x = 122 + Math.sin(u * 6 + i * 2) * 9,
      y = 128 - u * 34;
    if (u < 0.88) cut(() => spr(['rr.rr', 'rrrrr', '.rrr.', '..r..'], x - 2, y, { r: [2.4, 1] }));
  }
}

/* ---------- party, birthday and posada: the same room with different decorations ---------- */
function pinata(x, y, T) {
  const wobble = Math.sin(T * 2.2) * 7;
  line(x, 34, x + wobble, y - 9, 4);
  cut(() => {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 - Math.PI / 2 + wobble * 0.03;
      for (let q = 6; q < 17; q++)
        disc(x + wobble + Math.cos(a) * q, y + Math.sin(a) * q, 4.2 * (1 - (q - 6) / 12), q % 4 < 2 ? 2 : 3, 1 + (i % 2) * 2);
      line(x + wobble + Math.cos(a) * 16, y + Math.sin(a) * 16, x + wobble + Math.cos(a) * 16, y + Math.sin(a) * 16 + 5, 5);
    }
    disc(x + wobble, y, 8, (i, j) => ((j + 20) % 4 < 2 ? 2 : 3), 4);
  });
}
function party(s, T) {
  const which = s.event.drawing; // party, birthday or posada
  s.lamp = 1;
  room(s, T, 1.15);
  // colored lights wandering over the wall and the floor
  for (let i = 0; i < 6; i++) {
    const x = 120 + Math.sin(T * 0.7 + i * 1.9) * 112;
    const y = i % 2 ? 171 : 100 + 30 * Math.sin(T * 0.5 + i);
    const height = i % 2 ? 6 : 15;
    for (let b = -height; b <= height; b++)
      for (let a = -17; a <= 17; a++)
        if ((a / 17) ** 2 + (b / height) ** 2 < 1 && (Math.round(x + a) + Math.round(y + b)) % 2)
          px(x + a, y + b, 1.7, [1, 3, 4][i % 3]);
  }
  // papel picado banners
  for (let i = 0; i < 12; i++) {
    const x = i * 21 - 4;
    const y = 37 + Math.round(3 * Math.sin(i * 1.1 + T * 0.8));
    line(x, y, x + 21, 37 + Math.round(3 * Math.sin((i + 1) * 1.1 + T * 0.8)), 4);
    if (i > 7) continue; // the weather goes to the right of this point
    cut(() => {
      for (let b = 0; b < 11; b++)
        for (let a = 0; a < 14; a++) {
          const hole = (a - 7) ** 2 + (b - 5) ** 2 < 5 || (b > 8 && a % 4 > 1);
          if (!hole) px(x + 3 + a, y + 1 + b, 2.3, [1, 3, 4][i % 3]);
        }
    });
  }
  // disco ball
  line(36, 48, 36, 62, 4);
  cut(() => disc(36, 70, 9, (a, b) => ((Math.floor((a + 20 + T * 4) / 3) + Math.floor((b + 20) / 3)) % 2 ? 5 : 2.6)));
  add(36, 70, 34, 1);
  // speaker
  const thump = Math.sin(T * 10) > 0 ? 1 : 0;
  cut(() => {
    rect(206, 120, 26, 60, (a) => (a < 3 ? 1.6 : 0.8));
    disc(219, 134, 6 + thump * 0.5, 2.6);
    disc(219, 134, 2.5, 0.4);
    disc(219, 160, 9 + thump, 2.6);
    disc(219, 160, 4 + thump, 0.4);
  });
  for (let i = 0; i < 3; i++) {
    const u = (T * 0.5 + i / 3) % 1;
    if (u < 0.85)
      cut(() => spr(['..nn', '..n.', '..n.', 'nnn.', 'nn..'], 206 + Math.sin(u * 7 + i) * 8, 112 - u * 44, { n: [3, 3] }));
  }
  // table: cake for a birthday, drinks and snacks for the rest
  cut(() => {
    rect(10, 152, 50, 4, 5);
    for (let a = 0; a < 50; a++)
      rect(10 + a, 156, 1, 11 + (a % 8 < 4 ? 2 : 0), a % 8 < 4 ? 2.4 : 2, which === 'birthday' ? 3 : 1);
    rect(14, 168, 3, 14, 1.8);
    rect(53, 168, 3, 14, 1.5);
  });
  if (which === 'birthday') {
    cut(() => {
      rect(20, 141, 30, 11, (a, b) => (b < 3 + (a % 6 < 3 ? 2 : 0) ? 5 : 2.6), 0);
      rect(25, 132, 20, 9, (a, b) => (b < 3 + (a % 6 < 3 ? 1 : 0) ? 3 : 2), 1);
    });
    for (let i = 0; i < 4; i++) {
      rect(27 + i * 5, 126, 2, 6, 4.6);
      rect(27 + i * 5, 122 - (Math.sin(T * 9 + i * 2) > 0 ? 1 : 0), 2, 3, 3, 3);
    }
    add(36, 124, 30, 1.4);
  } else {
    for (const [x, k] of [
      [15, 1],
      [24, 3],
      [47, 4],
    ])
      cut(() => rect(x, 144, 6, 8, (a) => (a < 2 ? 3 : 2), k));
    cut(() => {
      rect(33, 147, 11, 5, 4.4);
      for (let i = 0; i < 5; i++) disc(35 + i * 2, 145 - (i % 2), 1.6, 3, 3);
    });
  }
  if (which !== 'party') pinata(168, 84, T);
  // the crew: everyone jumps to their own beat
  const crew = [
    { x: 84, y: 172, d: 1, hair: 1.6, tv: 2, tk: 1, leg: 1, bun: 1, beat: 0 },
    { x: 150, y: 171, d: -1, hair: 0.6, tv: 2.2, tk: 4, leg: 4.2, beat: 1.1 },
    { x: 184, y: 180, d: -1, hair: 2.6, tv: 4.6, tk: 0, leg: 1.4, bun: 1, beat: 2.3 },
    { x: 116, y: 183, d: 1, beat: 0.5 }, // you
  ];
  for (const g of crew) {
    const jump = Math.round(Math.abs(Math.sin(T * 4.5 + g.beat)) * 5);
    const raised = Math.sin(T * 1.3 + g.beat * 2) > -0.3;
    guy({
      ...g,
      y: g.y - jump,
      T: T * 1.6 + g.beat,
      pose: raised ? 'stand' : 'walk',
      hold: raised ? 'up' : '',
      seed: g.beat,
    });
    if (which === 'birthday')
      cut(() => {
        for (let j = 0; j < 9; j++) rect(g.x - j / 2 - 0.5, g.y - jump - 43 + j, j + 1, 1, j % 4 < 2 ? 2 : 3, j % 4 < 2 ? 1 : 3);
      });
  }
  for (let i = 0; i < 34; i++) {
    const u = (T * (0.16 + hash(i, 4) * 0.12) + hash(i, 1)) % 1;
    px(hash(i, 2) * W + Math.sin(T * 2 + i) * 4, 48 + u * 136, 2.6, 1 + (i % 4 === 1 ? 2 : i % 4 === 2 ? 3 : 0));
  }
  rect(0, 185, W, 3, 0);
  clip = [0, 0, W, H];
}
