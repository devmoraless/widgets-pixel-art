// The box of pieces for the catalog: PLACES (where), ACTIONS (doing what) and PROPS (with what around).
// A catalog recipe just names its pieces: { place: 'pool', do: 'swim', props: ['clock'] }. compose() puts them together.

const FLOOR = 182; // where feet go
const PEOPLE = [
  { seed: 0.2 }, // you
  { hair: 1.6, bun: 1, tv: 2, tk: 1, seed: 0.5 },
  { hair: 2.5, tv: 2.1, tk: 4, seed: 0.8 },
  { hair: 0.6, tv: 4.6, tk: 0, seed: 0.35 },
];
const who = (i, o) => guy({ ...PEOPLE[i], d: 1, ...o });

/* ---------- small helpers ---------- */
const arc = (k) => Math.sin(Math.PI * k);
function note(x, y, k = 0) {
  rect(x, y, 1, 6, 4.8, k);
  rect(x - 2, y + 4, 3, 2, 4.8, k);
  rect(x, y, 3, 1, 4.8, k);
}
function notes(x, y, T, n = 3) {
  for (let i = 0; i < n; i++) {
    const u = (T * 0.4 + i / n) % 1;
    note(x + Math.sin(u * 7 + i * 2) * 7 + u * 10, y - u * 36);
  }
}
function headAt(x, y, d, o) {
  flip = d < 0 ? x : null;
  cut(() => head(x, y, { T: 1, bare: true, ...PEOPLE[0], ...o })); // bare: without a hat
  flip = null;
}
const water = (x, y, s, T) =>
  2.9 -
  s.n * 1.1 -
  s.r * 0.4 +
  0.45 * Math.sin(x * 0.16 + T * 1.6 + Math.sin(y * 0.5) * 2) * Math.sin(y * 0.9 - T) -
  (y % 7 === 0 ? 0.3 : 0);
function waterRect(x, y, w, h, s, T) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, water(x + i, y + j, s, T), 5);
}
// a luchador's mask, over the face
function mask(x, hy, k) {
  for (let j = 0; j < 13; j++)
    for (let i = -8; i < 8; i++) if ((i / 8) ** 2 + ((j - 6) / 7) ** 2 < 1) px(x + i, hy + j, i < -4 ? 1.6 : 2.3, k);
  for (const a of [1, 5]) {
    rect(x + a, hy + 5, 3, 4, 5);
    rect(x + a + 1, hy + 6, 1, 2, 0);
  }
  rect(x + 2, hy + 10, 5, 2, 2, 2);
  rect(x - 1, hy, 2, 6, 3, 3);
}
function splash(x, y, T, n = 6) {
  for (let i = 0; i < n; i++) {
    const u = (T * 2 + i / n) % 1;
    rect(x + (i - n / 2) * 3 * (0.6 + u), y - arc(u) * (5 + (i % 3) * 3), 2, 2, 5);
  }
}
function planks(y, v, k = 3) {
  rect(0, y, W, 188 - y, (i, j) => v - (j % 9 === 8 || (i + ((j / 9) | 0) * 37) % 74 === 0 ? 0.6 : 0), k);
}
function pine(x, y, h, v = 1.6) {
  cut(() => {
    rect(x - 1, y - 6, 3, 6, 1.4, 3);
    for (let j = 0; j < h; j++) {
      const w = 2 + ((j % 11) * 0.5 + j * 0.22);
      rect(x - w, y - 6 - h + j, w * 2 + 1, 1, j % 11 > 8 ? v - 0.6 : v, 4);
    }
  });
}
function ballAt(x, y, r, v = 5, k = 0) {
  cut(() => disc(x, y, r, (a, b) => (a + b < -r * 0.4 ? v : v - 0.7), k));
}
function bubble(x, y, text, k = 0) {
  cut(() => {
    rect(x, y, 26, 14, 5);
    rect(x + 4, y + 14, 4, 3, 5);
  });
  if (text) tiny(text, x + 4, y + 5, 1, k);
  else for (let i = 0; i < 3; i++) rect(x + 6 + i * 6, y + 6, 3, 3, 1.4);
}

/* ---------- PLACES ---------- */
const PLACES = {
  pool: {
    indoors: true,
    draw(s, T) {
      const n = s.n;
      rect(0, 0, W, 122, (i, j) => 2.2 + j * 0.006 - n * 0.4);
      for (let i = 0; i < 4; i++) {
        clip = [8 + i * 58, 48, 56 + i * 58, 104];
        city(0, 6, s, T);
        clip = [0, 0, W, 188];
        for (const x of [5 + i * 58, 56 + i * 58]) rect(x, 45, 3, 62, 4.8 - n);
        rect(5 + i * 58, 45, 54, 3, 4.8 - n);
        rect(5 + i * 58, 104, 54, 3, 4.8 - n);
      }
      rect(0, 118, W, 12, (i, j) => (i % 12 === 0 || j === 6 ? 3.6 : 4.7) - n * 0.6);
      waterRect(0, 130, W, 58, s, T);
      for (const y of [140, 174])
        for (let x = 0; x < W; x += 6)
          rect(x, y + Math.sin(x * 0.1 + T * 2), 5, 2, (x / 6) % 4 < 2 ? 2 : 5, (x / 6) % 4 < 2 ? 1 : 0);
    },
  },
  court: {
    indoors: true,
    draw(s, T) {
      const n = s.n;
      rect(0, 0, W, 146, (i, j) => 1.8 + j * 0.006 - n * 0.3 - (j % 24 === 0 ? 0.3 : 0));
      for (let i = 0; i < 3; i++) {
        clip = [28 + i * 66, 50, 76 + i * 66, 74];
        city(0, 14, s, T);
        clip = [0, 0, W, 188];
        rect(25 + i * 66, 47, 54, 3, 4.4 - n);
        rect(25 + i * 66, 74, 54, 3, 4.4 - n);
        for (const x of [25, 50, 76]) rect(x + i * 66, 47, 3, 30, 4.4 - n);
      }
      rect(0, 142, W, 4, 3.8 - n);
      planks(146, 2.9 - n * 0.5);
      rect(0, 156, W, 1, 5);
      rect(0, 184, W, 1, 5);
    },
  },
  field: {
    draw(s, T) {
      city(0, -16, s, T);
      for (let i = 0; i < 22; i++) disc(i * 12, 132, 6 + 3 * hash(i, 2), (a, b) => (b < -2 ? 1.7 : 0.9) - s.n * 0.4, 4);
      rect(
        0,
        134,
        W,
        54,
        (i, j) => (Math.floor(((i - 120) * 30) / (j + 22) / 22 + 60) % 2 ? 2.2 : 1.8) - s.n * 0.6 - s.r * 0.3,
        4,
      );
    },
  },
  park: {
    draw(s, T) {
      city(0, -14, s, T);
      const n = s.n;
      rect(0, 134, W, 54, (i, j) => 2.1 - n * 0.6 - s.r * 0.3 + (hash(i >> 1, j >> 1) > 0.86 ? 0.6 : 0), 4);
      for (let x = 0; x < W; x++)
        rect(
          x,
          164 + Math.round(2 * Math.sin(x * 0.03)),
          1,
          20,
          (a, b) => (b < 1 || b > 18 ? 1.6 : hash(x >> 1, b >> 1) > 0.85 ? 2.5 : 3) - n * 0.8 - s.r * 0.4,
          3,
        );
      for (let i = 0; i < 12; i++) rect(hash(i, 6) * W, 138 + hash(i, 7) * 20, 2, 2, 3, i % 2 ? 1 : 3);
      for (const x of [20, 222])
        cut(() => {
          rect(x - 3, 104, 6, 48, 1.6, 3);
          for (const [a, b, q] of [
            [0, 0, 18],
            [-11, 7, 12],
            [11, 7, 12],
          ])
            disc(x + a, 96 + b, q, (i, j) => (i + j < -9 ? 2.6 : i + j > 9 ? 1 : 1.8) - n * 0.4, 4);
        });
    },
  },
  studio: {
    indoors: true,
    draw(s, T) {
      const n = s.n;
      rect(0, 0, W, 148, (i, j) => 1.9 + j * 0.007 - n * 0.3);
      cut(() => rect(66, 48, 164, 92, 4.4));
      rect(69, 51, 158, 86, (i, j) => 3.3 - n * 0.6 - (i % 53 === 52 ? 1 : 0));
      for (const x of [84, 150, 196])
        for (let j = 0; j < 86; j++)
          for (let a = 0; a < 6; a++) if (x + 30 - j * 0.4 + a < 226) px(x + 30 - j * 0.4 + a, 51 + j, 4.2 - n * 0.5);
      clip = [10, 50, 50, 118];
      city(-90 + (here().narrow || 0), 4, s, T);
      clip = [0, 0, W, 188];
      for (const [x, y, w, h] of [
        [7, 47, 46, 3],
        [7, 118, 46, 3],
        [7, 47, 3, 74],
        [50, 47, 3, 74],
        [29, 47, 2, 74],
      ])
        rect(x, y, w, h, 4.6 - n);
      planks(148, 3 - n * 0.5);
    },
  },
  living: {
    indoors: true,
    draw(s, T) {
      s.lamp = 1;
      room(s, T, 1.6);
    },
  },
  den: {
    indoors: true,
    draw(s, T) {
      s.lamp = 1;
      room(s, T, 1.7, LEFT_WINDOW);
    },
  },
  stage: {
    indoors: true,
    draw(s, T) {
      rect(0, 0, W, 188, (i, j) => 0.8 + j * 0.003);
      rect(26, 40, 188, 108, (i) => 1.5 + 0.5 * Math.sin(i * 0.45), 1);
      for (const x of [0, 208]) cut(() => rect(x, 38, 32, 128, (i) => 1.9 + 0.6 * Math.sin(i * 0.9), 1));
      cut(() => {
        for (let x = 0; x < W; x++) rect(x, 36, 1, 10 + 5 * Math.abs(Math.sin(x * 0.079)), 2.3 + 0.3 * Math.sin(x * 0.6), 1);
      });
      cut(() => rect(0, 150, W, 38, (i, j) => (j < 3 ? 3.2 : j > 28 ? 1.2 : 2.3 - (j % 8 === 7 ? 0.4 : 0)), 3));
      for (let j = 46; j < 182; j++) {
        const w = 6 + (j - 46) * 0.32;
        for (let i = -w; i <= w; i++) V[j * W + Math.round(cl(120 + i, 0, 239))] += 0.7 * (1 - Math.abs(i / w));
      }
    },
  },
  ring: {
    indoors: true,
    draw(s, T) {
      rect(0, 0, W, 188, (i, j) => 0.9 + j * 0.004);
      for (let f = 0; f < 3; f++)
        for (let i = 0; i < 18; i++)
          disc(i * 14 + f * 6, 104 + f * 13 + (Math.sin(T * 4 + i * 2 + f) > 0.8 ? -2 : 0), 6, 1.3 + f * 0.15 + hash(i, f) * 0.5);
      for (const x of [70, 120, 170]) {
        cut(() => rect(x - 10, 44, 20, 5, 5));
        add(x, 60, 60, 1);
      }
      cut(() => rect(8, 158, 224, 30, (i, j) => (j < 18 ? 4.4 - (i % 40 === 0 ? 0.4 : 0) : 2), 0));
      rect(9, 176, 222, 12, 2, 1);
      for (const x of [14, 222]) cut(() => rect(x, 112, 6, 52, 2, x < 99 ? 1 : 0));
      for (const [y, k] of [
        [118, 1],
        [130, 0],
        [142, 1],
      ])
        cut(() => rect(18, y, 206, 2, k ? 2.2 : 5, k));
    },
  },
  mountain: {
    draw(s, T) {
      city(0, 0, s, T, true);
      const n = s.n;
      for (let x = 0; x < W; x++) {
        const a = 74 + Math.abs(((x + 40) % 150) - 75) * 0.75 + 3 * Math.sin(x * 0.4);
        rect(
          x,
          a,
          1,
          150 - a,
          (i, j) => (j < 13 + 4 * Math.sin(x * 0.7) ? 4.8 : (x + 40) % 150 < 75 ? 2.6 : 2) - n * 1.2 - s.r * 0.5,
        );
        const b = 122 + 9 * Math.sin(x * 0.03) + 2 * Math.sin(x * 0.2);
        rect(x, b, 1, 188 - b, (i, j) => 1.7 - n * 0.5 + (hash(x >> 1, j >> 1) > 0.88 ? 0.5 : 0), 4);
      }
      for (const [x, y, h] of [
        [16, 146, 44],
        [42, 142, 32],
        [204, 142, 36],
        [228, 148, 48],
      ])
        pine(x, y, h, 1.7 - n * 0.5);
      for (let x = 0; x < W; x++) rect(x, 164 + Math.round(2 * Math.sin(x * 0.04)), 1, 19, (a, b) => (b < 1 ? 1.6 : 2.8) - n, 3);
    },
  },
  beach: {
    draw(s, T) {
      city(0, 0, s, T, true);
      waterRect(0, 116, W, 40, s, T);
      rect(0, 116, W, 1, 4.6 - s.n);
      for (let x = 0; x < W; x++) {
        const y = 148 + 3 * Math.sin(x * 0.05 + T * 0.8);
        rect(x, y, 1, 3, 5 - s.n);
        rect(x, y + 3, 1, 188 - y, (a, b) => 2.9 - s.n + (hash(x >> 1, b >> 1) > 0.88 ? -0.5 : 0), 3);
      }
      for (const [x, d] of [
        [18, 1],
        [226, -1],
      ])
        cut(() => {
          for (let j = 0; j < 62; j++) rect(x + d * Math.sin(j * 0.03) * 8, 158 - j, 4, 1, j % 6 === 0 ? 1.4 : 2.1, 3);
          for (let k = 0; k < 6; k++)
            for (let i = 0; i < 20; i++)
              rect(
                x + d * 8 + Math.cos(k * 1.05 + 0.2) * i,
                97 + Math.sin(k * 1.05 + 0.2) * i * 0.4 + i * i * 0.03,
                2,
                2,
                1.9,
                4,
              );
        });
    },
  },
  sea: {
    draw(s, T) {
      city(0, 0, s, T, true);
      for (let x = 0; x < W; x++) rect(x, 112 - 7 * Math.max(0, Math.sin(x * 0.021 + 0.6)), 1, 9, 1.9 - s.n * 0.7, 4);
      waterRect(0, 116, W, 72, s, T);
      rect(0, 116, W, 1, 4.6 - s.n);
    },
  },
  under: {
    indoors: true,
    draw(s, T) {
      rect(0, 0, W, 188, (i, j) => 3.3 - j * 0.012 - s.n * 0.8 + 0.25 * Math.sin(i * 0.05 + j * 0.03 + T * 0.6), 5);
      for (let x = 0; x < W; x++) rect(x, 172 + 3 * Math.sin(x * 0.06), 1, 20, 2.6 - s.n * 0.6, 3);
      for (let i = 0; i < 9; i++) {
        const x = [12, 24, 40, 74, 150, 176, 200, 214, 230][i];
        for (let j = 0; j < 18 + (i % 4) * 9; j++)
          rect(x + Math.sin(j * 0.16 + T * 1.4 + i) * 3, 176 - j, 3, 1, i % 3 ? 1.8 : 2.2, i % 3 ? 4 : 1);
      }
      for (let i = 0; i < 7; i++) {
        const v = 9 + hash(i, 4) * 10;
        const x = ((hash(i, 1) * 300 + T * v) % 290) - 25;
        const y = 66 + i * 14 + Math.sin(T * 1.5 + i) * 3;
        cut(() => {
          disc(x, y, 5, (a, b) => (b < 0 ? 2.8 : 2), [1, 3, 4][i % 3], 0.6);
          for (let k = 0; k < 4; k++) rect(x - 6 - k, y - k, 1, k * 2 + 1, 2.2, [1, 3, 4][i % 3]);
        });
        px(x + 3, y - 1, 0);
      }
    },
  },
  snow: {
    draw(s, T) {
      city(0, 0, s, T, true);
      const n = s.n;
      for (let x = 0; x < W; x++) {
        const a = 76 + Math.abs(((x + 70) % 170) - 85) * 0.7 + 3 * Math.sin(x * 0.4);
        rect(x, a, 1, 150 - a, (i, j) => (j < 26 + 5 * Math.sin(x * 0.6) ? 4.8 : 2.8) - n * 1.2);
        rect(x, 116 + x * 0.2, 1, 90, (i, j) => (j < 2 ? 5 : 4.4 - ((x + j * 3) % 23 === 0 ? 0.5 : 0)) - n * 1.3, 5);
      }
      for (let i = 0; i < 5; i++) {
        const x = 270 - ((T * 26 + i * 64) % 320);
        pine(x, 126 + x * 0.2, 26 + (i % 3) * 6, 1.8 - n * 0.5);
      }
      for (let i = 0; i < 30; i++) {
        const u = (T * 0.2 + hash(i, 1)) % 1;
        px(hash(i, 2) * W + Math.sin(T + i) * 5, u * 188, 5);
      }
    },
  },
  rink: {
    indoors: true,
    draw(s, T) {
      const n = s.n;
      rect(0, 0, W, 130, (i, j) => 1.7 + j * 0.006 - n * 0.3);
      for (let f = 0; f < 3; f++) for (let i = 0; i < 18; i++) disc(i * 14 + f * 7, 74 + f * 15, 6, 1.2 + hash(i, f + 5) * 1.4);
      cut(() => rect(0, 118, W, 22, (i, j) => (j < 3 ? 2 : j > 18 ? 2.2 : 5), 0));
      rect(0, 118, W, 3, 2, 1);
      rect(0, 140, W, 48, (i, j) => 4.6 - n * 0.7 - (Math.sin(i * 0.3 + j * 1.7) > 0.93 ? 0.9 : 0), 5);
      rect(0, 152, W, 2, 2.4, 1);
      for (let i = 0; i < 4; i++) add(30 + i * 60, 170, 26, 0.5);
    },
  },
  kitchen: {
    indoors: true,
    draw(s, T) {
      s.lamp = 1;
      room(s, T, 1.9, LEFT_WINDOW);
      for (let j = 0; j < 40; j += 8)
        for (let i = 0; i < 160; i += 12) if (((i / 12 + j / 8) & 1) === 0) rect(80 + i, 98 + j, 11, 7, 3.3 - s.n * 0.6);
      cut(() => rect(86, 52, 60, 30, (i, j) => (i === 30 ? 1.4 : j < 2 ? 3 : 2.3), 3));
      for (const x of [112, 118]) rect(x, 68, 2, 6, 1);
      cut(() => {
        rect(180, 88, 50, 3, 2.6, 3);
        for (const [x, h, k] of [
          [184, 12, 1],
          [194, 9, 4],
          [203, 13, 3],
          [214, 10, 1],
        ])
          rect(x, 88 - h, 7, h, 2.2, k);
      });
    },
  },
  bathroom: {
    indoors: true,
    draw(s, T) {
      s.lamp = 1;
      room(s, T, 2, LEFT_WINDOW);
      rect(0, 118, W, 30, (i, j) => (i % 12 === 0 || j % 10 === 0 ? 3.2 : 4.4) - s.n * 0.5);
      cut(() => rect(0, 115, W, 4, 2.2, 4));
      for (let j = 0; j < 36; j++) for (let i = 0; i < W; i++) if (((i >> 4) + (j >> 3)) % 2) px(i, 152 + j, 4 - s.n * 0.6);
    },
  },
  workshop: {
    indoors: true,
    draw(s, T) {
      s.lamp = 1;
      room(s, T, 1.5, LEFT_WINDOW);
      cut(() => rect(88, 52, 140, 58, (i, j) => (i % 6 === 3 && j % 6 === 3 ? 1.4 : 2.3), 3));
      [98, 112, 124, 138, 152, 168, 184, 200, 214].forEach((x, i) =>
        cut(() => {
          rect(x, 60, 3, 18 + (i % 3) * 7, i % 2 ? 2 : 2.4, i % 2 ? 1 : 3);
          rect(x - 3, 58, 9, 5 + (i % 2) * 3, 4.4);
        }),
      );
    },
  },
  garden: {
    draw(s, T) {
      city(0, -10, s, T);
      const n = s.n;
      for (let x = 0; x < W; x += 12) cut(() => rect(x, 112, 9, 34, (i, j) => (j < 3 ? 4.8 : i < 2 ? 4.6 : 3.9) - n));
      cut(() => rect(0, 122, W, 4, 4.4 - n));
      rect(0, 144, W, 44, (i, j) => 2.1 - n * 0.6 - s.r * 0.3 + (hash(i >> 1, j >> 1) > 0.86 ? 0.6 : 0), 4);
    },
  },
  crag: {
    indoors: true,
    draw(s, T) {
      const n = s.n;
      rect(
        0,
        0,
        W,
        188,
        (i, j) =>
          2.5 - n * 0.4 + 0.5 * Math.sin(i * 0.035 + Math.floor(j / 40)) - ((i + j) % 46 < 1 || (i - j + 400) % 58 < 1 ? 0.5 : 0),
      );
      for (let i = 0; i < 46; i++)
        disc(
          hash(i, 1) * W,
          48 + hash(i, 2) * 122,
          3 + hash(i, 3) * 2,
          2 + hash(i, 5) * 0.8,
          1 + (i % 4 === 1 ? 2 : i % 4 === 2 ? 3 : 0),
          0.8,
        );
      cut(() => rect(0, 172, W, 16, (i, j) => (i % 60 === 0 ? 1.2 : j < 3 ? 2.6 : 2), 1));
    },
  },
  alley: {
    indoors: true,
    draw(s, T) {
      rect(0, 0, W, 120, (i, j) => 1.1 + j * 0.004);
      for (let i = 0; i < 6; i++)
        cut(() => rect(8 + i * 39, 52, 32, 18, i % 2 ? 2 : 2.4, 1 + (i % 4 === 1 ? 2 : i % 4 === 2 ? 3 : 0)));
      cut(() => rect(0, 78, W, 14, 2.2, 1));
      planks(150, 3.1);
      rect(0, 120, W, 30, 0.8);
      for (let i = 0; i < 4; i++) {
        const y = 122 + i * 7;
        rect(0, y, W, 5, 2.6 - i * 0.1, 3);
      }
      add(120, 60, 90, 0.6);
    },
  },
  gallery: {
    indoors: true,
    draw(s, T) {
      rect(0, 0, W, 150, (i, j) => 4.3 - s.n * 0.5 - j * 0.004);
      rect(0, 146, W, 4, 3);
      planks(150, 2.6);
      for (const [x, w, h] of [
        [14, 46, 40],
        [92, 60, 48],
        [184, 42, 40],
      ]) {
        cut(() => rect(x, 56, w, h, (i, j) => (i < 3 || j < 3 || i >= w - 3 || j >= h - 3 ? 2.6 : 4), 3));
        add(x + w / 2, 60, 40, 0.5);
      }
      landscape(17, 59, 40, 34);
      for (let j = 0; j < 42; j++)
        for (let i = 0; i < 54; i++)
          px(
            95 + i,
            59 + j,
            1.4 + 1.3 * Math.sin(Math.hypot(i - 20, j - 18) * 0.6 + T * 0.4),
            Math.hypot(i - 40, j - 12) < 8 ? 3 : 0,
          );
      for (let i = 0; i < 6; i++) rect(188 + (i % 3) * 12, 60 + Math.floor(i / 3) * 16, 11, 15, 2.2, 1 + ((i * 3) % 4));
      for (const x of [70, 122, 174]) cut(() => rect(x, 160, 3, 24, 3, 3));
      for (let x = 72; x < 175; x++) rect(x, 164 + 5 * Math.sin((((x - 72) % 52) / 52) * Math.PI), 1, 2, 2, 1);
    },
  },
  clouds: {
    draw(s, T) {
      city(0, 46, s, T);
    },
  },
};

