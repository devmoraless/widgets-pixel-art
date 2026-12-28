/* ---------- the city ---------- */
const ANG = [
  '.............ww....',
  '............w..w...',
  '............w..w...',
  '.............ww....',
  '..............g....',
  '.G......GG...gg..G.',
  'GG.....GGGG..g..GG.',
  'GGG....GGGg.gg.GGg.',
  'GGGG....Gg.Gg.GGGg.',
  'gGGGG..GGGGg.GGGg..',
  'gGGGGGGGGGg.GGGgg..',
  '.gGGGGGGGGgGGGgg...',
  '..gGGgGGGggGGgg....',
  '...gg.GGGg.gg......',
  '.....gGGGg.........',
  '....g.GGGgg........',
  '...g..GGGGg........',
  '......GGGGg........',
  '.....GGGGgg........',
  '.....GGGgGgg.......',
  '....GGGGggg........',
  '.......gg..........',
];
const TW = [
  [-4, 20, 46, 0],
  [12, 15, 66, 1],
  [30, 17, 40, 0],
  [49, 13, 54, 2],
  [64, 15, 32, 0],
  [82, 12, 24, 0],
  [146, 13, 28, 0],
  [158, 18, 62, 3],
  [178, 14, 44, 0],
  [194, 18, 80, 1],
  [214, 14, 50, 2],
  [229, 16, 38, 0],
];
const popo = (x) => {
    const d = Math.abs(x - 172) / 62;
    return d < 1 ? 44 * Math.pow(1 - d, 1.35) - (Math.abs(x - 172) < 4 ? 2 : 0) : 0;
  },
  izta = (x) => {
    const u = (x + 5) / 125;
    return u > 0 && u < 1 ? 31 * Math.pow(Math.sin(u * Math.PI), 0.8) + 3 * Math.sin(x * 0.21) + 2 * Math.sin(x * 0.47) : 0;
  };