/* ---------- PROPS: each one knows if it hangs on the wall or stands on the floor ---------- */
const PROPS = {
  plant: (x) => plant(x, FLOOR, 1.4),
  clock: (x, s) => clock(x, 66, s.h),
  lamp(x, s) {
    cut(() => {
      rect(x, 112, 2, 68, 1.4);
      rect(x - 5, 179, 12, 3, 1.4);
      for (let j = 0; j < 14; j++) rect(x - 5 - j * 0.35, 100 + j, 12 + j * 0.7, 1, 3, 3);
    });
    add(x, 120, 60, 0.4 + s.n);
  },
  shelf(x) {
    cut(() => {
      rect(x - 22, 84, 44, 3, 2.4, 3);
      for (let i = 0; i < 7; i++) rect(x - 20 + i * 5, 84 - 9 - (i % 3) * 3, 4, 9 + (i % 3) * 3, 2.2, [1, 3, 4, 0][i % 4]);
    });
  },
  picture(x) {
    frame(x - 17, 60, 34, 26, 3.4, 0);
    disc(x + 5, 69, 4, 3, 3);
    for (let i = 0; i < 30; i++) rect(x - 15 + i, 84 - 7 - 3 * Math.sin(i * 0.4), 1, 7 + 3 * Math.sin(i * 0.4), 2, 4);
  },
  balls(x) {
    cut(() => {
      rect(x - 14, 160, 28, 22, (i, j) => (i % 5 === 0 || j % 5 === 0 ? 3 : 1), 0);
      for (const [a, b, k] of [
        [-8, 158, 1],
        [0, 156, 3],
        [8, 158, 4],
      ])
        disc(x + a, b, 5, 2.4, k);
    });
  },
  mats(x) {
    cut(() => {
      for (let i = 0; i < 3; i++) {
        disc(x - 8 + i * 8, 176, 5, 2.2, [1, 4, 3][i]);
        disc(x - 8 + i * 8, 176, 2, 1.2, [1, 4, 3][i]);
      }
    });
  },
  bench(x) {
    cut(() => {
      rect(x - 20, 166, 40, 4, 2.8, 3);
      rect(x - 17, 170, 3, 12, 1.8, 3);
      rect(x + 14, 170, 3, 12, 1.8, 3);
      rect(x - 8, 158, 14, 8, 2.2, 1);
    });
  },
  speaker(x, s, T) {
    const b = Math.sin(T * 9) > 0 ? 1 : 0;
    cut(() => rect(x - 11, 136, 22, 46, 0.7));
    disc(x, 148, 5 + b, 2.2);
    disc(x, 167, 8 + b, 2.2);
    disc(x, 167, 3, 0.8);
  },
  trophy(x) {
    cut(() => {
      rect(x - 16, 88, 32, 3, 2.4, 3);
      for (const a of [-9, 8]) {
        disc(x + a, 77, 5, 3, 3);
        rect(x + a - 1, 80, 3, 5, 2.4, 3);
        rect(x + a - 4, 85, 9, 3, 1.4);
      }
    });
  },
  board(x) {
    cut(() => rect(x - 27, 56, 54, 38, 2.4, 3));
    rect(x - 24, 59, 48, 32, 1.2, 4);
    for (let i = 0; i < 4; i++) rect(x - 19, 64 + i * 6, 34 - (i % 2) * 12, 1, 3.4, 4);
  },
  tv(x, s, T) {
    cut(() => rect(x - 24, 56, 48, 32, 0.6));
    rect(x - 21, 59, 42, 26, 2 + Math.sin(T * 2) * 0.3, 4);
    disc(x + Math.sin(T * 1.7) * 14, 72 + Math.cos(T * 2.3) * 7, 2, 5);
  },
  candles(x, s, T) {
    cut(() => {
      rect(x - 13, 166, 26, 16, 2.2, 3);
      for (const a of [-8, 0, 7]) {
        rect(x + a, 156 - (a === 0 ? 5 : 0), 4, 10 + (a === 0 ? 5 : 0), 5);
        rect(x + a + 1, 152 - (a === 0 ? 5 : 0) - (Math.sin(T * 8 + a) > 0 ? 1 : 0), 2, 4, 3, 3);
      }
    });
    add(x, 154, 34, 0.9);
  },
  flowers(x) {
    for (let i = 0; i < 9; i++) {
      const a = x - 16 + i * 4;
      const h = 8 + (i % 3) * 4;
      rect(a, 184 - h, 1, h, 1.4, 4);
      cut(() => disc(a, 183 - h, 2, 2.6, i % 3 === 1 ? 3 : 1));
    }
  },
  scoreboard(x, s, T) {
    cut(() => rect(x - 24, 52, 48, 24, 0.5));
    tiny(`${Math.floor(T / 11) % 10}-${Math.floor(T / 17) % 10}`, x - 12, 58, 3, 3, 2);
  },
  trunk(x) {
    cut(() => {
      rect(x - 15, 162, 30, 20, (i, j) => (j === 7 ? 1 : 2.2), 3);
      rect(x - 2, 167, 5, 5, 4);
    });
  },
};