// What you see behind every scene: the sky and your city, one of those in cities.js.
// justSky: for places far from the city, such as the mountains or the sea
function city(dx, dy, s, T, justSky = false) {
  sky(dx, dy, s, T);
  if (!justSky) here().draw(120 + dx, dy, s, T);
}
function sky(dx, dy, s, T) {
  const n = s.n,
    r = s.r,
    [a, b, c, d] = clip;
  for (let y = b; y < d; y++)
    for (let x = a; x < c; x++) {
      const u = cl((y - dy) / 140);
      let v = mix(1.75 + 2.1 * u ** 1.5, 0.75 + 1.5 * u * u, n);
      if (r > 0) {
        const q =
          Math.sin(x * 0.045 + T * 0.12 + Math.sin(y * 0.09) * 1.6) +
          Math.sin(x * 0.021 - y * 0.11 + T * 0.07) +
          0.6 * Math.sin(x * 0.13 + y * 0.21);
        v = mix(v, 1.7 + 0.42 * q + u * 1.1, r);
      }
      mV[y * W + x] = v;
      mK[y * W + x] = 0;
    }
  if (n > 0.4 && r < 0.5)
    for (let i = 0; i < 90; i++) {
      const x = hash(i, 1) * W,
        y = hash(i, 2) * 112,
        tw = Math.sin(T * 1.6 + i * 2);
      if (hash(i, 3) < (n - 0.4) * 1.7) px(x + dx, y + dy, tw > 0.2 ? 5 : 3.4);
      if (i < 7 && n > 0.8 && tw > 0) {
        px(x + dx + 1, y + dy, 3);
        px(x + dx - 1, y + dy, 3);
        px(x + dx, y + dy + 1, 3);
        px(x + dx, y + dy - 1, 3);
      }
    }
  const p = (s.h - 7.05) / 11;
  if (p > -0.06 && p < 1.06 && r < 0.5) {
    const x = 18 + 204 * p + dx,
      y = 136 - 92 * Math.sin(Math.PI * cl(p, -0.06, 1.06)) + dy;
    add(x, y, 62, 1.7 * (1 - r));
    disc(x, y, 12, 5);
  }
  const nh = s.h < 12 ? s.h + 24 : s.h,
    q = (nh - 18.4) / 12.4;
  if (q > 0 && q < 1 && n > 0.3 && r < 0.5) {
    const x = 26 + 190 * q + dx,
      y = 122 - 74 * Math.sin(Math.PI * q) + dy;
    add(x, y, 40, 1.5);
    disc(x, y, 9, 5);
    disc(x - 3, y - 2, 2, 3.6);
    disc(x + 3, y + 3, 2.4, 3.6);
    disc(x + 3, y - 4, 1, 3.6);
  }
  for (let i = 0; i < 5; i++) {
    const w = [26, 34, 20, 30, 24][i],
      y = [62, 86, 48, 98, 74][i] + dy,
      x = ((i * 61 + 85 + T * (1.1 + i * 0.25)) % (W + 90)) - 45 + dx,
      hi = mix(4.7, 1.9, n) - r * 1.6,
      lo = mix(3.6, 1.3, n) - r * 1.4;
    for (let k = 0; k < 6; k++) {
      const f = k / 5 - 0.5,
        rr = (5 + 3.5 * hash(i, k)) * (1 - Math.abs(f) * 0.9) + 1;
      disc(x + f * w, y - rr * 0.45, rr, (m, o) => (o < rr * 0.15 ? hi : lo), 0, 0.75);
    }
    rect(x - w * 0.62, y, w * 1.24, 2, lo);
  }
}
// x: where the Angel stands
function mexicoCity(center, dy, s, T) {
  const n = s.n,
    r = s.r,
    dx = center - 120;
  for (let x = 0; x < W; x++) {
    const I = izta(x),
      O = popo(x);
    for (let j = 0; j < I; j++) {
      const y = 140 - I + j;
      px(x + dx, y + dy, j < I - 19 + 3 * Math.sin(x * 0.8) ? mix(4.5, 2.5, n) - r : mix(3, 1.45, n) - r * 0.5);
    }
    for (let j = 0; j < O; j++)
      px(
        x + dx,
        140 - O + j + dy,
        j < O - 26 + 3 * Math.sin(x * 1.1)
          ? mix(x < 172 ? 4.8 : 3.9, x < 172 ? 2.8 : 2.2, n) - r
          : mix(x < 172 ? 3.1 : 2.7, 1.35, n) - r * 0.5,
      );
  }
  if (r < 0.3 && n < 0.5)
    for (let i = 0; i < 5; i++) {
      const x = ((T * 7 + i * 11 + (i % 2) * 4) % 300) - 30 + dx,
        y = 66 + 6 * Math.sin(T * 0.5 + i) + i * 3 + dy,
        f = Math.sin(T * 7 + i) > 0 ? 1 : -1;
      px(x, y, 0.4);
      px(x - 1, y - f, 0.4);
      px(x + 1, y - f, 0.4);
      px(x - 2, y - f, 0.4);
      px(x + 2, y - f, 0.4);
    }
  TW.forEach(([x, w, h, t], i) => {
    const base = mix(2.05 + (i % 3) * 0.3, 0.85 + (i % 3) * 0.12, n),
      top = 142 - h;
    for (let I = 0; I < w; I++) {
      let y0 = top;
      if (t == 1) y0 += Math.round((I / w) ** 2 * 9);
      if (t == 2) y0 += Math.abs(I - w / 2) > w / 2 - 3 ? 4 : 0;
      if (t == 3) y0 += Math.round((1 - I / w) * 7);
      for (let y = y0; y < 146; y++) {
        let v = base + (I < 2 ? 0.8 * (1 - n) : 0) - (I > w * 0.65 ? 0.45 : 0);
        const gx = I % 3,
          gy = (y - top) % 4;
        if (I > 1 && I < w - 1 && gx != 0 && gy > 1 && y > y0 + 3) {
          const on = hash(i * 31 + ((I / 3) | 0), ((y - top) / 4) | 0);
          v = n > 0.35 || r > 0.6 ? (on < 0.36 + 0.1 * n ? mix(3.4, 4.8, n) : base - 0.25) : base + (on < 0.25 ? 0.95 : 0.35);
        }
        px(x + I + dx, y + dy, v);
      }
    }
    if (t == 2 || t == 1) {
      line(x + (t == 1 ? 1 : w / 2) + dx, top - 9 + dy, x + (t == 1 ? 1 : w / 2) + dx, top + dy, base);
      if (n > 0.4 && Math.sin(T * 3 + i) > 0) px(x + (t == 1 ? 1 : w / 2) + dx, top - 10 + dy, 3, 1);
    }
  });
  for (let i = 0; i < 26; i++) {
    const x = i * 10 - 4,
      q = 4 + 4 * hash(i, 9);
    if (Math.abs(x - 120) > 19)
      disc(
        x + dx,
        141 - q * 0.2 + dy,
        q + 2,
        (m, o) => mix(1.5, 0.6, n) + (m + o < -q * 0.5 ? 0.9 * (1 - n * 0.6) : 0) - (m * 0.6 + o > q * 0.6 ? 0.7 : 0),
      );
  }
  if (n > 0.4) add(120 + dx, 150 + dy, 34, 1.5 * n);
  cut(() => {
    const x = 120 + dx,
      L = mix(0, 0.15, n);
    for (let i = 0; i < 9; i++)
      rect(
        x - 4 + i,
        76 + dy,
        1,
        60,
        (m, j) => {
          const e = 4.9 - i * 0.34 - (i % 2 ? 0.35 : 0);
          return e - (j % 15 == 14 ? 1 : 0) - (j < 2 ? 1 : 0) - L;
        },
        0,
      );
    rect(x - 6, 71 + dy, 13, 2, 4.8);
    rect(x - 5, 73 + dy, 11, 3, (i) => 4.3 - i * 0.13);
    rect(x - 3, 69 + dy, 7, 2, 3.6);
    rect(x - 8, 130 + dy, 17, 3, 4.6);
    rect(x - 10, 133 + dy, 21, 13, (i, j) => (j == 12 ? 2.6 : i < 11 ? 4.2 : 3.1));
    rect(x - 3, 136 + dy, 7, 8, 2);
    rect(x - 2, 137 + dy, 5, 7, 1.2);
    for (const q of [-15, 11]) {
      rect(x + q, 139 + dy, 5, 8, 3.8);
      disc(x + q + 2, 136 + dy, 2, 3.2);
      px(x + q + 2, 133 + dy, 3.6);
    }
    rect(x - 19, 146 + dy, 39, 3, 4.5);
    rect(x - 24, 149 + dy, 49, 3, 3.7);
    rect(x - 29, 152 + dy, 59, 3, 3);
  });
  cut(() => spr(ANG, 112 + dx, 48 + dy, { G: [2.7, 3], g: [1.6, 3], w: [3, 3] }));
}