/* ---------- ACTIONS: what you are doing. Each one receives o, the options of the recipe ---------- */
function racketGear(kind) {
  return (x, by) => {
    const hx = x + 11;
    if (kind === 'paddle') {
      line(hx, by + 2, hx + 2, by - 2, 2, 3, 2);
      disc(hx + 3, by - 6, 4, 2, 1);
    } else {
      line(hx, by + 2, hx + 3, by - 5, 2, 3, 2);
      disc(hx + 5, by - 11, 6, (a, b) => (a * a + b * b > 20 ? 2.4 : (a + b) % 2 ? 4.8 : -9), 1, 1.2);
    }
  };
}
function strings(x, by, size, k, T) {
  const w = Math.round(Math.sin(T * 9) * 2);
  line(x + 4, by + 7, x + 6 + size * 2.3, by + 1 - size * 0.4, 1.6, 3, 2);
  rect(x + 5 + size * 2.3, by - 1 - size * 0.4, 5, 4, 1, 3);
  disc(x - 3, by + 10, size, (a, b) => (a + b < -2 ? 2.8 : 2.1), k);
  disc(x + 3, by + 8, size * 0.75, 2.4, k);
  disc(x + 1, by + 9, 2, 0.6, k);
  rect(x - 1, by + 7 + w, 3, 3, 2.2, 2);
}
const landscape = (x, y, w, h) => {
  // the painting on the easel: a sunset over the hills
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++)
      px(
        x + i,
        y + j,
        j > h * 0.62 + 2 * Math.sin(i * 0.5) ? 1.9 : 3.2 - j * 0.05,
        j > h * 0.62 + 2 * Math.sin(i * 0.5) ? 4 : j < h * 0.35 ? 0 : 3,
      );
  disc(x + w * 0.62, y + h * 0.45, 3, 2.4, 1);
};
const ON_TABLE = {
  laptop(x, y, T) {
    cut(() => {
      rect(x, y - 13, 20, 12, 0.7);
      rect(x - 3, y - 2, 24, 2, 3.6);
    });
    for (let i = 0; i < 3; i++) rect(x + 3, y - 11 + i * 3, 5 + ((T * 6 + i * 5) % 10), 1, 3, 1 + i);
  },
  papers(x, y, T) {
    cut(() => rect(x - 4, y - 2, 22, 2, 5));
    line(x + 2 + Math.sin(T * 5) * 3, y - 2, x + 6 + Math.sin(T * 5) * 3, y - 10, 2.4, 3, 2);
  },
  yarn(x, y, T) {
    ballAt(x + 14, y - 5, 5, 2.8, 1);
    line(x + 10, y - 3, x - 4, y - 6, 2.4, 1);
    cut(() => rect(x - 8, y - 9, 10, 9 + Math.round(Math.sin(T * 3)), (i, j) => (j % 3 ? 2.4 : 1.8), 1));
    line(x - 8, y - 11 - Math.sin(T * 8) * 2, x + 3, y - 7, 4.8);
    line(x - 7, y - 6 + Math.sin(T * 8) * 2, x + 4, y - 11, 4.8);
  },
  clay(x, y, T) {
    const w = 6 + Math.sin(T * 0.9) * 1.6;
    cut(() => {
      rect(x - 6, y - 3, 22, 3, 3.4);
      for (let j = 0; j < 14; j++)
        rect(
          x + 5 - w * (0.7 + 0.4 * Math.sin(j * 0.45)),
          y - 3 - j,
          w * 2 * (0.7 + 0.4 * Math.sin(j * 0.45)),
          1,
          2.2 + ((j + Math.floor(T * 12)) % 4 === 0 ? 0.5 : 0),
          3,
        );
    });
  },
  chess(x, y, T) {
    cut(() => rect(x - 8, y - 3, 30, 3, 2.6, 3));
    for (let i = 0; i < 7; i++) {
      const up = i === Math.floor(T / 2) % 7 ? Math.round(arc((T / 2) % 1) * 7) : 0;
      cut(() => {
        rect(x - 6 + i * 4, y - 9 - up, 2, 6, i < 4 ? 5 : 0.8);
        rect(x - 7 + i * 4, y - 5 - up, 4, 2, i < 4 ? 5 : 0.8);
      });
    }
  },
  puzzle(x, y, T) {
    const n = Math.floor(T * 0.8) % 9;
    for (let i = 0; i < 8; i++)
      if (i < n) cut(() => rect(x - 6 + (i % 4) * 7, y - 7 + Math.floor(i / 4) * 4, 6, 3, 2.4, 1 + (i % 4)));
  },
  bricks(x, y, T) {
    const n = 1 + (Math.floor(T * 0.7) % 6);
    for (let i = 0; i < n; i++)
      cut(() => rect(x + (i % 2) * 3, y - 4 - i * 4, 13, 4, (a, b) => (b === 0 ? 3 : 2.2), [1, 3, 4, 0][i % 4]));
  },
  sewing(x, y, T) {
    cut(() => {
      rect(x, y - 16, 20, 5, 1.2);
      rect(x + 14, y - 16, 6, 16, 1.2);
      rect(x, y - 11, 3, 5, 1.6);
      rect(x - 10, y - 2, 30, 2, 2.4, 1);
    });
    rect(x + 1, y - 7 + (Math.sin(T * 24) > 0 ? 2 : 0), 1, 5, 5);
  },
  jewels(x, y, T) {
    for (let i = 0; i < 8; i++) {
      disc(x - 8 + i * 4, y - 3 - arc(i / 7) * 4, 1.6, 2.6, 1 + (i % 4));
      if (Math.sin(T * 4 + i * 2) > 0.8) px(x - 8 + i * 4, y - 6 - arc(i / 7) * 4, 5);
    }
  },
  cards(x, y, T) {
    for (let i = 0; i < 4; i++) {
      const up = i === Math.floor(T) % 4 ? 3 : 0;
      cut(() => rect(x - 8 + i * 8, y - 9 - up, 6, 9, 5));
      rect(x - 6 + i * 8, y - 6 - up, 2, 3, 2, i % 2 ? 1 : 0);
    }
  },
  dice(x, y, T) {
    cut(() => rect(x - 9, y - 2, 34, 2, 2.4, 4));
    for (const a of [-3, 9]) {
      const h = Math.abs(Math.sin(T * 3 + a)) * 6;
      cut(() => rect(x + a, y - 8 - h, 6, 6, 5));
      px(x + a + 2, y - 6 - h, 0);
      px(x + a + 4, y - 4 - h, 0);
    }
    cut(() => rect(x + 19, y - 7, 3, 5, 2, 1));
  },
  microscope(x, y, T) {
    cut(() => {
      rect(x, y - 3, 14, 3, 1);
      line(x + 3, y - 17, x + 8, y - 7, 1.4, 0, 4);
      rect(x + 10, y - 12, 3, 10, 1);
    });
    cut(() => {
      rect(x + 22, y - 9 - Math.sin(T) * 0.5, 5, 9, 2.4, 4);
      rect(x + 23, y - 14, 3, 5, 4.6);
    });
    for (let i = 0; i < 3; i++) px(x + 24 + (i % 2), y - 16 - ((T * 6 + i * 4) % 12), 3, 4);
  },
  cake(x, y, T) {
    cut(() => {
      rect(x - 4, y - 9, 24, 9, (a, b) => (b < 3 ? 5 : 2.6), 0);
      rect(x - 4, y - 9, 24, 3, 2.6, 1);
      rect(x + 1, y - 16, 14, 7, 5);
    });
    for (let i = 0; i < 4; i++) cut(() => disc(x + 2 + i * 4, y - 18, 1.6, 2, 1));
  },
  food(x, y, T) {
    cut(() => {
      rect(x - 6, y - 3, 28, 3, 5);
      disc(x + 8, y - 5, 8, (a, b) => (b < 0 ? 2.6 : 2), 3, 0.5);
      rect(x + 3, y - 9, 10, 2, 2, 4);
    });
    steam(x + 8, y - 11, T, 5);
  },
  drinks(x, y, T) {
    for (const [a, k] of [
      [-4, 1],
      [14, 3],
    ])
      cut(() => {
        rect(x + a, y - 11, 6, 11, (i, j) => (j < 3 ? 4.8 : 2.4), k);
        rect(x + a + 4, y - 15, 1, 5, 1.4, 1);
      });
  },
  coffee(x, y, T) {
    for (const a of [-4, 14]) {
      cut(() => {
        rect(x + a, y - 7, 8, 7, 5);
        rect(x + a + 8, y - 5, 2, 3, 4);
      });
      steam(x + a + 4, y - 9, T + a, 4);
    }
  },
  mics(x, y) {
    for (const a of [-6, 18])
      cut(() => {
        rect(x + a + 1, y - 9, 1, 9, 1.4);
        disc(x + a + 1, y - 12, 3, (i, j) => ((i + j) % 2 ? 1.4 : 0.7));
      });
  },
};
const MEALS = {
  breakfast(x, y, T) {
    cut(() => {
      rect(x - 10, y - 3, 30, 3, 5);
      disc(x, y - 4, 7, 5, 0, 0.35);
      disc(x, y - 5, 3, 3, 3, 0.7);
      rect(x + 9, y - 8, 9, 6, 2.4, 3);
    });
    cut(() => rect(x + 25, y - 13, 8, 13, (i, j) => (j < 3 ? 4.8 : 2.8), 3)); // juice
  },
  lunch(x, y, T) {
    cut(() => {
      for (let j = 0; j < 9; j++) rect(x - 9 + j * 0.8, y - 9 + j, 28 - j * 1.6, 1, 2.3, 1);
      rect(x - 9, y - 10, 28, 2, 3, 3);
    });
    steam(x + 1, y - 13, T, 6);
    steam(x + 10, y - 13, T + 1.3, 6);
    cut(() => {
      rect(x + 26, y - 6, 13, 6, 2.6, 3);
      for (let i = 0; i < 3; i++) rect(x + 26, y - 8 - i * 2, 13, 1, 3, 3); // tortillas
    });
  },
  dinner(x, y, T) {
    cut(() => {
      rect(x - 10, y - 3, 28, 3, 5);
      disc(x + 4, y - 6, 9, (a, b) => (b > 1 ? 1.8 : (a + b + 20) % 4 < 1 ? 3 : 2.3), 1, 0.65); // concha
    });
    cut(() => {
      rect(x + 24, y - 10, 10, 10, 5);
      rect(x + 34, y - 8, 3, 5, 4);
    });
    steam(x + 29, y - 13, T, 5);
  },
  pizza(x, y, T) {
    cut(() => {
      rect(x - 12, y - 3, 40, 3, 4.6);
      disc(x + 8, y - 5, 17, (a, b) => (b > 1 ? 2 : 3), 3, 0.24);
    });
    for (const a of [-4, 4, 13, 19]) disc(x + a, y - 6, 2, 2.2, 1, 0.6);
    steam(x + 8, y - 11, T, 5);
  },
  sushi(x, y, T) {
    cut(() => rect(x - 12, y - 4, 44, 4, 2.2, 3));
    for (let i = 0; i < 5; i++)
      cut(() => {
        rect(x - 9 + i * 8, y - 10, 6, 6, 5);
        rect(x - 9 + i * 8, y - 10, 6, 3, 2.6, i % 2 ? 1 : 3);
      });
  },
  fruit(x, y, T) {
    cut(() => {
      disc(x + 2, y - 9, 6, (a, b) => (a + b < -4 ? 3 : 2.2), 1);
      disc(x + 15, y - 9, 6, (a, b) => (a + b < -4 ? 3 : 2.2), 4);
      for (let j = 0; j < 7; j++) rect(x - 8 + j, y - 7 + j, 34 - j * 2, 1, 4.8);
    });
  },
};
// A glass or cup that goes up to the mouth and gets emptier. k: 0 on its way, 1 drinking
function sip(a, by, k, level) {
  const y = by + 4 - k * 9;
  rect(a + 9, y - 6, 8, 11, 4.8);
  rect(a + 10, y - 5 + (1 - level) * 9, 6, level * 9, 3, 5);
}
// A small child: same head, tiny body and a backpack
function child(x, y, d, T, i) {
  const k = Math.sin(T * 7 + i * 2);
  const hop = Math.round(Math.abs(k) * 2);
  cut(() => {
    rect(x - 4 + k * 2, y - 4, 3, 4, 1.4);
    rect(x + 1 - k * 2, y - 4, 3, 4, 1.4);
    rect(x - 4, y - 12 - hop, 8, 9, 2.4, i ? 4 : 1);
    rect(d > 0 ? x - 8 : x + 4, y - 12 - hop, 4, 8, 3, i ? 1 : 3);
  });
  headAt(x, y - 25 - hop, d, { ...PEOPLE[i + 1], T });
}
const ACTIONS = {
  kids(s, T, o) {
    const { x, d } = patrol(T, 62, 178, 13);
    child(x - d * 24, FLOOR - 5, d, T, 0);
    child(x + d * 24, FLOOR - 1, d, T, 1);
    who(0, {
      x,
      y: FLOOR - 3,
      T: 0.5,
      d,
      pose: 'walk',
      swing: Math.sin(T * 6),
      hands: [
        [13, 6],
        [-13, 6],
      ],
      scarf: s.cold,
    });
  },
  /* ---- every day ---- */
  pill(s, T, o) {
    // take it out of the box, swallow it, and a glass of water
    const u = (T % 7) / 7;
    const up = u < 0.35 ? cl((u - 0.12) / 0.16) : 0;
    const drink = u > 0.45 && u < 0.85 ? cl((u - 0.45) / 0.1) * cl((0.85 - u) / 0.08) : 0;
    const level = 1 - cl((u - 0.52) / 0.3) * 0.8;
    const glass = u > 0.42 && u < 0.92;
    who(0, {
      x: 104,
      y: FLOOR,
      T,
      d: 1,
      hands: glass ? [[8, 4 - drink * 8]] : [[u < 0.12 ? 13 : mix(13, 5, up), u < 0.12 ? -4 : mix(-4, -5, up)]],
      gear: (a, by) => {
        if (glass) sip(a, by, drink, level);
        else if (u < 0.31) {
          const x = a + mix(16, 8, up);
          const y = by - 7;
          rect(x, y, 4, 4, 2.2, 1);
          rect(x + 4, y, 4, 4, 5);
        }
      },
    });
    cut(() => {
      rect(124, 160, 76, 4, 3, 3);
      rect(129, 164, 4, 18, 2, 3);
      rect(191, 164, 4, 18, 1.8, 3);
    });
    // the weekly box, with a letter for each day
    cut(() => rect(134, 150, 45, 10, 4.8));
    const today = (new Date().getDay() + 6) % 7;
    for (let i = 0; i < 7; i++) {
      rect(136 + i * 6, 151, 5, 8, i < today ? 3.6 : i === today ? 3 : 2.4, i === today ? 3 : i < today ? 0 : 5);
      if (i > today || (i === today && u < 0.12)) rect(137 + i * 6, 154, 3, 3, 2.2, 1);
    }
    if (!glass)
      cut(() => {
        rect(186, 149, 8, 11, 4.8);
        rect(187, 151, 6, 8, 3, 5);
      });
  },
  drink(s, T, o) {
    const u = (T % 5) / 5;
    const k = cl((u - 0.15) / 0.12) * cl((0.88 - u) / 0.08);
    const level = 1 - cl((u - 0.25) / 0.5) * 0.9;
    who(0, { x: 108, y: FLOOR, T, d: 1, hands: [[8, 4 - k * 8]], gear: (a, by) => sip(a, by, k, u > 0.94 ? 1 : level) });
    cut(() => {
      rect(134, 160, 76, 4, 3, 3);
      rect(139, 164, 4, 18, 2, 3);
      rect(201, 164, 4, 18, 1.8, 3);
    });
    // a clay-colored tray, the pitcher and two more glasses
    cut(() => {
      rect(150, 134, 20, 26, 4.8);
      line(171, 140, 176, 144, 4.8, 0, 2);
      line(176, 144, 171, 152, 4.8, 0, 2);
    });
    for (let i = 0; i < 18; i++) rect(151 + i, 143 + Math.sin(i * 0.7 + T * 3), 1, 16, 3 + (i % 5 === 0 ? 0.6 : 0), 5);
    for (const [x, y] of [
      [154, 148],
      [162, 146],
    ])
      cut(() => disc(x, y + Math.sin(T * 2 + x), 3, 3, 3)); // lemon slices
    for (const x of [182, 194])
      cut(() => {
        rect(x, 149, 8, 11, 4.8);
        rect(x + 1, 151, 6, 8, 3.2, 5);
      });
    if (k > 0.8)
      for (let i = 0; i < 4; i++) {
        const v = (T * 0.9 + i / 4) % 1;
        cut(() => {
          const x = 92 + Math.cos(i * 1.8) * (14 + v * 10);
          const y = 138 - v * 24;
          px(x, y - 2, 3.4, 5);
          rect(x - 1, y - 1, 3, 3, 3.4, 5);
        });
      }
  },
  eat(s, T, o) {
    const u = (T % 2.8) / 2.8;
    const k = u < 0.5 ? arc(u / 0.5) : 0;
    chair(84, 164, 1);
    who(0, {
      x: 84,
      y: 164,
      T,
      d: 1,
      pose: 'sit',
      hands: [[mix(12, 6, k), mix(5, -5, k)]],
      gear: (a, by) => {
        const x = a + mix(14, 9, k);
        const y = by + mix(4, -7, k);
        if (o.item === 'pizza') {
          for (let i = 0; i < 6; i++) rect(x + i, y - 3 + i * 0.5, 1, 6 - i, i > 4 ? 2 : 3, 3);
          px(x + 2, y - 1, 2.2, 1);
        } else if (o.item === 'fruit') cut(() => disc(x + 3, y - 1, 3, 2.3, 1));
        else if (o.item === 'sushi') {
          line(x, y, x + 8, y - 4, 2, 1);
          line(x, y + 2, x + 8, y - 2, 2, 1);
          if (u < 0.27) rect(x + 7, y - 5, 4, 4, 5);
        } else {
          line(x, y, x + 5, y - 3, 4.8);
          if (u < 0.27) rect(x + 5, y - 5, 3, 3, 2.4, 3);
        }
      },
    });
    if (o.two) {
      chair(168, 164, -1);
      who(1, { x: 168, y: 164, T: T + 1, d: -1, pose: 'sit', hands: [[10, 5]] });
    }
    table(96, 156, 74, o.item === 'breakfast' ? 3 : 1);
    MEALS[o.item || 'lunch'](118, 156, T);
  },
  bath(s, T, o) {
    // only the head shows: you, or the dog
    if (o.pet) {
      dog(146, 153, T, -1, false);
      who(0, {
        x: 92,
        y: FLOOR,
        T,
        d: 1,
        hands: [
          [12, 1 + Math.sin(T * 6) * 3],
          [9, 4 - Math.sin(T * 6) * 3],
        ],
      });
    } else {
      const up = Math.round(Math.sin(T * 1.4));
      headAt(124, 138 + up, 1, { T, sleep: T % 8 > 4 });
      cut(() => {
        for (let i = 0; i < 7; i++) disc(117 + i * 2.4, 138 + up - arc(i / 6) * 4, 3, 5);
      });
    }
    const L = o.pet ? 118 : 104;
    const w = o.pet ? 58 : 84;
    for (let i = 0; i < w; i += 5)
      cut(() => disc(L + 4 + i, 158 - (hash(i, 3) * 4 + Math.sin(T * 1.5 + i)), 5, (a, b) => (a + b < -3 ? 5 : 4.4)));
    cut(() => {
      for (let j = 0; j < 22; j++) rect(L + j * 0.35, 158 + j, w - j * 0.7, 1, (i) => (i < 4 ? 5 : 4.6 - j * 0.03));
      rect(L - 3, 156, w + 6, 4, 5);
      for (const x of [L + 8, L + w - 14]) rect(x, 180, 6, 4, 2.8, 3);
    });
    if (!o.pet)
      cut(() => {
        const x = 164 + Math.sin(T * 0.8) * 8;
        disc(x, 153, 4, 3, 3, 0.7);
        disc(x + 3, 148, 3, 3, 3);
        rect(x + 6, 148, 2, 2, 2.4, 1);
      });
    for (let i = 0; i < 8; i++) {
      const v = (T * 0.25 + hash(i, 1)) % 1;
      const r = 1.5 + hash(i, 5) * 2.5;
      const x = L + hash(i, 2) * w + Math.sin(v * 8 + i) * 6;
      for (let a = 0; a < 14; a++) px(x + Math.cos(a * 0.45) * r, 150 - v * 84 + Math.sin(a * 0.45) * r, 5);
    }
  },
  mirror(s, T, o) {
    // in front of the sink: teeth, skincare or getting ready
    cut(() => rect(126, 58, 58, 52, 2.6, 3));
    rect(129, 61, 52, 46, 3.4 - s.n * 0.5, 5);
    for (let j = 0; j < 46; j++) for (let a = 0; a < 5; a++) if (172 - j * 0.6 + a < 181) px(172 - j * 0.6 + a, 61 + j, 5);
    cut(() => {
      rect(126, 150, 62, 6, 5);
      rect(132, 156, 50, 27, 2.4, 3);
      rect(156, 160, 1, 20, 1.4, 3);
      rect(154, 142, 3, 8, 3.8);
      rect(146, 142, 9, 3, 3.8);
    });
    for (const [x, h, k] of [
      [166, 10, 4],
      [175, 13, 1],
    ])
      cut(() => rect(x, 150 - h, 6, h, 2.3, k));
    const w = Math.sin(T * (o.kind === 'teeth' ? 11 : 3)) * 2;
    who(0, {
      x: 110,
      y: FLOOR,
      T,
      d: 1,
      hands: [[8, -3 + w * 0.4]],
      gear: (a, by, hy) => {
        if (o.kind === 'teeth') {
          rect(a + 5 + w, by - 4, 11, 2, 2.4, 4);
          for (let i = 0; i < 5; i++) disc(a + 5 + (i % 3) * 2, by - 3 + (i >> 1), 1.4, 5);
        } else {
          for (let j = 0; j < 9; j++)
            for (let i = -4; i < 7; i++)
              if (!((j === 2 || j === 3) && (i === 1 || i === 5)) && (i / 6) ** 2 + ((j - 4) / 5) ** 2 < 1)
                px(a + i, hy + 5 + j, 2.8, 4);
          rect(a - 8, hy + 1, 16, 3, 5);
        }
      },
    });
  },
  asleep(s, T, o) {
    home({ ...s, id: o.awake ? 'coffee' : 'sleep' }, T);
  },
  trash(s, T, o) {
    const u = (T % 8) / 8;
    const x = Math.round(mix(40, 142, cl(u / 0.6)));
    const thrown = cl((u - 0.62) / 0.12);
    const back = u > 0.8;
    for (const [q, k] of [
      [170, 4],
      [200, 3],
    ])
      cut(() => {
        for (let j = 0; j < 30; j++) rect(q - 11 + j * 0.1, 153 + j, 23 - j * 0.2, 1, (i) => (i % 6 === 0 ? 1.6 : 2.3), k);
        rect(q - 13, 149 - (q === 170 && u > 0.55 && u < 0.85 ? 6 : 0), 27, 4, 2.8, k);
      });
    const bag = (a, b) =>
      cut(() => {
        disc(a, b, 8, (i, j) => (i + j < -5 ? 2 : 0.9), 0, 1.05);
        rect(a - 2, b - 12, 5, 4, 1.4);
      });
    if (!thrown) bag(x + 15, 173 - (Math.sin(T * 6) > 0 ? 1 : 0));
    who(0, {
      x,
      y: FLOOR,
      T,
      d: 1,
      pose: u < 0.6 ? 'walk' : 'stand',
      hands: thrown
        ? back
          ? [
              [-8, 6],
              [7, 6],
            ]
          : [[13, -4]]
        : [[10, 5]],
    });
    if (thrown > 0 && thrown < 1) bag(mix(158, 170, thrown), 166 - arc(thrown) * 26 - thrown * 10);
    for (let i = 0; i < 3; i++) px(186 + Math.sin(T * 5 + i * 2) * 8, 140 + Math.cos(T * 4 + i) * 6, 0.4);
  },
  /* ---- in the water ---- */
  swim(s, T, o) {
    const y = 156;
    const { x, d } = patrol(T, 44, 196, 17);
    if (o.polo) {
      ballAt(x + d * (22 + Math.sin(T * 2) * 5), y - 4 - Math.abs(Math.sin(T * 3)) * 5, 4, 3, 3);
    }
    const a = T * 4.2;
    const hand = [x + d * Math.cos(a) * 17, y - Math.sin(a) * 13];
    asYou(() =>
      cut(() => {
        rect(x - (d > 0 ? 24 : -4), y - 3, 21, 6, 2, 2); // back
        line(x, y - 1, hand[0], hand[1], 2.2, 2, 4);
      }),
    );
    headAt(x + d * 5, y - 13, d, { helmet: true, ...(LOOK ? {} : { hair: 2.2 }), T });
    cut(() => {
      for (let i = -7; i < 8; i++) rect(x + d * 5 + i, y - 14 + Math.abs(i) * 0.25, 1, 5, 2.2, 1); // cap
    });
    rect(x + d * (d > 0 ? 7 : 11), y - 6, 6, 2, 0.6); // goggles
    waterRect(x - 32, y, 66, 13, s, T);
    for (let i = -28; i < 30; i++) if (hash(i, Math.floor(T * 6)) > 0.5) px(x + i, y, 5);
    splash(x - d * 26, y, T);
    if (Math.sin(a) < 0) splash(hand[0], y, T, 3);
    if (o.group)
      for (const [q, i] of [
        [48, 1],
        [188, 2],
      ]) {
        const up = Math.round(Math.sin(T * 2.5 + i) * 2);
        cut(() => {
          line(q, 143, q - 12, 132 - up * 2, 2.2, 2, 3);
          line(q, 143, q + 10, 132 + up * 2, 2.2, 2, 3);
        });
        headAt(q, 132 + up, i > 1 ? -1 : 1, PEOPLE[i]);
        waterRect(q - 16, 144, 32, 8, s, T);
      }
  },
  dive(s, T, o) {
    const { x, d } = patrol(T, 70, 172, 11);
    const y = 112 + Math.round(Math.sin(T * 0.9) * 6);
    const k = Math.round(Math.sin(T * 5) * 4);
    cut(() => {
      rect(x - (d > 0 ? 20 : -2), y - 3, 19, 8, 1.2);
      if (!o.free) rect(x - (d > 0 ? 17 : -3), y - 10, 15, 6, 2.6, 3); // tank
      for (const q of [-1, 1]) {
        line(x - d * 19, y + 1, x - d * 32, y + 1 + q * k, 1, 0, 3);
        line(x - d * 32, y + 1 + q * k, x - d * 40, y + q * k * 1.5, 2.4, 3, 3); // fins
      }
      line(x + d * 2, y + 3, x + d * 14, y + 8 + k * 0.5, 1.2, 0, 3);
    });
    headAt(x + d * 7, y - 8, d, { T });
    cut(() => rect(x + d * (d > 0 ? 8 : 15), y - 3, 8, 5, 4.6)); // mask
    for (let i = 0; i < 8; i++) {
      const u = (T * 0.5 + i / 8) % 1;
      const r = 1 + (i % 3);
      for (let a = 0; a < 10; a++)
        px(x + d * 14 + Math.sin(u * 9 + i) * 4 + Math.cos(a * 0.63) * r, y - 6 - u * 74 + Math.sin(a * 0.63) * r, 5);
    }
  },
  paddle(s, T, o) {
    const y = 158 + Math.round(Math.sin(T * 1.3) * 1.6);
    const { x, d } = patrol(T, 70, 170, 9);
    const a = Math.sin(T * 2.6);
    const kind = o.kind || 'kayak';
    if (kind === 'sail')
      cut(() => {
        rect(x, y - 78, 2, 74, 2, 3);
        for (let j = 0; j < 62; j++) {
          rect(x + (d > 0 ? 3 : -3 - j * 0.45), y - 76 + j, j * 0.45, 1, j % 16 === 0 ? 4 : 5);
          rect(x - (d > 0 ? 2 + j * 0.28 : -4), y - 70 + j * 0.9, j * 0.28, 1, 2.2, 1);
        }
      });
    if (kind === 'sup') {
      cut(() => rect(x - 30, y - 1, 60, 4, 2.6, 3));
      who(0, {
        x,
        y,
        T,
        d,
        scarf: s.cold,
        hands: [
          [6, 2 + a],
          [8, 9 + a],
        ],
        gear: (q, by) => line(q + 8, by - 6 + a, q + 12, by + 30, 2, 3, 2),
      });
    } else {
      who(0, {
        x: x - d * 4,
        y: y - 2,
        T: 0.5,
        d,
        pose: 'sit',
        scarf: s.cold,
        hands:
          kind === 'sail'
            ? [[10, 5]]
            : [
                [9, 4 + a * 2],
                [6, 7 - a * 2],
              ],
        gear:
          kind === 'sail'
            ? null
            : (q, by) => {
                line(q + 8 - 22, by + 6 - a * 13, q + 8 + 22, by + 6 + a * 13, 2, 3, 2);
                for (const e of [-1, 1]) rect(q + 8 + e * 22 - 3, by + 3 + e * a * 13, 7, 6, 2.2, 1);
              },
      });
      cut(() => {
        const L = kind === 'kayak' ? 36 : 42;
        for (let i = -L; i <= L; i++) {
          const t = Math.abs(i / L) ** 3 * 6;
          rect(x + i, y - 2 - t, 1, 9 - t * 0.4, (q, j) => (j < 2 ? 3 : 2.1), kind === 'kayak' ? 1 : 3);
        }
      });
    }
    waterRect(x - 52, y + 3, 104, 10, s, T);
    for (let i = -44; i < 46; i++) if ((i + Math.floor(T * 7)) % 7 < 3) px(x + i, y + 3, 5);
  },
  surf(s, T, o) {
    const x = 116 + Math.round(Math.sin(T * 0.9) * 16);
    const lift = Math.sin(T * 1.7) * 3;
    const top = (i) => 160 - 26 * Math.exp(-(((i - 96) / 74) ** 2)) + 2 * Math.sin(i * 0.08 + T * 3);
    if (o.kind === 'kite')
      cut(() => {
        const kx = 176 + Math.sin(T * 0.8) * 12;
        for (let i = -20; i <= 20; i++)
          rect(kx + i, 58 + i * i * 0.03, 1, 8 - Math.abs(i) * 0.2, i % 8 < 4 ? 2.2 : 3, i % 8 < 4 ? 1 : 3);
        line(kx - 16, 66, x + 10, 128, 4.6);
        line(kx + 16, 66, x + 12, 128, 4.6);
      });
    if (!o.flat)
      for (let i = 0; i < W; i++) {
        const y = top(i);
        for (let j = y; j < 188; j++) px(i, j, water(i, j, s, T) - 0.35 + (j < y + 3 ? 2 : 0), 5);
      }
    const y = Math.round((o.flat ? 160 : top(x) + 7) + lift);
    if (o.kind === 'wind')
      cut(() => {
        for (let j = 0; j < 52; j++)
          rect(x + 10 + j * 0.1, y - 58 + j, 4 + arc(j / 60) * 24, 1, j % 13 === 0 ? 1.4 : 2.4, j % 26 < 13 ? 1 : 3);
      });
    if (o.kind === 'wake') line(x + 12, y - 16, 240, 128, 4.8);
    cut(() => {
      for (let i = -24; i <= 24; i++) rect(x + i, y - 1 - Math.max(0, i - 14) * 0.35, 1, 3, i % 12 === 0 ? 2 : 2.8, 3);
    });
    who(0, {
      x,
      y,
      T: 1,
      d: 1,
      legs: [
        [-13, 7],
        [9, 7],
      ],
      hands: o.kind
        ? [[11, 1]]
        : [
            [13, -1 + Math.sin(T * 3) * 2],
            [-15, 1 - Math.sin(T * 3) * 2],
          ],
    });
    for (let i = 0; i < 26; i++) {
      const u = (T * 1.4 + hash(i, 1)) % 1;
      rect(x - 24 - u * 40 * hash(i, 2), y - arc(u) * 12 * hash(i, 3), 2, 2, 5);
    }
  },
  fish(s, T, o) {
    cut(() => {
      rect(0, 156, 118, 7, (i, j) => (i % 16 === 0 ? 1.4 : j < 2 ? 3 : 2.3), 3);
      for (const x of [16, 60, 104]) rect(x, 163, 6, 25, 1.7, 3);
    });
    const bite = T % 9 > 6.6;
    const tug = bite ? Math.round(Math.sin(T * 22) * 1.5) : 0;
    cut(() => {
      rect(40, 146, 16, 10, 2.2, 1);
      rect(39, 144, 18, 3, 4.6);
    });
    who(0, { x: 96, y: 155, T, d: 1, pose: 'sit', swing: 1, scarf: s.cold, hands: [[8, 4 + tug]] });
    line(106, 148 + tug, 150, 112 + tug * 2, 2, 3, 2);
    line(150, 112 + tug * 2, 166, 168, 4.8);
    ballAt(166, 168 + (bite ? 3 + tug : Math.sin(T * 2) * 1.5), 3, 2.6, 1);
    if (bite) splash(166, 170, T, 7);
  },
  /* ---- moving around ---- */
  run(s, T, o) {
    const v = o.walk ? 13 : 32;
    const people = o.group ? [2, 1, 0] : [0];
    people.forEach((i, q) => {
      const { x, d } = patrol(T + (people.length - 1 - q) * 1.1, 40, 200, v);
      const w = T * (o.walk ? 6 : 11) + i;
      const k = Math.sin(w);
      const dog = o.with === 'stroller' || o.with === 'poles';
      who(i, {
        x,
        y: FLOOR - (i ? 6 : 0) - (o.walk ? 0 : Math.round(Math.abs(Math.cos(w)) * 2)),
        T: 0.5,
        d,
        scarf: s.cold,
        legs: o.walk
          ? null
          : [
              [-2 - k * 8, 7 - Math.max(0, -Math.cos(w)) * 4],
              [k * 8, 7 - Math.max(0, Math.cos(w)) * 4],
            ],
        pose: 'walk',
        hands: dog
          ? [[9, 6]]
          : o.walk
            ? null
            : [
                [k * 7, 5],
                [-k * 7, 5],
              ],
        ...(o.walk ? { T: T + i } : {}),
        gear: (a, by) => {
          if (o.with === 'pack') {
            rect(a - 12, by, 7, 12, 2.2, 1);
            rect(a - 12, by - 3, 7, 3, 2.8, 4);
          }
          if (o.with === 'poles') for (const e of [0, 1]) line(a + 10 - e * 14, by + 5, a + 14 - e * 14 + k * 4, by + 20, 1.4);
          if (o.with === 'stroller') {
            line(a + 11, by + 7, a + 18, by + 12, 1.2, 0, 2);
            rect(a + 16, by + 6, 16, 9, 2.2, 1);
            disc(a + 24, by + 6, 8, (m, r) => (r < 0 && m > -3 ? 2.8 : -9), 1);
            disc(a + 19, by + 19, 3, 0.8);
            disc(a + 29, by + 19, 3, 0.8);
          }
          if (o.with === 'bib') rect(a - 1, by + 3, 6, 5, 5);
          if (o.with === 'medal') disc(a + 2, by + 6, 2, 3, 3);
          if (o.with === 'camera') {
            rect(a + 2, by + 4, 7, 5, 0.8);
            px(a + 5, by + 6, 4.6);
          }
        },
      });
    });
  },
  bike(s, T, o) {
    const still = o.still;
    const { x, d } = still ? { x: 116, d: 1 } : patrol(T, 48, 192, o.moto ? 46 : 34);
    const a = T * (o.moto ? 0 : 7);
    const y = FLOOR;
    const hip = y - 22;
    const pedal = (q) => [2 + Math.cos(a + q) * 5, 15 + Math.sin(a + q) * 4];
    who(0, {
      helmet: true,
      x: x - d * 3,
      y: hip + 10,
      T: 0.5,
      d,
      legs: [pedal(Math.PI), pedal(0)],
      hands: [[12, 5]],
      scarf: s.cold,
      gear: (q, by, hy) => {
        for (let i = -8; i < 8; i++) rect(q + i, hy - 1 + Math.abs(i) * 0.35, 1, 5, 2.2, o.moto ? 0 : 1); // helmet
      },
    });
    flip = d < 0 ? x : null;
    cut(() => {
      for (const w of still ? [16] : [-17, 17]) {
        disc(
          x + w,
          y - 8,
          o.moto ? 9 : 10,
          (i, j) => (i * i + j * j > (o.moto ? 40 : 66) ? 0.6 : o.moto ? 3 : still ? 2.4 : -9),
          0,
        );
        if (!o.moto)
          for (let i = 0; i < 4; i++)
            line(x + w, y - 8, x + w + Math.cos(a * 0.8 + i * 1.57) * 8, y - 8 + Math.sin(a * 0.8 + i * 1.57) * 8, 3.8);
      }
      if (o.moto) {
        rect(x - 13, y - 20, 24, 9, 2.2, 1);
        rect(x - 15, y - 22, 14, 4, 0.8);
      } else {
        line(x - 17, y - 8, x - 2, y - 7, 2.2, 4, 2);
        line(x - 2, y - 7, x - 7, y - 21, 2.2, 4, 2);
        line(x - 7, y - 19, x + 11, y - 21, 2.2, 4, 2);
        line(x - 2, y - 7, x + 11, y - 21, 2.2, 4, 2);
        rect(x - 11, y - 23, 9, 2, 0.8);
      }
      line(x + 17, y - 8, x + 11, y - 26, 2.6, 0, 2);
      rect(x + 9, y - 28, 6, 2, 0.8);
      if (still) rect(x - 24, y - 2, 52, 3, 1.4);
    });
    flip = null;
  },
  skate(s, T, o) {
    const kind = o.kind || 'board';
    const { x, d } = patrol(T, 46, 194, 36);
    const t = T % 4;
    const hop = kind === 'board' && t < 0.8 ? Math.round(arc(t / 0.8) * 20) : 0;
    const push = Math.sin(T * 4);
    const y = FLOOR - 5 - hop;
    who(0, {
      x,
      y,
      T: 0.5,
      d,
      scarf: s.cold,
      legs:
        kind === 'board' || kind === 'scooter'
          ? [
              [-9, 7],
              [6, 7],
            ]
          : [
              [-6 - push * 7, 6 - Math.abs(push) * 2],
              [2 + push * 3, 7],
            ],
      hands:
        kind === 'scooter'
          ? [[12, 4]]
          : kind === 'hockey'
            ? [
                [9, 7],
                [6, 9],
              ]
            : [
                [12, 2 + push * 3],
                [-13, 3 - push * 3],
              ],
      gear: (q, by) => {
        if (kind === 'hockey') {
          line(q + 7, by + 5, q + 20, by + 24, 2.4, 3, 2);
          rect(q + 18, by + 24, 9, 3, 2.4, 3);
        }
        if (kind === 'scooter') line(q + 13, by + 4, q + 16, by + 24, 2.6, 0, 2);
        if (kind === 'ice') rect(q - 5, by - 1, 11, 3, 2, 1);
      },
    });
    cut(() => {
      if (kind === 'board' || kind === 'scooter') {
        rect(x - 14, y, 30, 2, 2, 1);
        for (const a of [-10, 9]) disc(x + a, y + 4, 2, 4.8);
      } else
        for (const a of [-7 - push * 7, 2 + push * 3])
          kind === 'roller'
            ? [0, 3, 6].forEach((e) => disc(x + d * (a + e), y + 3, 1.4, 2, 1))
            : rect(x + d * a - (d > 0 ? 1 : 6), y + 1, 9, 1, 5);
    });
    if (kind === 'hockey') {
      cut(() => disc(x + d * 28, FLOOR, 3, 0.5, 0, 0.5));
    }
  },
  slide(s, T, o) {
    const sway = Math.sin(T * 1.8);
    const x = 116 + Math.round(sway * 22);
    const y = Math.round(116 + x * 0.2 + 22);
    const kind = o.kind || 'ski';
    cut(() => {
      if (kind === 'sled') {
        rect(x - 17, y - 5, 34, 3, 2.6, 3);
        line(x - 17, y + 1, x + 19, y + 6, 2, 1, 2);
      } else
        for (const q of kind === 'board' ? [0] : [-4, 2])
          line(x - 20, y - 3 + q * 0.6, x + 22, y + 5 + q * 0.6, 2, kind === 'board' ? 4 : 1, 2);
    });
    who(0, {
      helmet: true,
      x,
      y: y + (kind === 'sled' ? -5 : 2),
      T: 0.5,
      d: 1,
      pose: kind === 'sled' ? 'sit' : 'stand',
      legs:
        kind === 'sled'
          ? null
          : [
              [-9, 5],
              [6, 8],
            ],
      scarf: true,
      hands:
        kind === 'ski'
          ? [
              [11, 6 + sway * 2],
              [-9, 7 - sway * 2],
            ]
          : [
              [13, 1],
              [-13, 3],
            ],
      gear: (q, by, hy) => {
        if (kind === 'ski') for (const e of [12, -8]) line(q + e, by + 7, q + e - 5, by + 25, 1.4);
        for (let i = -8; i < 8; i++) rect(q + i, hy - 2 + Math.abs(i) * 0.35, 1, 5, 2.2, 4);
        rect(q + 1, hy + 6, 7, 3, 0.8);
      },
    });
    for (let i = 0; i < 24; i++) {
      const u = (T * 1.6 + hash(i, 1)) % 1;
      rect(x - 18 - u * 34, y + 2 - u * 6 - arc(u) * 10 * hash(i, 2), 2, 2, 5);
    }
  },
  ride(s, T, o) {
    const { x, d } = patrol(T, 62, 178, 30);
    const g = T * 8;
    const y = FLOOR - Math.round(Math.abs(Math.sin(g * 0.5)) * 3);
    flip = d < 0 ? x : null;
    cut(() => {
      for (const [a, q] of [
        [-17, 0],
        [-12, 1.6],
        [11, 3.1],
        [16, 4.4],
      ]) {
        const k = Math.sin(g + q) * 7;
        line(x + a, y - 16, x + a + k * 0.5, y - 8, 1.8, 3, 3);
        line(x + a + k * 0.5, y - 8, x + a + k, FLOOR - 1, 1.5, 3, 3);
      }
      disc(x, y - 21, 20, (i, j) => (j < -3 ? 2.4 : 1.9), 3, 0.45);
      for (let i = 0; i < 16; i++) rect(x + 13 + i * 0.7, y - 26 - i, 9 - i * 0.15, 3, 2.2, 3);
      rect(x + 22, y - 45, 15, 8, 2.3, 3);
      rect(x + 33, y - 42, 7, 6, 2, 3);
      rect(x + 22, y - 49, 3, 5, 2, 3);
      for (let i = 0; i < 15; i++) rect(x + 11 + i * 0.7, y - 28 - i, 3, 4, 0.8, 3);
      for (let i = 0; i < 17; i++) rect(x - 21 - i * 0.6, y - 25 + i + Math.sin(T * 5 + i * 0.3) * 1.5, 3, 2, 0.8, 3);
      rect(x - 8, y - 32, 15, 5, 2, 1);
    });
    px(x + 31, y - 42, 0);
    flip = null;
    who(0, { x: x - d * 1, y: y - 31, T: 0.5, d, pose: 'sit', scarf: s.cold, hands: [[11, 5]] });
  },
  jump(s, T, o) {
    const u = (T * (o.tramp ? 0.9 : 1.9)) % 1;
    const up = Math.round(arc(u) * (o.tramp ? 44 : 9));
    if (o.tramp) {
      const dip = u < 0.08 || u > 0.92 ? 4 : 0;
      cut(() => {
        for (let i = -44; i <= 44; i++)
          rect(120 + i, 168 + dip * (1 - (i / 44) ** 2), 1, 4, Math.abs(i) > 38 ? 2.2 : 0.8, Math.abs(i) > 38 ? 1 : 0);
        for (const a of [-40, -14, 14, 38]) rect(120 + a, 172, 3, 12, 3.4);
      });
    }
    const a = T * 1.9 * 6.283;
    const rope = (front) => {
      if (o.tramp || Math.cos(a) > 0 !== front) return;
      for (let i = -20; i <= 20; i++) px(120 + i, 160 - up * 0.4 + Math.sin(a) * 34 * Math.sqrt(1 - (i / 20.5) ** 2), 2.6, 1);
    };
    rope(false);
    who(0, {
      x: 120,
      y: (o.tramp ? 168 : FLOOR) - up,
      T: 0.5,
      d: 1,
      legs: o.tramp
        ? [
            [-6 - up * 0.12, 7],
            [3 + up * 0.12, 7],
          ]
        : null,
      hands: o.tramp
        ? [
            [11, 6 - up * 0.3],
            [-13, 6 - up * 0.3],
          ]
        : [
            [12, 8],
            [-14, 8],
          ],
    });
    rope(true);
  },
  climb(s, T, o) {
    const u = (T % 9) / 9;
    const k = u < 0.8 ? u / 0.8 : 1 - (u - 0.8) / 0.2;
    const step = u < 0.8 ? Math.sin(T * 4) : 0;
    const y = Math.round(mix(172, 116, k));
    const x = 120 + Math.round(Math.sin(k * 5) * 12);
    if (!o.boulder) line(x, y - 22, 120, 0, 2.6, 3, 2);
    who(0, {
      x,
      y,
      T: 0.5,
      d: 1,
      legs: [
        [-9, 4 + step * 3],
        [6, 4 - step * 3],
      ],
      hands: [
        [9, -9 + step * 4],
        [-11, -9 - step * 4],
      ],
      gear: (a, by) => (o.boulder ? null : rect(a - 5, by + 10, 11, 2, 2, 1)),
    });
    if (!o.boulder) {
      who(1, { x: 186, y: 174, T, d: -1, hands: [[7, 0 + step]] });
      line(178, 153, 122, 0, 2.6, 3);
    }
  },
  fly(s, T, o) {
    const x = 116 + Math.round(Math.sin(T * 0.5) * 34);
    const y = 142 + Math.round(Math.sin(T * 0.8) * 5);
    const kind = o.kind || 'glider';
    if (kind === 'balloon') {
      cut(() => {
        for (let j = 0; j < 62; j++) {
          const w = j < 40 ? Math.sqrt(1 - ((j - 28) / 29) ** 2) * 27 || 0 : 24 - (j - 40) * 0.75;
          rect(x - w, 50 + j, w * 2, 1, (i) => (Math.floor((i / (w * 2)) * 6) % 2 ? 2.2 : 3), Math.floor(j / 13) % 2 ? 1 : 3);
        }
        for (const a of [-8, 7]) rect(x + a, 111, 1, 14, 1);
      });
      who(0, { x: x + 1, y: 142, T, d: 1, hands: [[11, -6 + Math.sin(T * 5) * 2]] });
      cut(() => rect(x - 12, 126, 25, 17, (i, j) => ((i + (j >> 2) * 3) % 6 < 1 || j % 4 === 0 ? 1.8 : 2.7), 3));
      return;
    }
    cut(() => {
      for (let i = -38; i <= 38; i++)
        rect(
          x + i,
          58 + i * i * 0.014,
          1,
          11 - Math.abs(i) * 0.12,
          Math.floor((i + 40) / 11) % 2 ? 2.2 : 3,
          Math.floor((i + 40) / 11) % 2 ? 1 : 3,
        );
    });
    for (const a of [-32, -12, 12, 32]) line(x + a, 68 + a * a * 0.014, x + a * 0.12, y - 22, 4.8);
    who(0, { x, y, T: 0.5, d: 1, pose: 'sit', swing: 1, height: 3, hold: 'up' });
  },
  /* ---- balls and rackets ---- */
  rally(s, T, o) {
    const g = o.gear || 'racket';
    const beach = o.sand;
    const u = (T * (o.slow ? 0.55 : 0.8)) % 2;
    const k = u < 1 ? u : 2 - u;
    const v = u % 1;
    const high = o.high ?? 26;
    const x = mix(72, 168, k);
    const y = 150 - arc(v) * high;
    const hitA = u < 0.14 || u > 1.86;
    const hitB = Math.abs(u - 1) < 0.14;
    if (o.table) {
      cut(() => {
        rect(84, 158, 72, 4, 2.2, 4);
        rect(92, 162, 3, 20, 1.4);
        rect(145, 162, 3, 20, 1.4);
        rect(119, 150, 2, 8, 5);
      });
      rect(84, 158, 72, 1, 5);
    } else if (g !== 'disc' && !o.wall && o.net !== 'none') {
      const top = o.net === 'high' ? 124 : 158;
      cut(() => {
        rect(118, top, 3, FLOOR - top, 1.6);
        rect(114, top, 11, 3, 5);
      });
      for (let j = top + 4; j < FLOOR - (o.net === 'high' ? 26 : 2); j += 4) rect(114, j, 11, 1, 4);
    }
    const up = g === 'hands';
    const player = (i, px0, d, hit) =>
      who(i, {
        x: px0,
        y: FLOOR - (hit && up ? 4 : 0),
        T,
        d,
        hold: up && hit ? 'up' : '',
        hands: up ? (hit ? null : [[9, 6]]) : [[10, hit ? -2 : 5]],
        gear: up || g === 'disc' ? null : (a, by) => racketGear(g)(a, by + (hit ? -5 : 2)),
      });
    player(0, 58, 1, hitA);
    if (o.wall) {
      // squash and frontón: both play against the wall
      player(1, 96, 1, hitB);
      cut(() => rect(214, 84, 26, 100, 4.4));
      rect(214, 132, 26, 2, 2, 1);
    } else player(1, 182, -1, hitB);
    const bx = o.wall ? mix(72, 210, k) : x;
    if (g === 'shuttle') {
      cut(() => {
        disc(x, y, 2, 2, 1);
        for (let i = 0; i < 5; i++) rect(x - (u < 1 ? 3 + i : -3 - i), y - i * 0.6 - 1, 1, 3 + i, 5);
      });
    } else if (o.ball === 'oval')
      cut(() => {
        disc(x, y, 6, (a, b) => (a + b < -2 ? 2.4 : 1.7), 3, 0.62);
        rect(x - 2, y - 2, 5, 1, 5);
      });
    else if (g === 'disc') cut(() => disc(x, y - 6, 6, (a, b) => (b < 0 ? 3 : 2), 1, 0.35));
    else ballAt(bx, y, o.ball === 'big' ? 5 : 2.4, o.ball === 'big' ? 5 : 3.4, o.ball === 'big' ? 0 : 3);
  },
  hoop(s, T, o) {
    const u = (T % 3.2) / 3.2;
    const shot = cl((u - 0.3) / 0.34);
    const drop = cl((u - 0.64) / 0.24);
    const hop = u > 0.24 && u < 0.42 ? Math.round(arc((u - 0.24) / 0.18) * 9) : 0;
    cut(() => {
      rect(222, 60, 4, 124, 1.4);
      rect(210, 62, 3, 30, 5);
      rect(213, 74, 10, 3, 1.4);
      rect(192, 88, 19, 3, 2, 1);
    });
    for (let j = 0; j < 14; j++)
      for (const a of [0, 6, 12]) px(193 + a + j * 0.35, 91 + j + (drop > 0 && drop < 0.4 ? Math.sin(j) : 0), 5);
    who(1, {
      x: 150,
      y: FLOOR - 4,
      T: T + 1,
      d: -1,
      hands: [
        [8, -5 + Math.sin(T * 3) * 2],
        [-9, -4],
      ],
    });
    who(0, {
      x: 84,
      y: FLOOR - hop,
      T: 0.5,
      d: 1,
      hold: u > 0.24 && u < 0.55 ? 'up' : '',
      hands: u > 0.24 && u < 0.55 ? null : [[9, 6 + Math.abs(Math.sin(T * 8)) * 3]],
    });
    let x = 97,
      y = u < 0.24 ? 168 - Math.abs(Math.sin(T * 8)) * -8 : 146 - hop;
    if (u >= 0.3) {
      x = mix(92, 201, shot);
      y = mix(138, 88, shot) - arc(shot) * 36;
    }
    if (drop > 0) y = mix(88, 176, drop * drop);
    if (u > 0.9) x = mix(201, 97, (u - 0.9) / 0.1);
    if (u > 0.9) y = 172;
    cut(() => disc(x, y, 5, (a, b) => (a === 0 || b === 0 ? 1.4 : a + b < -2 ? 3 : 2.3), 3));
  },
  bat(s, T, o) {
    const u = (T % 3) / 3;
    const coming = cl(u / 0.4);
    const gone = cl((u - 0.4) / 0.4);
    const w = u < 0.34 ? 0 : cl((u - 0.34) / 0.12);
    const ang = mix(-2.3, 0.5, w) * (u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1) + (u > 0.85 ? -2.3 * ((u - 0.85) / 0.15) : 0);
    who(1, { x: 196, y: FLOOR - 10, T, d: -1, hands: [[u < 0.1 ? 10 : 4, u < 0.1 ? -4 : 7]] });
    who(0, {
      helmet: true,
      x: 66,
      y: FLOOR,
      T: 0.5,
      d: 1,
      legs: [
        [-8, 7],
        [6, 7],
      ],
      hands: [[9, 3]],
      gear: (a, by, hy) => {
        for (let i = 0; i < 21; i++)
          rect(a + 11 + Math.cos(ang) * i, by + 3 + Math.sin(ang) * i, i > 9 ? 4 : 2, i > 9 ? 4 : 2, 2.4, 3);
        for (let i = -8; i < 8; i++) rect(a + i, hy - 1 + Math.abs(i) * 0.3, 1, 4, 2.2, 1);
        rect(a + 6, hy + 3, 7, 2, 2.2, 1);
      },
    });
    if (gone < 1) {
      const x = gone > 0 ? mix(88, 250, gone) : mix(186, 88, coming);
      const y = gone > 0 ? 156 - gone * 96 + gone * gone * 20 : 152 - arc(coming) * 6;
      ballAt(x, y, 2.6, 5);
    }
    if (gone > 0 && gone < 0.8) cut(() => tiny('BAM', 100, 122 - gone * 10, 3, 3, 2));
  },
  golf(s, T, o) {
    const u = (T % 4.4) / 4.4;
    const w = u < 0.3 ? -cl(u / 0.3) * 2.4 : mix(-2.4, 1.9, cl((u - 0.3) / 0.08));
    const fly = cl((u - 0.36) / 0.4);
    cut(() => {
      rect(200, 118, 2, 50, 4.6);
      for (let j = 0; j < 12; j++) rect(202, 118 + j, 15 - Math.abs(j - 6) * 2 + Math.sin(T * 5), 1, 2.2, 1);
    });
    disc(200, 169, 8, 0.8, 4, 0.3);
    who(0, {
      x: 74,
      y: FLOOR,
      T: 0.5,
      d: 1,
      hands: [[8, 7]],
      gear: (a, by) => {
        const g = 1.35 - w * 0.75;
        line(a + 9, by + 8, a + 9 + Math.cos(g) * 20, by + 8 + Math.sin(g) * 16, 4.4, 0, 2);
        rect(a + 8 + Math.cos(g) * 20, by + 7 + Math.sin(g) * 16, 5, 3, 1);
      },
    });
    if (fly < 1) ballAt(mix(90, 199, fly), FLOOR - 2 - arc(fly) * 78 - fly * 11, 2, 5);
  },
  throw(s, T, o) {
    const kind = o.kind || 'arrow';
    const u = (T % 3.4) / 3.4;
    const go = cl((u - 0.35) / (kind === 'bowl' ? 0.35 : 0.14));
    if (kind === 'bowl') {
      who(0, {
        x: 62,
        y: FLOOR,
        T: 0.5,
        d: 1,
        legs: [
          [-13, 7],
          [6, 7],
        ],
        hands: [[u < 0.35 ? -8 + u * 50 : 12, u < 0.35 ? 9 : 2]],
      });
      const hit = go >= 1 ? cl((u - 0.7) / 0.12) : 0;
      for (let i = 0; i < 6; i++)
        cut(() => {
          const x = 198 + (i % 3) * 7 + (i > 2 ? 4 : 0) + hit * (i * 4 - 6);
          const y = 179 - (i > 2 ? 4 : 0) - arc(hit) * (8 + i * 3) + hit * 6;
          if (hit < 1) {
            rect(x, y - 13, 4, 14, 5);
            rect(x, y - 10, 4, 2, 2, 1);
          }
        });
      if (u < 0.35) ballAt(62 - 5 + u * 50, 168, 5, 2, 1);
      else if (go < 1 || hit < 0.6) ballAt(mix(76, 200, go), 176, 5, 2, 1);
      if (hit > 0) cut(() => tiny('STRIKE', 88, 100, 3, 3, 2));
      return;
    }
    const y = 154;
    cut(() => {
      rect(196, 118, 4, 66, 1.8, 3);
      disc(198, 146, 18, (a, b) => 1, 0);
    });
    for (const [r, v, k] of [
      [17, 5, 0],
      [13, 2, 1],
      [9, 5, 0],
      [5, 2, 1],
      [2, 3, 3],
    ])
      disc(198, 146, r, v, k);
    if (kind === 'arrow') {
      who(0, {
        x: 62,
        y: FLOOR,
        T: 0.5,
        d: 1,
        hands: [
          [12, 1],
          [u < 0.35 ? 4 - u * 24 : 8, 1],
        ],
        gear: (a, by) => {
          for (let i = -15; i <= 15; i++) rect(a + 17 - i * i * 0.035, by + 2 + i, 2, 1, 2, 3);
          const p = u < 0.35 ? a + 6 - u * 24 : a + 9;
          line(a + 9, by - 13, p, by + 2, 5);
          line(a + 9, by + 17, p, by + 2, 5);
          if (u < 0.35) line(p, by + 2, a + 20, by + 2, 4.8);
        },
      });
    } else who(0, { x: 62, y: FLOOR, T: 0.5, d: 1, hands: [[u < 0.35 ? 2 + u * 10 : 12, -3]] });
    if (go > 0) {
      const x = mix(84, 192, go);
      const h = mix(y, 146, go) - arc(go) * 5;
      line(x - (kind === 'dart' ? 7 : 15), h, x, h, kind === 'dart' ? 2 : 4.8, kind === 'dart' ? 1 : 0);
      rect(x - (kind === 'dart' ? 9 : 17), h - 2, 3, 5, 2, 1);
    }
  },
  /* ---- fighting and stretching ---- */
  fight(s, T, o) {
    const kind = o.kind || 'box';
    const u = (T * 1.5) % 2;
    const hit = arc(cl((u % 1) / 0.45)) || 0;
    const left = u < 1;
    const kick = o.kicks && Math.floor(T / 1.4) % 3 === 2 ? arc((T / 1.4) % 1) : 0;
    const gi = kind === 'karate' ? { tv: 5, tk: 0, leg: 5 } : {};
    const glove = (a, by) => {
      if (kind !== 'box') return;
      disc(a + 9 + (left ? hit * 13 : 0), by + 3, 4, 2.2, 1);
      disc(a + 6 + (left ? 0 : hit * 15), by + 6, 4, 2.4, 1);
    };
    const floorY = o.ring ? 172 : FLOOR;
    const me = {
      helmet: o.mask,
      x: o.bag ? 116 : 96,
      y: floorY - (Math.sin(T * 7) > 0 ? 1 : 0),
      T: 0.5,
      d: 1,
      ...gi,
      legs: kick
        ? [
            [-4, 7],
            [4 + kick * 14, 7 - kick * 11],
          ]
        : [
            [-8, 7],
            [5, 7],
          ],
      hands: [
        [7 + (left ? hit * 13 : 0), 2],
        [4 + (left ? 0 : hit * 15), 5],
      ],
      gear: (a, by, hy) => {
        glove(a, by);
        if (kind === 'karate') rect(a - 5, by + 9, 11, 2, 0.6);
        if (o.mask) mask(a, hy, 1);
        if (kind === 'fence') line(a + 14 + (left ? hit * 13 : 0), by + 3, a + 38 + (left ? hit * 13 : 0), by - 1, 5);
      },
    };
    if (o.bag) {
      const sw = Math.sin(T * 4) * (1 + hit * 3);
      line(150, 30, 150 + sw, 100, 3.4);
      cut(() => {
        for (let j = 0; j < 56; j++) rect(140 + sw * (0.6 + j / 90), 100 + j, 21, 1, j % 22 < 3 ? 5 : 2, j % 22 < 3 ? 0 : 1);
      });
      who(0, me);
    } else {
      const back = hit > 0.7 ? 3 : 0;
      who(2, {
        ...me,
        ...PEOPLE[2],
        ...gi,
        x: 150 + back,
        d: -1,
        legs: [
          [-8, 7],
          [5, 7],
        ],
        hands: [
          [8, 1],
          [5, 4],
        ],
        gear: (a, by, hy) =>
          kind === 'fence'
            ? line(a + 14, by + 2, a + 36, by - 6, 5)
            : o.mask
              ? mask(a, hy, 4)
              : kind === 'box'
                ? (disc(a + 10, by + 2, 4, 2.2, 3), disc(a + 7, by + 5, 4, 2.4, 3))
                : rect(a - 5, by + 9, 11, 2, 2, 1),
      });
      who(0, me);
    }
    if (hit > 0.85)
      for (let i = 0; i < 5; i++) rect((o.bag ? 138 : 134) + Math.cos(i * 1.25) * 7, 146 + Math.sin(i * 1.25) * 7, 2, 2, 3, 3);
  },
  yoga(s, T, o) {
    const mat = (x, k) => cut(() => rect(x - 28, FLOOR - 1, 56, 4, 2.2, k));
    const poses = o.sit ? [2] : o.floor ? [2, 3] : [0, 1, 2];
    const pose = poses[Math.floor(T / 5) % poses.length];
    const b = Math.sin(T * 1.3);
    const one = (i, x, y) => {
      mat(x, i ? 1 : 4);
      const base = { x, y: y - 1, T: 0.5, d: 1, leg: 1.2 };
      if (pose === 0)
        who(i, {
          ...base,
          legs: [
            [-3, 7],
            [3, 1],
          ],
          hold: 'up',
          height: 3,
        });
      if (pose === 1)
        who(i, {
          ...base,
          y: y + 1,
          legs: [
            [-17, 5],
            [11, 5],
          ],
          hands: [
            [16, 2],
            [-18, 2],
          ],
        });
      if (pose === 2)
        who(i, {
          ...base,
          y: y + 6 - Math.round(b > 0 ? 1 : 0),
          sleep: 1,
          legs: [
            [-11, 1],
            [6, 1],
          ],
          hands: [
            [9, 9],
            [-11, 9],
          ],
        });
      if (pose === 3)
        who(i, {
          ...base,
          y: y + 6,
          legs: [
            [8, -2 - Math.round(b * 3)],
            [15, -5 - Math.round(b * 3)],
          ],
          hands: [[13, 4]],
        });
    };
    if (o.group) one(1, 176, FLOOR - 3);
    if (o.group) one(2, 50, FLOOR - 3);
    one(0, 114, FLOOR);
    if (o.ball) ballAt(164, FLOOR - 11, 11, 3, 1);
    if (pose === 2 && o.sit)
      for (let i = 0; i < 3; i++) {
        const r = 20 + ((T * 9 + i * 12) % 36);
        for (let a = 0; a < 40; a++)
          if ((a + i) % 2) px(114 + Math.cos(a * 0.157) * r, 156 + Math.sin(a * 0.157) * r * 0.7, 4.8 - r * 0.05);
      }
  },
  gymnast(s, T, o) {
    const a = T * 2.1;
    const x = 120 + Math.cos(a) * 26;
    const y = 104 + Math.abs(Math.sin(a * 0.5)) * 8;
    cut(() => {
      rect(66, 84, 3, 100, 2.6);
      rect(172, 84, 3, 100, 2.6);
      rect(64, 84, 113, 2, 4.8);
    });
    who(0, {
      x: Math.round(x * 0.35 + 78),
      y: Math.round(y + 24),
      T: 0.5,
      d: 1,
      legs: [
        [-4 + Math.cos(a) * 9, 7 - Math.abs(Math.cos(a)) * 3],
        [2 + Math.cos(a) * 9, 7 - Math.abs(Math.cos(a)) * 3],
      ],
      hold: 'up',
      height: Math.round(y - 100) + 0,
    });
    cut(() => rect(86, FLOOR - 3, 70, 7, 2.2, 1));
  },
  /* ---- music, art and dancing ---- */
  play(s, T, o) {
    const kind = o.kind || 'guitar';
    if (kind === 'drums') {
      who(0, { x: 120, y: FLOOR - 8, T: T * 4, d: 1, hold: 'up' });
      if (o.group) {
        who(1, { x: 48, y: FLOOR, T, d: 1, gear: (a, by) => strings(a, by, 6, 1, T) });
        who(2, { x: 196, y: FLOOR, T, d: -1, hands: [[9, 0]], gear: (a, by) => disc(a + 13, by - 3, 3, 1) });
      }
      cut(() => {
        for (const x of [94, 146]) {
          rect(x, 164, 1, 18, 3);
          disc(x, 162, 8, (a, b) => (b < -3 ? 4.8 : 2), 1, 0.7);
        }
        for (const x of [80, 160]) {
          rect(x, 146, 1, 36, 3);
          disc(x, 145 + (Math.sin(T * 9 + x) > 0.5 ? 1 : 0), 9, 3, 3, 0.25);
        }
        disc(120, 171, 12, (a, b) => (a * a + b * b < 80 ? 4.8 : 2), 1);
      });
      return notes(166, 136, T);
    }
    if (kind === 'piano') {
      chair(98, 166, 1);
      who(0, {
        x: 98,
        y: 166,
        T,
        d: 1,
        pose: 'sit',
        hands: [
          [13, 5 + Math.round(Math.sin(T * 7))],
          [11, 5 - Math.round(Math.sin(T * 7))],
        ],
      });
      cut(() => {
        rect(124, 128, 42, 54, (a, b) => (b < 3 ? 2 : 1.2), 3);
        rect(108, 158, 18, 4, 5);
        rect(112, 162, 14, 5, 1.2, 3);
        rect(114, 167, 3, 15, 1, 3);
        rect(128, 134, 20, 14, 5);
      });
      for (let i = 0; i < 6; i++) rect(109 + i * 3, 158, 1, 2, 0.4);
      for (let i = 0; i < 4; i++) rect(130, 136 + i * 3, 16, 1, 2);
      return notes(150, 122, T, 4);
    }
    if (kind === 'sing') {
      who(0, {
        x: 116,
        y: FLOOR,
        T,
        d: 1,
        hands: [
          [9, 0],
          [-12 + Math.sin(T * 2) * 3, 1],
        ],
      });
      cut(() => {
        rect(130, 144, 1, 38, 3.4);
        rect(125, 181, 11, 2, 1.4);
        disc(130, 141, 3, (a, b) => ((a + b) % 2 ? 1.6 : 0.8));
      });
      if (o.group) {
        who(1, { x: 74, y: FLOOR - 4, T: T + 1, d: 1, hands: [[8, 4]] });
        who(2, { x: 170, y: FLOOR - 4, T: T + 2, d: -1, hands: [[8, 4]] });
      }
      if (o.jokes) {
        for (let i = 0; i < 8; i++)
          backOfHead(
            14 + i * 31,
            181 + (i % 2) * 3 - (T % 4 > 2.4 ? Math.round(Math.abs(Math.sin(T * 12 + i)) * 2) : 0),
            0.6 + (i % 3) * 0.3,
            0.9,
            0,
          );
        if (T % 4 > 2.4)
          for (const [x, y] of [
            [44, 128],
            [176, 122],
          ])
            cut(() => tiny('JAJA', x, y - (T % 4) * 3, 3, 3, 2));
        return;
      }
      return notes(134, 132, T, 4);
    }
    const x = 112;
    cut(() => {
      rect(x - 9, FLOOR - 13, 18, 3, 2.4, 3);
      for (const a of [-7, 5]) rect(x + a, FLOOR - 10, 2, 11, 1.6, 3);
    });
    const size = { ukulele: 4.5, violin: 4, bass: 7, guitar: 6.5 }[kind] || 6;
    who(0, {
      x,
      y: FLOOR - 13,
      T,
      d: 1,
      pose: 'sit',
      gear: (a, by) => {
        if (kind === 'violin') {
          const w = Math.sin(T * 3) * 8;
          line(a + 6, by, a + 18, by - 3, 1.4, 3, 2);
          disc(a + 5, by, 4, 2, 1, 0.7);
          line(a + 2 + w, by + 9, a + 12 + w * 0.3, by - 9, 4.6);
          rect(a + 1 + w, by + 8, 3, 3, 2.2, 2);
        } else if (kind === 'flute' || kind === 'trumpet' || kind === 'sax') {
          line(
            a + 7,
            by - 4,
            a + 22,
            by + (kind === 'sax' ? 9 : -2),
            kind === 'flute' ? 4.6 : 2.8,
            kind === 'flute' ? 0 : 3,
            kind === 'flute' ? 2 : 3,
          );
          if (kind !== 'flute') disc(a + 24, by + (kind === 'sax' ? 5 : -1), 5, 3, 3);
          rect(a + 13, by - 1 + (Math.sin(T * 8) > 0 ? 1 : 0), 3, 3, 2.2, 2);
        } else strings(a, by, size, kind === 'bass' ? 1 : 3, T);
      },
    });
    notes(142, 140, T);
  },
  paint(s, T, o) {
    const u = (T % 12) / 12;
    const rows = Math.floor(cl(u * 1.25) * 30);
    cut(() => {
      line(140, 128, 130, 184, 2, 3, 3);
      line(166, 128, 176, 184, 2, 3, 3);
      rect(134, 160, 40, 3, 2.6, 3);
      rect(135, 124, 38, 36, 5);
    });
    clip = [138, 127, 170, 127 + rows];
    landscape(138, 127, 32, 30);
    clip = [0, 0, W, 188];
    who(0, {
      helmet: o.beret,
      x: 112,
      y: FLOOR,
      T,
      d: 1,
      hands: [
        [11, cl(127 + rows - 160, -9, 6) + Math.sin(T * 5) * 2],
        [-10, 7],
      ],
      gear: (a, by, hy) => {
        const h = cl(127 + rows - 160, -9, 6) + Math.sin(T * 5) * 2;
        line(a + 14, by + h, a + 23, by + h - 3, 2.4, 3, 2);
        disc(a - 11, by + 9, 6, 2.8, 3, 0.7);
        for (const [q, k] of [
          [-14, 1],
          [-11, 4],
          [-8, 0],
        ])
          rect(a + q, by + 7, 2, 2, 2.2, k);
        if (o.beret) disc(a - 1, hy, 9, 2, 1, 0.4);
      },
    });
  },
  dance(s, T, o) {
    const kind = o.kind || 'solo';
    const a = Math.sin(T * 4);
    if (kind === 'couple') {
      const x = 118 + Math.round(Math.sin(T * 0.9) * 18);
      const hop = Math.round(Math.abs(a) * 2);
      who(1, {
        x: x + 17,
        y: FLOOR - hop,
        T: 0.5,
        d: -1,
        hands: [
          [8, -5],
          [6, 4],
        ],
        legs: [
          [-5 + a * 5, 7],
          [2 + a * 5, 7],
        ],
      });
      cut(() => {
        for (let j = 0; j < 9; j++) rect(x + 17 - 5 - j * 0.6 + a * 2, FLOOR - hop - 13 + j, 11 + j * 1.2, 1, 2.3, 1);
      });
      who(0, {
        x,
        y: FLOOR - hop,
        T: 0.5,
        d: 1,
        hands: [
          [8, -5],
          [7, 5],
        ],
        legs: [
          [-5 - a * 5, 7],
          [2 - a * 5, 7],
        ],
      });
    } else if (kind === 'ballet') {
      const spin = Math.floor(T * 1.2) % 2 ? 1 : -1;
      const one = (i, x, y) => {
        who(i, {
          x,
          y,
          T: 0.5,
          d: spin,
          leg: 4.4,
          legs: [
            [-1, 7],
            [4, 0],
          ],
          hold: 'up',
          height: 3,
        });
        cut(() => {
          for (let j = 0; j < 5; j++) rect(x - 9 - j, y - 13 + j, 19 + j * 2, 1, 2.8 - j * 0.1, i ? 0 : 1);
        });
      };
      one(1, 74, FLOOR - 5);
      one(2, 170, FLOOR - 5);
      one(0, 122, FLOOR);
    } else {
      const one = (i, x, y) =>
        who(i, {
          x,
          y: y - Math.round(Math.abs(a) * 3),
          T: 0.5,
          d: 1,
          legs: [
            [-6 - a * 4, 7],
            [3 - a * 4, 7],
          ],
          hands: [
            [12, 1 - a * 8],
            [-13, 1 + a * 8],
          ],
        });
      one(1, 74, FLOOR - 5);
      one(2, 170, FLOOR - 5);
      one(0, 122, FLOOR);
    }
    notes(196, 120, T);
    notes(30, 126, T + 2, 2);
  },
  photo(s, T, o) {
    const flashing = !o.film && T % 3 < 0.12;
    if (o.film) {
      cut(() => {
        for (const q of [98, 108, 118]) line(108, 154, q, 183, 1.2, 0, 2);
        rect(98, 143, 20, 12, 0.7);
        rect(118, 146, 6, 6, 1.6);
      });
      if (T % 1 < 0.6) cut(() => disc(103, 138, 2, 2.2, 1));
      cut(() => tiny('REC', 108, 136, T % 1 < 0.6 ? 2.2 : 4, 1));
      who(1, { x: 80, y: FLOOR, T, d: 1, hands: [[11, -1]] });
      who(0, {
        x: 172,
        y: FLOOR,
        T: T + 1,
        d: -1,
        hands: [
          [10, -2 + Math.sin(T * 4) * 5],
          [-10, 1 - Math.sin(T * 3) * 4],
        ],
      });
      return;
    }
    who(0, {
      x: 84,
      y: FLOOR,
      T,
      d: 1,
      scarf: s.cold,
      hands: [
        [8, -3],
        [6, -1],
      ],
      gear: (a, by) => {
        rect(a + 6, by - 8, 12, 8, 0.7);
        rect(a + 9, by - 10, 5, 2, 0.7);
        disc(a + 18, by - 4, 3, 3);
      },
    });
    who(1, {
      x: 162,
      y: FLOOR,
      T: T + 1,
      d: -1,
      hold: Math.floor(T / 3) % 2 ? 'up' : '',
      hands: Math.floor(T / 3) % 2 ? null : [[-8, 7]],
    });
    if (flashing) add(104, 152, 70, 3);
  },
  /* ---- sitting down ---- */
  table(s, T, o) {
    const two = o.two;
    const item = ON_TABLE[o.item || 'papers'];
    chair(two ? 82 : 92, 164, 1);
    who(0, {
      x: two ? 82 : 92,
      y: 164,
      T,
      d: 1,
      pose: 'sit',
      hands: [
        [10, 5 + Math.round(Math.sin(T * 3))],
        [8, 6 - Math.round(Math.sin(T * 3))],
      ],
    });
    if (two) {
      chair(162, 164, -1);
      who(o.old ? 3 : 1, { x: 162, y: 164, T: T + 1.4, d: -1, pose: 'sit', hands: [[10, 5 + Math.round(Math.sin(T * 2 + 1))]] });
    }
    if (o.group) {
      who(2, { x: 108, y: 157, T: T + 2, d: 1, pose: 'sit', hands: [[7, 5]] });
      who(3, { x: 137, y: 157, T: T + 3, d: -1, pose: 'sit', hands: [[7, 5]] });
    }
    table(two ? 94 : 102, 156, two ? 56 : 66, 0, 3, 27);
    item(two ? 114 : 118, 156, T);
  },
  talk(s, T, o) {
    const seat = (x, d, k) =>
      cut(() => {
        rect(x - (d > 0 ? 14 : -3), 134, 12, 44, 2, k);
        rect(x - 14, 162, 29, 15, (a, b) => (b < 3 ? 2.7 : 2), k);
        for (const a of [-12, 10]) rect(x + a, 177, 3, 5, 1.4, 3);
      });
    seat(76, 1, 4);
    seat(168, -1, 1);
    const mine = Math.floor(T / 3) % 2 === 0;
    who(0, { x: 78, y: 163, T, d: 1, pose: 'sit', hands: mine ? [[9, 3 + Math.sin(T * 5) * 2]] : [[7, 7]] });
    who(o.pro ? 3 : 1, {
      x: 166,
      y: 163,
      T: T + 1,
      d: -1,
      pose: 'sit',
      hands: [[8, 5]],
      gear: o.pro
        ? (a, by) => {
            rect(a + 6, by + 1, 9, 11, 2.4, 3);
            rect(a + 7, by + 2, 7, 9, 5);
          }
        : null,
    });
    cut(() => {
      rect(110, 164, 24, 3, 3, 3);
      rect(120, 167, 4, 15, 2, 3);
    });
    if (o.mics) ON_TABLE.mics(116, 164);
    else if (o.pet) dog(122, 164, T, 1, false);
    else if (o.pro) plant(122, 163, 0.5);
    else ON_TABLE.coffee(114, 164, T);
    if (T % 3 > 0.3) bubble(mine ? 90 : 128, 112, o.word ? (mine ? o.word : 'YES') : '');
  },
  game(s, T, o) {
    cut(() => {
      rect(34, 134, 14, 44, 2, 1);
      rect(38, 160, 66, 17, (a, b) => (b < 3 ? 2.7 : 2.1), 1);
      for (const x of [40, 98]) rect(x, 177, 4, 5, 1.4, 3);
    });
    const jump = Math.sin(T * 1.3) > 0.8 ? 1 : 0;
    const cheers = o.watch && !o.series && jump;
    const seats = o.two ? [0, 1] : [0];
    seats.forEach((i) =>
      who(i, {
        x: 62 + i * 27,
        y: 161 - jump,
        T: T + i,
        d: 1,
        pose: 'sit',
        hold: cheers ? 'up' : '',
        hands: cheers ? null : [[9, 6 + (Math.sin(T * 13 + i) > 0 ? 1 : 0)]],
        gear: o.watch ? null : (a, by) => rect(a + 8, by + 4, 9, 5, 0.8),
      }),
    );
    cut(() => {
      rect(150, 166, 74, 16, (a, b) => (a === 36 ? 1.2 : 2.2), 3);
      rect(156, 116, 62, 46, 0.6);
      rect(180, 162, 14, 4, 1);
    });
    clip = [159, 119, 215, 159];
    if (o.series) {
      // a scene in the rain, with someone who has a secret
      rect(159, 119, 56, 40, (a, b) => 1 + b * 0.03);
      for (let i = 0; i < 7; i++)
        rect(160 + i * 8, 128 + ((i * 7) % 11), 7, 40, (a, b) => (a % 3 === 1 && b % 4 === 1 ? 4 : 0.7));
      for (let i = 0; i < 12; i++)
        line(
          160 + ((i * 11 + T * 9) % 56),
          119 + ((T * 60 + i * 13) % 40),
          159 + ((i * 11 + T * 9) % 56),
          124 + ((T * 60 + i * 13) % 40),
          3,
        );
      const close = Math.floor(T / 3) % 2;
      disc(187, close ? 141 : 146, close ? 9 : 4, 2.2, 2);
      rect(close ? 177 : 182, close ? 130 : 141, close ? 21 : 11, close ? 6 : 3, 0.4);
      rect(close ? 175 : 183, close ? 150 : 150, close ? 25 : 9, 12, 2, 1);
    } else if (o.watch) {
      rect(159, 119, 56, 40, (a, b) => (Math.floor(a / 8) % 2 ? 2.2 : 1.8), 4);
      rect(187, 119, 1, 40, 4.8);
      for (let i = 0; i < 6; i++) rect(166 + ((i * 17 + T * (4 + i)) % 44), 126 + i * 5, 3, 5, 2.2, i % 2 ? 1 : 3);
      disc(187 + Math.sin(T * 2) * 20, 140 + Math.cos(T * 1.4) * 12, 1.6, 5);
    } else {
      rect(159, 119, 56, 40, 1.6);
      rect(159, 151, 56, 8, 2, 4);
      for (let i = 0; i < 3; i++) rect(215 - ((T * 22 + i * 30) % 80), 143, 7, 8, 2.2, 3);
      const h = Math.abs(Math.sin(T * 2.6)) * 14;
      rect(172, 144 - h, 6, 7, 2.2, 1);
      for (let i = 0; i < 4; i++) rect(215 - ((T * 22 + i * 21) % 70), 128 + (i % 2) * 6, 3, 3, 3, 3);
    }
    clip = [0, 0, W, 188];
    add(188, 138, 40, 0.6);
  },
  lie(s, T, o) {
    // on a table while someone takes care of you
    cut(() => {
      rect(74, 160, 86, 6, 5);
      rect(78, 166, 78, 4, 2.2, o.k ?? 4);
      rect(84, 170, 4, 12, 2, 3);
      rect(146, 170, 4, 12, 2, 3);
      rect(76, 155, 16, 6, 4.6);
    });
    cut(() => {
      rect(94, 150, 40, 10, (a, b) => (b < 2 ? 2.8 : 2.1), yourCloth());
      rect(o.towel ? 108 : 134, 150, o.towel ? 44 : 20, 10, o.towel ? 5 : 1.7);
      rect(152, 147, 5, 10, 4.5);
    });
    cut(() => lyingHead(80, 143));
    const w = Math.round(Math.sin(T * 3) * 4);
    who(3, {
      x: 128 + w,
      y: 156,
      T,
      d: -1,
      tall: 0,
      coat: o.doctor,
      hands: [
        [8, 5],
        [4, 6],
      ],
    });
    cut(() => rect(94, 153, 42, 7, (a, b) => 2.1, 3));
    if (o.needles) for (let i = 0; i < 7; i++) line(100 + i * 5, 153, 101 + i * 5, 146, 5);
    if (o.blood) {
      cut(() => {
        rect(176, 110, 2, 72, 3.4);
        rect(172, 110, 12, 2, 3.4);
        rect(178, 114, 9, 14, (a, b) => (b > 9 - ((T * 0.6) % 8) ? 2 : 4.8), 1);
      });
      line(182, 128, 134, 156, 2, 1);
    }
  },
  camp(s, T, o) {
    cut(() => {
      for (let j = 0; j < 46; j++) rect(178 - j * 0.75, 136 + j, j * 1.5 + 1, 1, (a) => (a < j * 0.75 ? 2.6 : 2), 3);
      for (let j = 0; j < 34; j++) rect(178 - j * 0.3, 148 + j, j * 0.6, 1, 0.8, 3);
    });
    cut(() => rect(64, 172, 28, 7, 2, 3));
    who(0, { x: 80, y: 171, T, d: 1, pose: 'sit', scarf: s.cold || s.n > 0.5, hands: [[9, 4]] });
    line(91, 162, 116, 158, 2, 3, 2);
    cut(() => rect(114, 155, 6, 5, 5));
    cut(() => {
      line(112, 180, 134, 175, 1.8, 3, 3);
      line(112, 175, 134, 180, 1.6, 3, 3);
    });
    for (let i = 0; i < 34; i++) {
      const u = (T * 1.5 + hash(i, 1)) % 1;
      const x = 123 + (hash(i, 2) - 0.5) * 17 * (1 - u);
      rect(x, 175 - u * 22, 3, 3, u < 0.4 ? 3 : 2.2, u < 0.4 ? 3 : 1);
    }
    add(123, 166, 66, 0.8 + s.n);
  },
  /* ---- standing jobs ---- */
  cook(s, T, o) {
    if (o.grill) {
      who(1, { x: 186, y: FLOOR - 5, T: T + 1, d: -1, hold: 'cup' });
      who(2, { x: 214, y: FLOOR - 2, T: T + 2, d: -1, hold: 'taco' });
      cut(() => {
        for (const x of [116, 146]) line(131, 160, x, 183, 1.4, 0, 2);
        disc(131, 156, 21, (i, j) => (j > 0 ? 1.3 - i * 0.02 : -9), 0, 0.75);
        rect(109, 153, 45, 3, 3);
      });
      for (let i = 0; i < 4; i++)
        cut(() => disc(116 + i * 10, 151 - (Math.floor(T) % 4 === i ? Math.round(arc(T % 1) * 9) : 0), 4, 2, i % 2 ? 1 : 3, 0.5));
      for (let i = 0; i < 26; i++) {
        const u = (T * 0.35 + hash(i, 1)) % 1;
        disc(120 + hash(i, 2) * 24 + Math.sin(u * 6 + i) * 6 + u * 12, 146 - u * 62, 1 + u * 2.4, 4.4 - u);
      }
      add(131, 158, 34, 0.5);
      who(0, {
        x: 92,
        y: FLOOR,
        T,
        d: 1,
        hands: [[11, 1 + Math.sin(T * 3) * 2]],
        gear: (a, by) => {
          rect(a - 5, by + 3, 12, 11, 2.2, 1);
          line(a + 14, by + 2 + Math.sin(T * 3) * 2, a + 27, by - 1 + Math.sin(T * 3) * 3, 3.6, 0, 2);
        },
      });
      return;
    }
    const u = (T * 0.45) % 1;
    const toss = u < 0.4 ? arc(u / 0.4) : 0;
    cut(() => {
      rect(124, 150, 100, 32, (a, b) => (b < 4 ? 4.8 : a === 48 ? 1.4 : 2.3), 0);
      rect(128, 156, 40, 24, 1.2);
      rect(132, 162, 32, 14, 2 + Math.sin(T * 6) * 0.2, 3);
    });
    for (let i = 0; i < 6; i++) rect(132 + i * 4, 149 - (Math.sin(T * 12 + i) > 0 ? 2 : 1), 2, 2, 3, 3);
    if (o.oven) {
      cut(() => {
        rect(180, 138, 34, 12, 2.4, 3);
        for (let i = 0; i < 4; i++) disc(184 + i * 8, 137, 4, 2.4, 3, 0.7);
      });
      steam(196, 131, T, 6);
    } else {
      cut(() => {
        rect(186, 132, 24, 18, (a) => (a < 4 ? 3 : 2), 1);
        rect(183, 135, 30, 3, 1.4, 1);
      });
      steam(194, 129, T, 7);
      steam(202, 129, T + 1, 6);
    }
    who(0, {
      helmet: o.hat,
      x: 106,
      y: FLOOR,
      T,
      d: 1,
      hands: [[12, 1 - Math.round(toss * 3)]],
      gear: (a, by, hy) => {
        rect(a - 5, by + 3, 12, 11, 5);
        if (o.hat) {
          rect(a - 7, hy - 5, 14, 6, 5);
          disc(a, hy - 8, 8, 5, 0, 0.7);
        }
      },
    });
    const py = 145 - Math.round(toss * 3);
    cut(() => {
      rect(120, py, 14, 2, 0.8);
      rect(132, py - 1, 22, 4, 0.8);
    });
    cut(() => disc(143, py - 2 - toss * 34, 8 - Math.abs(Math.sin(toss * 6)) * 3, 2.6, 3, 0.4));
  },
  build(s, T, o) {
    const u = (T * 1.4) % 1;
    const hit = u < 0.25;
    const kind = o.kind || 'hammer';
    cut(() => {
      rect(122, 158, 92, 5, 2.9, 3);
      rect(128, 163, 5, 19, 1.9, 3);
      rect(202, 163, 5, 19, 1.7, 3);
    });
    if (o.item === 'house')
      cut(() => {
        rect(158, 136, 30, 22, 2.6, 3);
        for (let j = 0; j < 13; j++) rect(173 - j * 1.5, 124 + j, j * 3, 1, 2, 1);
        disc(173, 148, 4, 0.8, 3);
      });
    else if (o.item === 'machine')
      cut(() => {
        rect(154, 136, 38, 22, 1.4);
        disc(166, 147, 6, 3);
        rect(178, 141, 10, 4, 2.2, 4);
      });
    else cut(() => rect(148, 152, 52, 6, 2.6, 3));
    who(0, {
      x: 108,
      y: FLOOR,
      T: 0.5,
      d: 1,
      hands: [
        [12, kind === 'saw' ? 4 : hit ? 5 : -5],
        [10, 7],
      ],
      gear: (a, by) => {
        const w = kind === 'saw' ? Math.sin(T * 9) * 5 : 0;
        if (kind === 'hammer') {
          line(a + 14, by + (hit ? 5 : -5), a + 26, by + (hit ? 3 : -13), 2.4, 3, 2);
          rect(a + 24, by + (hit ? 1 : -17), 5, 8, 3.4);
        } else if (kind === 'saw') {
          for (let i = 0; i < 24; i++) rect(a + 14 + i + w, by + 1 + i * 0.1, 1, 6 - i * 0.12, 4.4);
          rect(a + 10 + w, by + 1, 6, 6, 2, 1);
        } else {
          rect(a + 12, by - 1, 13, 6, 2.4, 3);
          rect(a + 14, by + 5, 4, 7, 2.4, 3);
          rect(a + 25, by + 1, 8 + (Math.sin(T * 30) > 0 ? 1 : 0), 2, 4.4);
        }
        rect(a - 5, by + 9, 11, 2, 1.4, 3);
      },
    });
    if (hit || kind !== 'hammer')
      for (let i = 0; i < 5; i++)
        rect(146 + hash(i, Math.floor(T * 9)) * 14, 150 - hash(i, Math.floor(T * 9) + 5) * 12, 2, 2, 3, 3);
  },
  present(s, T, o) {
    cut(() => rect(112, 52, 98, 62, 1));
    rect(116, 56, 90, 54, 5);
    const slide = Math.floor(T / 4) % 3;
    if (slide === 0) for (let i = 0; i < 6; i++) rect(126 + i * 12, 102 - (10 + i * 5), 8, 10 + i * 5, 2.2, i === 5 ? 1 : 0);
    if (slide === 1) {
      disc(146, 83, 17, 2.4, 3);
      for (let j = -17; j < 18; j++) for (let i = 0; i < 18; i++) if (i * i + j * j < 290 && j < i) px(146 + i, 83 + j, 2.2, 1);
      for (let i = 0; i < 4; i++) rect(172, 72 + i * 7, 26 - i * 4, 2, 2);
    }
    if (slide === 2) for (let i = 0; i < 6; i++) rect(124, 64 + i * 7, 70 - (i % 3) * 16, 2, i ? 2.4 : 1.4, i ? 0 : 1);
    who(0, { x: 84, y: FLOOR - 18, T, d: 1, hands: [[12, -4 + Math.sin(T * 1.6) * 3]] });
    line(98, 142, 112, 132, 2, 3, 2);
    for (let i = 0; i < 7; i++)
      backOfHead(20 + i * 34, 172 + (i % 2) * 3, [0.7, 1.5, 2.5, 0.9, 1.8, 0.6, 3.4][i], 2, [1, 4, 0, 3, 1, 4, 0][i]);
  },
  act(s, T, o) {
    const a = Math.sin(T * 1.6);
    who(1, {
      x: 160,
      y: 170,
      T: T + 1,
      d: -1,
      hands: [
        [8, a > 0 ? 6 : 1],
        [-6, 2],
      ],
    });
    who(0, {
      x: 90,
      y: 170,
      T,
      d: 1,
      hands: [
        [12, -4 + a * 4],
        [-9, 5],
      ],
      gear: (q, by) => {
        for (let j = 0; j < 20; j++) rect(q - 7 - j * 0.35, by + 1 + j, 5 + j * 0.2, 1, 2, 1); // cape
        if (o.skull) disc(q + 17, by - 8 + a * 4, 4, 5);
      },
    });
    for (let i = 0; i < 8; i++) backOfHead(14 + i * 31, 181 + (i % 2) * 3, 0.6 + (i % 3) * 0.3, 0.9, 0);
  },
  garden(s, T, o) {
    const bed = 172;
    cut(() => rect(116, bed, 102, 12, (a, b) => 1.3 + (hash(a >> 1, b) > 0.8 ? 0.4 : 0), 3));
    for (let i = 0; i < 8; i++) {
      const h = Math.round((8 + (i % 3) * 5) * (0.6 + 0.4 * cl((T % 14) / 8 + (T % 14 > 12 ? -1 : 0), 0, 1)));
      const x = 124 + i * 12;
      rect(x, bed - h, 1, h, 1.4, 4);
      rect(x - 3, bed - h * 0.5, 3, 1, 2, 4);
      rect(x + 1, bed - h * 0.7, 3, 1, 2, 4);
      cut(() => disc(x, bed - h - 1, 3, (a, b) => (a || b ? 2.6 : 3), i % 3 === 1 ? 3 : 1));
    }
    who(0, {
      helmet: true,
      x: 94,
      y: FLOOR,
      T,
      d: 1,
      hands: [[11, 2]],
      gear: (a, by, hy) => {
        rect(a + 12, by, 11, 9, 2.2, 4);
        line(a + 22, by + 5, a + 31, by + 1, 2.2, 4, 2);
        rect(a + 30, by - 1, 3, 5, 2.6, 4);
        rect(a - 11, hy + 3, 23, 2, 3, 3);
        disc(a, hy + 1, 7, 3, 3, 0.5);
      },
    });
    for (let i = 0; i < 9; i++) {
      const u = (T * 1.7 + i / 9) % 1;
      px(127 + u * 12 + (i % 3) * 2, 160 + u * u * 12, 5);
    }
    for (let i = 0; i < 2; i++) {
      const x = 150 + Math.sin(T * 0.7 + i * 3) * 46;
      const y = 132 + Math.sin(T * 1.3 + i) * 10;
      const w = Math.sin(T * 14) > 0 ? 3 : 1;
      rect(x - w, y, w, 3, 2.6, i ? 3 : 1);
      rect(x + 1, y, w, 3, 2.6, i ? 3 : 1);
    }
  },
  stars(s, T, o) {
    cut(() => {
      line(146, 142, 134, 182, 1.6, 3, 2);
      line(146, 142, 158, 182, 1.6, 3, 2);
      line(146, 142, 146, 182, 1.6, 3, 2);
      for (let i = 0; i < 44; i++) rect(126 + i, 152 - i * 0.75, 3, i > 32 ? 9 : 6, i > 40 ? 4.6 : 2.4, i > 32 ? 0 : 1);
    });
    who(0, { x: 112, y: FLOOR, T, d: 1, scarf: true, hands: [[9, 4]] });
    const u = (T % 5) / 5;
    if (u < 0.12) line(60 + u * 500, 60 + u * 160, 48 + u * 500, 56 + u * 160, 5, 0, 2);
  },
  ping(s, T, o) {
    // billiards and foosball: a big table seen from the side
    const u = (T % 3) / 3;
    const go = cl((u - 0.3) / 0.4);
    who(1, { x: 178, y: FLOOR - 6, T, d: -1, hands: [[8, 5]] });
    cut(() => {
      rect(94, 160, 100, 7, 2.2, 3);
      rect(98, 157, 92, 4, 2.2, 4);
      for (const x of [102, 180]) rect(x, 167, 6, 15, 1.8, 3);
    });
    if (o.kind === 'foos') {
      for (let i = 0; i < 6; i++) {
        const w = Math.round(Math.sin(T * (4 + i) + i) * 3);
        cut(() => {
          rect(104 + i * 15, 146 + w, 2, 14, 4.4);
          rect(102 + i * 15, 150 + w, 6, 8, 2.2, i % 2 ? 1 : 3);
        });
      }
      ballAt(144 + Math.sin(T * 5) * 30, 158, 2, 5);
      who(0, {
        x: 74,
        y: FLOOR,
        T,
        d: 1,
        hands: [
          [12, 4 + Math.sin(T * 9) * 2],
          [10, 7],
        ],
      });
      return;
    }
    ballAt(mix(112, 150, cl(go * 1.6)), 155, 2.6, 5);
    for (let i = 0; i < 4; i++) ballAt(154 + i * 7 + go * i * 3, 155, 2.6, 3, [1, 3, 4, 1][i]);
    who(0, {
      x: 72,
      y: FLOOR,
      T: 0.5,
      d: 1,
      hands: [
        [11, 4],
        [2, 6],
      ],
      gear: (a, by) => line(a - 8 + (u < 0.3 ? -u * 18 : 4), by + 8, a + 34 + (u < 0.3 ? -u * 18 : 4), by + 3, 2.8, 3, 2),
    });
  },
  look(s, T, o) {
    // at the museum: everyone from behind, one step at a time
    const { x } = patrol(T, 60, 150, 5);
    const step = Math.round(Math.abs(Math.sin(T * 3)));
    for (const [a, i, hair, v, k] of [
      [x + 34, 1, 1.6, 2, 1],
      [x, 0, 1, 2, yourCloth()], // you
    ])
      cut(() => {
        rect(a - 5, 172, 4, 11 - (i ? step : 0), 1.2);
        rect(a + 1, 172, 4, 11 - (i ? 0 : step), 1.5);
        rect(a - 6, 158, 13, 15, v, k);
        if (!i && LOOK) {
          asYou(() => rect(a - 4, 167, 9, 3, 2.2, 2));
          return hairFromBehind(a, 151, 8);
        }
        rect(a - 4, 167, 9, 3, 2.2, 2); // hands behind the back
        disc(a, 151, 8, (m, n) => hair + (m + n < -6 ? 0.8 : 0));
        if (i) disc(a, 141, 4, hair);
      });
  },
  roller(s, T, o) {
    // painting the wall: the color grows as the roller goes up and down
    const u = (T % 16) / 16;
    const w = Math.round(cl(u * 1.2) * 78);
    const up = Math.sin(T * 2.4);
    for (let i = 0; i < w; i++) rect(116 + i, 62 + (i % 5), 1, 86 - (i % 5), 2.4 - s.n * 0.3, 4);
    cut(() => {
      rect(196, 168, 16, 14, 4.4);
      rect(195, 166, 18, 3, 2.4, 4);
    });
    const x = Math.round(cl(92 + w, 92, 168));
    who(0, {
      x,
      y: FLOOR,
      T: 0.5,
      d: 1,
      hands: [
        [11, -3 + up * 4],
        [9, 3 + up * 3],
      ],
      gear: (a, by) => {
        line(a + 12, by + 5 + up * 4, a + 22, by - 28 + up * 14, 2.4, 3, 2);
        rect(a + 18, by - 34 + up * 14, 9, 7, 3, 4);
      },
    });
  },
  picnic(s, T, o) {
    cut(() => {
      for (let j = 0; j < 12; j++)
        rect(62 - j * 1.4, 172 + j, 116 + j * 2.8, 1, (i) => ((Math.floor(i / 9) + Math.floor(j / 4)) % 2 ? 4.8 : 2.2), 0);
    });
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 116 + j * 2.8; i++)
        if (!((Math.floor(i / 9) + Math.floor(j / 4)) % 2)) px(62 - j * 1.4 + i, 172 + j, 2.1, 1);
    const eat = (i, x, d) =>
      who(i, {
        x,
        y: 182,
        T: T + i,
        d,
        legs: [
          [8, 1],
          [14, 1],
        ],
        hold: i % 2 ? 'cup' : 'taco',
      });
    eat(0, 78, 1);
    eat(1, 164, -1);
    cut(() => {
      rect(108, 160, 26, 14, (i, j) => ((i + (j >> 2) * 3) % 6 < 1 || j % 4 === 0 ? 1.8 : 2.7), 3);
      line(110, 160, 121, 149, 2, 3, 2);
      line(121, 149, 132, 160, 2, 3, 2);
      rect(106, 158, 30, 4, 2.2, 1);
    });
    for (let i = 0; i < 6; i++) rect(196 - ((T * 5 + i * 5) % 60), 180 + (i % 2), 2, 1, 0.3); // the ants, on their way
  },
  help(s, T, o) {
    // handing out boxes: volunteering, moving, errands
    const u = (T % 4) / 4;
    const x = mix(84, 146, cl((u - 0.3) / 0.3));
    const box = (a, b, w = 18) =>
      cut(() => {
        rect(a - w / 2, b - 14, w, 14, 2.6, 3);
        rect(a - 2, b - 14, 4, 14, 3.4, 3);
      });
    box(36, FLOOR + 1, 24);
    box(36, FLOOR - 13, 20);
    who(1, { x: 168, y: FLOOR, T, d: -1, hands: [[u > 0.5 ? 9 : 5, u > 0.5 ? 6 : 8]] });
    who(0, { x: 74, y: FLOOR, T, d: 1, hands: [[u < 0.5 ? 9 : 5, u < 0.5 ? 6 : 8]] });
    if (u < 0.9) box(cl(x, 90, 152), 170);
    if (o.heart)
      for (let i = 0; i < 3; i++) {
        const v = (T * 0.35 + i / 3) % 1;
        cut(() => spr(['rr.rr', 'rrrrr', '.rrr.', '..r..'], 118 + Math.sin(v * 6 + i * 2) * 9, 142 - v * 34, { r: [2.4, 1] }));
      }
  },
};

/* ---------- putting a recipe together ---------- */
function compose(s, T) {
  const r = s.event.recipe;
  const place = PLACES[r.place];
  clip = [0, 0, W, 188];
  s.lamp = 1;
  place.draw(s, T);
  clip = [0, 0, W, 188];
  (r.props || []).forEach((name, i) => PROPS[name](r.at?.[i] ?? [30, 210, 120][i], s, T));
  ACTIONS[r.do](s, T, r.with || {});
  if (!place.indoors && s.r > 0.25) rain(s, T);
  finish();
}
const inside = (event) => !!(event?.recipe && PLACES[event.recipe.place].indoors);
