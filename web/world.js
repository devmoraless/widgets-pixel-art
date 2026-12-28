// Landmarks around the world, drawn like the ones in cities.js. Only old monuments and landscapes: they're free to draw.

RAMP.verdigris = EX.push(['#12453f', '#2f8a78', '#6cc9ac', '#c4f2dc'].map(hex)); // old copper

// still water with glints, from row y0 down
function bay(x, y0, h, s, T) {
  rect(x - 130, y0, 262, h, (i, j) => {
    const w = Math.sin(i * 0.22 + T * 0.9 + j * 1.7) + Math.sin(i * 0.09 - T * 0.5 + j * 0.9);
    return mix(2 + j * 0.03, 0.9 + j * 0.02, s.n) + (w > 1.35 ? 1.1 : w > 0.9 ? 0.45 : 0) - s.r * 0.4;
  });
}
function roundTree(x, y, u, s, k = 4) {
  cut(() => {
    rect(x - 1, y - u - 2, 3, u + 2, 1.3 - s.n * 0.4, 3);
    for (const [q, w, z] of [
      [0, 0, u],
      [-u * 0.6, u * 0.5, u * 0.65],
      [u * 0.6, u * 0.5, u * 0.65],
    ])
      disc(
        x + q,
        y - u * 1.8 + w,
        z,
        (m, o) => (hash(m + 40, o + 40) > 0.88 ? 0.5 : 0) + (m + o < -z * 0.4 ? 2.6 : m + o > z * 0.6 ? 1 : 1.7) - s.n * 0.6,
        k,
      );
  });
}

// the Eiffel Tower between Haussmann's roofs
function paris(x, dy, s, T) {
  const n = s.n,
    L = n * 0.45;
  blocks(
    [
      [-130, 14, 26, 0],
      [44, 12, 24, 0],
      [118, 14, 25, 0],
    ],
    x,
    dy,
    s,
    T,
  );
  birds(x, dy, s, T);
  // cream buildings with blue mansard roofs
  for (const [a, w, h, i] of [
    [-122, 30, 30, 1],
    [-91, 26, 35, 2],
    [-64, 28, 28, 3],
    [38, 27, 29, 4],
    [66, 28, 36, 5],
    [95, 32, 31, 6],
  ])
    cut(() => {
      const top = 147 - h + dy;
      rect(x + a, top, w, h, (m, j) => (j % 9 == 8 ? 3.3 : m > w - 5 ? 3.4 : 4.4) - L);
      for (let j = 0; j < 9; j++) {
        const q = Math.round(((9 - j) / 9) ** 2 * 4);
        rect(x + a + q, top - 9 + j, w - q * 2, 1, (m) => (j == 0 ? 2.4 : m < 3 ? 2 : 1.35) - L * 0.5);
      }
      for (let q = 3; q < w - 3; q += 6) {
        rect(x + a + q, top - 6, 3, 4, n > 0.4 && hash(i, q) > 0.5 ? 2.9 : 4.4 - L, n > 0.4 && hash(i, q) > 0.5 ? 3 : 0);
        for (let y = 2; y < h - 4; y += 9) {
          const on = n > 0.4 && hash(i * 7 + q, y) > 0.45;
          rect(x + a + q, top + y, 3, 5, on ? 2.9 : 1.3, on ? 3 : 0);
        }
      }
      rect(x + a + 5, top - 13, 3, 4, 2.2 - L, 1);
    });
  lamp(x, 120 + dy, s, 60, 1.3);
  for (const a of [-42, -31, 31, 42]) roundTree(x + a, 148 + dy, 8, s);
  const top = 58,
    foot = 148,
    k = n > 0.4 ? 3 : RAMP.tan;
  const half = (y) => 1.2 + 22 * ((y - top) / (foot - top)) ** 2.5;
  cut(() => {
    for (let y = top; y <= foot; y++) {
      const w = half(y),
        low = y > 128,
        mid = y > 108 && !low;
      const leg = low ? w * 0.42 : mid ? w * 0.5 : w + 1;
      // the big arch under the first floor
      const inner = low ? Math.min(w - leg, Math.sqrt(Math.max(0, 1 - ((foot - y) / 17) ** 2)) * 13) : w - leg;
      for (let i = -Math.round(w); i <= Math.round(w); i++) {
        if (Math.abs(i) < inner - 0.5) continue;
        const edge = Math.abs(i) > w - 1.4 || (Math.abs(i) < inner + 0.8 && y > 108);
        const lattice = (i + y + 200) % 4 == 0 || (y - i + 200) % 4 == 0;
        px(x + i, y + dy, (edge ? (i < 0 ? 2.7 : 1.7) : lattice ? 2.1 : 1) - n * 0.2, k);
      }
    }
    rect(x - half(128) - 2, 125 + dy, half(128) * 2 + 5, 4, (i, j) => (j < 1 ? 3 : i % 3 ? 2 : 1.2), k);
    rect(x - half(107) - 2, 105 + dy, half(107) * 2 + 5, 3, (i, j) => (j < 1 ? 3 : 1.7), k);
    rect(x - 3, 65 + dy, 7, 3, (i, j) => (j < 1 ? 3 : 1.6), k);
    rect(x, 49 + dy, 1, 9, 2, k);
    for (const d of [-1, 1]) rect(x + d * 18 - 6, 148 + dy, 13, 4, (i, j) => (j < 1 ? 4.6 : 3.4) - L);
  });
}

// Big Ben and the Parliament
function london(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.75 + r * 0.2,
    k = RAMP.tan;
  blocks(
    [
      [-126, 18, 30, 0],
      [-106, 13, 50, 1],
      [-91, 17, 24, 0],
      [-72, 14, 38, 2],
      [-56, 16, 22, 0],
      [-39, 14, 28, 0],
    ],
    x,
    dy,
    s,
    T,
  );
  birds(x, dy, s, T);
  bay(x, 138 + dy, 18, s, T);
  // the bridge
  cut(() => {
    rect(x - 130, 132 + dy, 122, 5, (i, j) => (j < 1 ? 2.9 : i % 4 == 0 ? 1 : 2) - n * 0.6, 4);
    for (let a = -130; a < -10; a++) {
      const m = ((a + 130) % 30) - 15,
        under = 146 - Math.sqrt(Math.max(0, 1 - (m / 13) ** 2)) * 8;
      for (let y = 137; y < 150; y++)
        if (Math.abs(m) > 12 || y < under) px(x + a, y + dy, (Math.abs(m) > 12 ? 2.4 : 1.6) - n * 0.6, 4);
    }
  });
  lamp(x + 40, 130 + dy, s, 70, 1.1);
  cut(() => {
    // the long front
    rect(x + 9, 114 + dy, 122, 40, (i, j) => (j < 2 ? 3.1 : j % 13 == 12 ? 1.3 : i % 8 < 2 ? 2.8 : 2.1) - L, k);
    for (let q = 0; q < 15; q++) {
      const a = x + 12 + q * 8;
      rect(a - 2, 107 + dy, 1, 7, 2.6 - L, k);
      rect(a - 3, 110 + dy, 3, 4, 2.3 - L, k);
      for (const y of [118, 131]) arch(a + 1, y + dy, 3, 8, n && hash(q, y) > 0.3 ? n : 0);
    }
    // a square tower at the far end
    rect(x + 88, 84 + dy, 22, 62, (i, j) => (j < 2 || j % 16 == 15 ? 3 : i < 3 ? 2.8 : i > 17 ? 1.4 : 2.2) - L, k);
    for (const q of [0, 20]) {
      rect(x + 87 + q, 78 + dy, 3, 8, 2.7 - L, k);
      rect(x + 88 + q, 74 + dy, 1, 4, 2.6, 3);
    }
    for (const q of [4, 12]) for (const y of [90, 106]) arch(x + 88 + q, y + dy, 4, 9, n);
  });
  cut(() => {
    rect(x - 8, 94 + dy, 17, 60, (i, j) => (j % 12 == 11 ? 1.4 : i < 3 ? 3 : i > 13 ? 1.4 : i % 4 == 0 ? 1.7 : 2.4) - L, k);
    rect(x - 10, 74 + dy, 21, 20, (i, j) => (j < 2 || j == 19 ? 3.2 : i < 3 ? 2.8 : i > 17 ? 1.5 : 2.3) - L, k);
    disc(x, 84 + dy, 7.5, 2.7 - L, 3);
    disc(x, 84 + dy, 6.3, n > 0.4 ? 3 : 4.9, n > 0.4 ? 3 : 0);
    line(x, 84 + dy, x, 79 + dy, 0.3);
    line(x, 84 + dy, x + 3, 86 + dy, 0.3);
    rect(x - 8, 66 + dy, 17, 8, (i) => (i % 4 < 2 ? 2.6 : 0.8) - L * 0.6, k);
    for (let j = 0; j < 17; j++) {
      const w = Math.round((j / 16) ** 1.2 * 9);
      rect(x - w, 49 + j + dy, w * 2 + 1, 1, (i) => (j == 16 ? 2.8 : i < w ? 2 : 1.3) - n * 0.5, j == 16 ? 3 : RAMP.gray);
    }
    rect(x, 43 + dy, 1, 7, 2.8, 3);
    for (const q of [-9, 9]) rect(x + q, 68 + dy, 1, 6, 2.7, 3);
  });
}

// the Colosseum between umbrella pines
function rome(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.7 + r * 0.2,
    k = RAMP.tan;
  ridge(
    [
      [-130, 22],
      [-90, 30],
      [-50, 22],
      [0, 28],
      [60, 24],
      [100, 34],
      [130, 26],
    ],
    x,
    142 + dy,
    (a, j) => [mix(2.7, 1.2, n) + (j < 1 ? 0.5 : 0) - r * 0.4, 0],
  );
  blocks(
    [
      [-122, 18, 26, 0],
      [-100, 14, 32, 0],
      [80, 16, 28, 0],
      [100, 18, 34, 0],
    ],
    x,
    dy,
    s,
    T,
  );
  birds(x, dy, s, T);
  bushes(x, dy, s, 54, 4);
  lamp(x, 130 + dy, s, 80, 1.1);
  cut(() => {
    const R = 54;
    for (let a = -R; a <= R; a++) {
      const c = Math.sqrt(1 - (a / (R + 1)) ** 2); // it curves away at the sides
      const base = 142 + c * 9,
        turn = Math.asin(a / (R + 1)) * 6.4 + 0.5; // arches get narrower
      const u = turn - Math.floor(turn) - 0.5;
      const broken = a > 16 ? (a < 27 ? 14 + (a - 16) * 0.7 : 24) + 2 * hash(a >> 2, 5) : 0;
      const top = 84 + (1 - c) * -3 + broken;
      const light = mix(2.9, 1.5, (a + R) / (2 * R));
      for (let y = Math.round(top); y < base; y++) {
        const j = base - y;
        let v = light - (hash(a >> 1, y >> 1) > 0.85 ? 0.35 : 0);
        const row = j > 48 ? 3 : Math.floor(j / 16),
          q = j - row * 16;
        if (row < 3) {
          if (q >= 14) v += 0.6;
          else if (q < 1) v -= 0.5;
          else if (Math.abs(u) < 0.3 && q < 7 + Math.sqrt(Math.max(0, 1 - (u / 0.3) ** 2)) * 4) {
            px(x + a, y + dy, n > 0.4 ? 2.7 : 0.4, n > 0.4 ? 3 : k);
            continue;
          } else if (Math.abs(u) > 0.44) v += 0.3;
        } else if (j > 62) v += 0.4;
        else if (Math.abs(u) < 0.12 && j > 54 && j < 59) v = 0.6;
        if (y < top + 2) v = light + 0.5;
        px(x + a, y + dy, v - L, k);
      }
    }
  });
  // umbrella pines
  for (const [a, h] of [
    [-68, 46],
    [-92, 36],
    [72, 42],
    [98, 50],
  ])
    cut(() => {
      const y = 150 - h + dy;
      rect(x + a - 1, y, 3, h, (i) => (i < 1 ? 1.9 : 1.1) - n * 0.4, 3);
      line(x + a, y + 9, x + a - 8, y + 1, 1.3 - n * 0.4, 3);
      line(x + a, y + 9, x + a + 8, y + 1, 1.1 - n * 0.4, 3);
      for (const [q, w, z] of [
        [0, 0, 13],
        [-9, 3, 8],
        [9, 3, 8],
      ])
        disc(
          x + a + q,
          y - 2 + w,
          z,
          (m, o) => (o < -z * 0.15 ? 2.4 : 1.4) + (hash(m + 30, o + 30) > 0.85 ? -0.4 : 0) - n * 0.6,
          4,
          0.42,
        );
    });
}

// Puerta de Alcala, with its flower beds
function madrid(x, dy, s, T) {
  const n = s.n,
    L = n * 0.45;
  blocks(
    [
      [-126, 20, 38, 0],
      [-104, 16, 48, 2],
      [-86, 18, 34, 0],
      [-66, 14, 42, 1],
      [52, 15, 40, 0],
      [69, 18, 50, 2],
      [89, 15, 36, 0],
      [106, 20, 44, 0],
    ],
    x,
    dy,
    s,
    T,
  );
  birds(x, dy, s, T);
  for (const a of [-112, -90, -70, 70, 90, 112]) roundTree(x + a, 148 + dy, 9, s);
  lamp(x, 126 + dy, s, 66, 1.3);
  cut(() => {
    const stone = (i, w) => (i < 3 ? 4.7 : i > w - 5 ? 3.2 : 4) - L;
    rect(
      x - 48,
      100 + dy,
      97,
      48,
      (i, j) => (j < 2 ? 4.9 : j == 6 ? 3 : j < 6 ? 4.4 : stone(i, 97) - (j % 7 == 6 ? 0.25 : 0)) - (j < 7 ? L : 0),
    );
    rect(x - 17, 88 + dy, 35, 13, (i, j) => (j < 2 ? 4.9 : i < 2 || i > 32 ? 4.6 : 3.8) - L);
    rect(x - 12, 91 + dy, 25, 7, (i, j) => (j % 3 == 1 && i % 5 && i > 1 && i < 23 ? 2.2 : 4.5) - L);
    for (let j = 0; j < 8; j++) rect(x - 1 - j * 2, 80 + j + dy, 3 + j * 4, 1, (i) => (i < 2 || i > j * 4 ? 4.9 : 3.7) - L);
    rect(x - 2, 74 + dy, 5, 6, (i, j) => (j < 2 ? (i % 2 ? 4.6 : 3) : 4.2) - L);
    for (const q of [-46, -32, -22, 20, 30, 44]) {
      rect(x + q, 94 + dy, 3, 6, 4.4 - L); // trophies on top
      rect(x + q + 1, 91 + dy, 1, 3, 4 - L);
    }
    for (const q of [-20, 0, 20]) {
      for (let i = -6; i < 7; i++) {
        const y = 119 - Math.round(Math.sqrt(43 - i * i));
        rect(x + q + i, y + dy, 1, 148 - y, (m, j) => (n > 0.4 ? 2.8 - j * 0.02 : 1.2 + j * 0.02), n > 0.4 ? 3 : 0);
        rect(x + q + i, y - 2 + dy, 1, 2, 4.9 - L);
      }
      for (const e of [-9, 7]) rect(x + q + e, 107 + dy, 2, 41, (i) => (i == 1 ? 3 : 4.9) - L);
      rect(x + q - 1, 109 + dy, 3, 3, 4.9 - L);
    }
    for (const q of [-39, 39]) {
      rect(x + q - 4, 122 + dy, 9, 26, n > 0.4 ? 2.6 : 1.6, n > 0.4 ? 3 : 0);
      rect(x + q - 5, 119 + dy, 11, 3, 4.8 - L);
      rect(x + q - 4, 110 + dy, 9, 6, (i, j) => (j == 0 || i == 0 || i == 8 ? 4.7 : 3.2) - L);
    }
  });
  for (let a = -56; a < 57; a++) {
    const y = 151 - Math.sqrt(1 - (a / 58) ** 2) * 2;
    rect(x + a, y - 3 + dy, 1, 7, (i, j) => (j < 3 ? (hash(a, j) > 0.4 ? 2.5 : 1.7) : 1.7) - n * 0.6, 4);
    if (hash(a, 8) > 0.35) px(x + a, y - 3 + (a % 2) + dy, 2.5 - n * 0.5, a % 5 < 2 ? 3 : 1);
  }
}

// the Statue of Liberty on its island
function newYork(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    g = RAMP.verdigris,
    L = n * 0.5 + r * 0.2;
  blocks(
    [
      [-128, 14, 56, 0],
      [-113, 10, 78, 2],
      [-102, 15, 50, 1],
      [-86, 11, 70, 0],
      [-74, 14, 44, 0],
      [-59, 10, 58, 2],
      [-48, 14, 36, 0],
      [34, 12, 40, 0],
      [47, 14, 62, 1],
      [62, 10, 48, 0],
      [73, 15, 84, 2],
      [89, 11, 58, 0],
      [101, 14, 70, 0],
      [116, 14, 48, 1],
    ],
    x,
    dy - 6,
    s,
    T,
  );
  rect(x + 80, 48 + dy, 1, 7, mix(2.6, 1.2, n));
  birds(x, dy, s, T, 8);
  bay(x, 138 + dy, 18, s, T);
  // a ferry
  const f = x - 80 + 14 * Math.sin(T * 0.12),
    fy = 141 + dy;
  cut(() => {
    rect(f - 12, fy, 25, 4, 2.4 - n * 0.5, RAMP.ginger);
    rect(f - 9, fy - 4, 18, 4, (i, j) => (i % 3 == 1 && j > 0 ? (n > 0.4 ? 5 : 1.4) : 4.6 - n));
    rect(f - 2, fy - 8, 4, 4, 2.1 - n * 0.5, 1);
  });
  lamp(x, 118 + dy, s, 60, 1.4);
  cut(() => {
    ridge(
      [
        [-40, 2],
        [-30, 7],
        [30, 7],
        [42, 2],
      ],
      x,
      152 + dy,
      (a, j) => [(j < 2 ? 2.5 : 1.6) - n * 0.6, 4],
    );
    rect(x - 22, 139 + dy, 45, 8, (i, j) => (j < 1 ? 4.6 : i % 5 == 4 ? 2.6 : 3.4) - L);
    for (let j = 0; j < 26; j++) {
      const w = Math.round(9 + j * 0.16);
      rect(x - w, 114 + j + dy, w * 2 + 1, 1, (i) => (j < 2 || j == 9 ? 4.8 : i < 3 ? 4.5 : i > w * 1.6 ? 2.9 : 3.7) - L);
    }
    for (const q of [-5, -1, 3]) arch(x + q, 125 + dy, 3, 7, n);
  });
  cut(() => {
    // the robe, with folds
    for (let j = 0; j < 37; j++) {
      const w = j < 6 ? 5 + j * 0.4 : 7.2 + (j - 6) * 0.05;
      for (let i = -Math.round(w); i <= Math.round(w); i++) {
        const fold = Math.sin(i * 1.5 + j * 0.13 + (i > 0 ? 1 : 0));
        px(x + i, 77 + j + dy, (i < -w * 0.4 ? 2.6 : i > w * 0.5 ? 1.2 : 2) + (fold > 0.5 ? 0.5 : fold < -0.5 ? -0.6 : 0) - L, g);
      }
    }
    // the arm with the torch
    for (let q = 0; q <= 18; q++) rect(x - 7 - q * 0.22, 80 - q + dy, 4, 1, (i) => (i < 2 ? 2.7 : 1.7) - L, g);
    rect(x - 13, 58 + dy, 6, 2, 2.6 - L, g);
    rect(x - 11, 60 + dy, 2, 3, 1.8 - L, g);
    // the tablet
    for (let j = 0; j < 13; j++) rect(x + 5 - j * 0.15, 82 + j + dy, 6, 1, (i) => (i < 1 ? 1 : i > 4 ? 1.7 : 2.9) - L, g);
    // the head and the crown
    disc(x, 71 + dy, 4, (m) => (m < 1 ? 2.7 : 1.7) - L, g);
    rect(x - 2, 71 + dy, 1, 1, 0.5, g);
    rect(x + 1, 71 + dy, 1, 1, 0.5, g);
    rect(x - 5, 67 + dy, 11, 2, (i, j) => (j ? 1.4 : 3) - L, g);
    for (const [a, b] of [
      [-8, 64],
      [-5, 61],
      [0, 59],
      [5, 61],
      [8, 64],
    ])
      line(x + a * 0.55, 67 + dy, x + a, b + dy, 2.8 - L, g);
  });
  cut(() => {
    const u = Math.sin(T * 6) * 0.6;
    disc(x - 10 + u * 0.5, 54 + dy, 2.6, 2.9, 3);
    rect(x - 10 + u, 49 + dy, 1, 4, 2.7, 3);
  });
  if (n > 0.4) add(x - 10, 54 + dy, 22, 1.8 * n);
}

// the Golden Gate
function sanFrancisco(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.6 + r * 0.2;
  ridge(
    [
      [-130, 34],
      [-104, 44],
      [-76, 36],
      [-44, 22],
      [-10, 12],
      [40, 10],
      [70, 24],
      [96, 38],
      [130, 46],
    ],
    x,
    140 + dy,
    (a, j) => [mix(2.8, 1.2, n) + (j < 1 ? 0.5 : 0) - r * 0.4 - j * 0.008, 0],
  );
  birds(x, dy, s, T, 10);
  bay(x, 136 + dy, 20, s, T);
  ridge(
    [
      [56, 1],
      [80, 16],
      [102, 24],
      [130, 32],
    ],
    x,
    152 + dy,
    (a, j) => [mix(1.9, 0.8, n) + (j < 3 ? 0.6 : 0) + (hash(a >> 1, j >> 1) > 0.8 ? 0.4 : 0), 4],
  );
  const near = -4,
    far = 84,
    deck = (a) => 121 - (a - near) * 0.05;
  const cable = (a) => {
    if (a < near) return mix(63, 118, cl((near - a) / 118) ** 1.05);
    if (a > far) return mix(82, 112, cl((a - far) / 50));
    const u = (a - near) / (far - near);
    return mix(63, 82, u) + Math.sin(u * Math.PI) * 44 * (1 - 0.1 * u);
  };
  const tower = (a, top, w, foot) =>
    cut(() => {
      const c = x + a,
        leg = Math.max(2, Math.round(w * 0.32));
      for (const d of [0, 1])
        rect(c - w + d * (w * 2 + 1 - leg), top + dy, leg, foot - top, (i) => (i < leg / 2 ? 2.6 : 1.6) - L, 1);
      for (let q = 0; q < 4; q++) {
        const y = top + 2 + q * ((deck(a) - top) / 4.1);
        rect(c - w, y + dy, w * 2 + 1, w > 5 ? 5 : 3, (i, j) => (j < 1 ? 2.8 : i % 3 ? 2 : 1.4) - L, 1);
      }
      rect(c - w - 1, top - 1 + dy, w * 2 + 3, 2, 2.8 - L, 1);
      rect(c - w + 1, (deck(a) + foot) / 2 + dy, w * 2, 3, 1.7 - L, 1);
      rect(c - w - 2, foot + dy, w * 2 + 5, 4, (i, j) => (j < 1 ? 4.2 : 3) - n * 0.8);
      if (n > 0.4) for (const d of [-w + 1, w - 1]) px(c + d, top - 2 + dy, 3, 1);
    });
  tower(far, 82, 4, 140);
  for (let a = -130; a < 131; a++) {
    const y = cable(a);
    if ((a + 200) % 5 == 0 && a !== near) for (let j = y; j < deck(a); j++) px(x + a, j + dy, 1.9 - L, 1);
    rect(x + a, y + dy, 1, a < 40 ? 2 : 1, (i, j) => (j ? 1.3 : 2.5) - L * 0.7, 1);
    rect(x + a, deck(a) + dy, 1, a < 50 ? 5 : 4, (i, j) => (j < 1 ? 2.8 : j == 4 ? 0.8 : a % 4 ? 1.9 : 1.1) - L, 1);
    if (n > 0.4 && (a + 200) % 15 == 0) add(x + a, deck(a) - 2 + dy, 9, 2);
  }
  tower(near, 63, 10, 148);
  // the fog comes in
  for (let i = 0; i < 5; i++) {
    const c = ((i * 61 + T * 1.8) % 310) - 155 + x,
      y = 134 + (i % 3) * 6 + dy;
    for (const [q, u] of [
      [-15, 5],
      [-6, 8],
      [5, 7],
      [15, 5],
    ])
      disc(c + q, y, u + 3, (m, o) => (o > 1 ? mix(3.9, 1.8, n) : mix(4.8, 2.4, n)) - r, 0, 0.38);
  }
}

// the Obelisk among the jacarandas
function buenosAires(x, dy, s, T) {
  const n = s.n,
    L = n * 0.45;
  blocks(
    [
      [-128, 20, 52, 0],
      [-107, 15, 66, 2],
      [-91, 18, 44, 0],
      [-72, 15, 58, 1],
      [-56, 17, 38, 0],
      [-38, 14, 48, 0],
      [26, 15, 44, 0],
      [42, 14, 60, 2],
      [57, 18, 40, 0],
      [76, 14, 64, 0],
      [91, 17, 46, 3],
      [109, 20, 56, 0],
    ],
    x,
    dy,
    s,
    T,
  );
  birds(x, dy, s, T, 6);
  lamp(x, 124 + dy, s, 60, 1.6);
  for (const [a, u] of [
    [-112, 10],
    [-84, 9],
    [-58, 11],
    [-33, 8],
    [34, 9],
    [60, 11],
    [86, 9],
    [113, 10],
  ])
    roundTree(x + a, 149 + dy, u, s, RAMP.purple);
  cut(() => {
    for (let y = 66; y < 146; y++) {
      const w = Math.round(5 + ((y - 66) / 80) * 3);
      rect(x - w, y + dy, w * 2 + 1, 1, (i) => (i < w ? 4.8 : 3.4) - (y % 11 == 0 ? 0.35 : 0) - L);
    }
    for (let j = 0; j < 11; j++) {
      const w = Math.round((j / 10) * 5);
      rect(x - w, 55 + j + dy, w * 2 + 1, 1, (i) => (i < w ? 4.9 : 3.1) - L);
    }
    for (const q of [-3, 2]) rect(x + q, 70 + dy, 1, 3, n > 0.4 ? 2.9 : 1, n > 0.4 ? 3 : 0);
    arch(x - 2, 135 + dy, 5, 11, n);
    rect(x - 13, 146 + dy, 27, 3, 4.5 - L);
    rect(x - 18, 149 + dy, 37, 4, 3.5 - L);
  });
  for (let a = -56; a < 57; a++)
    if (Math.abs(a) > 20) {
      rect(x + a, 148 + dy, 1, 5, (i, j) => (j < 2 ? 2.4 : 1.5) - n * 0.6, 4);
      if (hash(a, 3) > 0.6) px(x + a, 148 + (a & 1) + dy, 2.4 - n * 0.5, RAMP.purple);
    }
}

// Sugarloaf, with its cable car
function rio(x, dy, s, T) {
  const n = s.n,
    r = s.r;
  ridge(
    [
      [-130, 26],
      [-110, 38],
      [-92, 30],
      [-70, 14],
      [-40, 8],
      [30, 8],
      [60, 20],
      [84, 36],
      [100, 30],
      [130, 40],
    ],
    x,
    120 + dy,
    (a, j) => [mix(3, 1.2, n) + (j < 1 ? 0.4 : 0) - r * 0.4, 0],
  );
  birds(x, dy, s, T, 12);
  beach(x, dy, s, T);
  const rock = (pts, green) =>
    cut(() =>
      ridge(pts, x, 128 + dy, (a, j, h, up) => {
        const low = h - j < green + 4 * Math.sin(a * 0.4) + 3 * hash(a >> 1, 2);
        const side = cl(up, -1.2, 1.2) * 0.45;
        if (low || (j < 3 && Math.abs(up) < 0.9))
          return [mix(1.8, 0.8, n) + side + (hash(a >> 1, j >> 1) > 0.75 ? 0.5 : 0) - r * 0.3, 4];
        const crack = Math.sin(a * 0.75 + Math.sin(j * 0.12) * 1.5);
        return [mix(2.9, 1.5, n) + side * 1.3 + (crack > 0.75 ? 0.4 : crack < -0.8 ? -0.7 : 0) - r * 0.4, 0];
      }),
    );
  rock(
    [
      [-20, 2],
      [-14, 12],
      [-9, 34],
      [-4, 54],
      [2, 66],
      [8, 71],
      [15, 71],
      [21, 65],
      [27, 52],
      [33, 36],
      [42, 20],
      [56, 9],
      [72, 3],
    ],
    13,
  );
  rock(
    [
      [-92, 2],
      [-82, 10],
      [-72, 22],
      [-62, 29],
      [-50, 31],
      [-40, 27],
      [-28, 16],
      [-16, 8],
      [0, 3],
    ],
    40,
  );
  // the cable and the car, going up and down
  const a = [-51, 95],
    b = [4, 60];
  line(x + a[0], a[1] + dy, x + b[0], b[1] + dy, mix(0.6, 2.4, n));
  const u = 0.5 + 0.42 * Math.sin(T * 0.25);
  const cx = x + mix(a[0], b[0], u),
    cy = mix(a[1], b[1], u) + dy;
  cut(() => {
    rect(cx, cy, 1, 3, 1);
    rect(cx - 4, cy + 3, 9, 6, (i, j) => (j > 0 && j < 4 && i % 4 ? (n > 0.4 ? 3 : 0.6) : 2.7), 3);
  });
  for (const [q, y] of [
    [-51, 92],
    [5, 53],
  ])
    cut(() => rect(x + q - 4, y + dy, 9, 5, (i, j) => (j < 1 ? 4.9 : i % 3 == 1 ? (n > 0.4 ? 5 : 1.6) : 4) - n * 0.3));
  if (n > 0.4) for (let q = -120; q < 125; q += 6) if (Math.abs(q - 8) > 34) add(x + q, 118 + dy, 5, 2.2);
  palm(x + 84, 153 + dy, x + 76, 100 + dy, 21, s, T);
  palm(x - 102, 153 + dy, x - 96, 106 + dy, 19, s, T + 2);
}

// Mount Fuji, a pagoda and cherry trees in bloom
function tokyo(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.45;
  ridge(
    [
      [-130, 6],
      [-100, 14],
      [-70, 25],
      [-44, 40],
      [-24, 57],
      [-10, 72],
      [-6, 74],
      [0, 72],
      [6, 74],
      [11, 72],
      [26, 56],
      [46, 39],
      [72, 25],
      [102, 13],
      [130, 6],
    ],
    x,
    142 + dy,
    (a, j, h, up) => {
      const snow = 25 + 7 * Math.sin(a * 0.55) + 4 * Math.sin(a * 1.3),
        alt = h - j;
      const lit = a < 2;
      return alt > 74 - snow - 4
        ? [mix(lit ? 5 : 4, lit ? 3.1 : 2.4, n) - r, 0]
        : [mix(lit ? 2.7 : 2.2, 1.1, n) + (Math.sin(a * 0.5 + j * 0.1) > 0.8 ? -0.3 : 0) - r * 0.4, 0];
    },
  );
  birds(x, dy, s, T, 14);
  blocks(
    [
      [-6, 14, 18, 0],
      [10, 12, 28, 0],
      [24, 15, 20, 0],
      [41, 12, 36, 2],
      [55, 16, 24, 0],
      [73, 13, 42, 0],
      [88, 16, 26, 0],
      [106, 12, 38, 1],
      [119, 12, 24, 0],
    ],
    x,
    dy,
    s,
    T,
  );
  bushes(x, dy, s, -1, 4);
  const c = x - 34;
  lamp(c, 122 + dy, s, 56, 1.3);
  cut(() => {
    for (let f = 0; f < 5; f++) {
      const y = 134 - f * 14,
        w = 13 - f * 1.5,
        e = w + 7;
      // the walls, then the roof with raised corners
      rect(c - w, y - 1 + dy, w * 2 + 1, 13, (i, j) => (j > 9 ? 2.6 : (i + 1) % 5 == 0 ? 2.5 : 1.9) - L, 1);
      for (const q of [-w * 0.55, w * 0.55 - 3]) rect(c + q, y + 3 + dy, 4, 6, n > 0.4 ? 2.9 : 4.6, n > 0.4 ? 3 : 0);
      for (let i = -Math.round(e); i <= Math.round(e); i++) {
        const lift = Math.abs(i) > e - 5 ? Math.round((Math.abs(i) - e + 5) * 0.6) : 0;
        const high = Math.max(2, 6 - Math.max(0, Math.abs(i) - w + 3) * 0.6);
        for (let j = 0; j < high; j++)
          px(c + i, y - 1 - lift - j + dy, (j < 1 ? 0.8 : i % 3 == 0 ? 1.3 : j > high - 2 ? 2.4 : 1.8) - n * 0.4, RAMP.gray);
      }
    }
    rect(c, 58 + dy, 1, 13, 2.7, 3);
    for (let j = 0; j < 4; j++) rect(c - 1, 60 + j * 2 + dy, 3, 1, 2.4, 3);
    rect(c - 17, 146 + dy, 35, 3, 4.3 - L);
    rect(c - 21, 149 + dy, 43, 4, 3.4 - L);
  });
  for (const [a, u] of [
    [-106, 13],
    [-78, 11],
    [6, 10],
    [44, 13],
    [76, 11],
    [106, 14],
  ])
    roundTree(x + a, 151 + dy, u, s, RAMP.pink);
  // petals in the wind
  if (r < 0.3)
    for (let i = 0; i < 16; i++) {
      const u = (hash(i, 1) + T * (0.03 + 0.02 * hash(i, 2))) % 1;
      px(x - 130 + ((hash(i, 3) * 260 + T * 5) % 260) + 4 * Math.sin(T + i), 100 + u * 54 + dy, 2.8 - n * 0.6, RAMP.pink);
    }
}

// the pyramids, with camels
function cairo(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.75 + r * 0.25;
  ridge(
    [
      [-130, 12],
      [-80, 18],
      [-20, 12],
      [50, 17],
      [130, 12],
    ],
    x,
    142 + dy,
    (a, j) => [(j < 1 ? 3 : 2.5) - L, 3],
  );
  birds(x, dy, s, T, 10);
  lamp(x, 128 + dy, s, 80, 1);
  const pyramid = (c, half, h, foot, cap) =>
    cut(() => {
      for (let j = 0; j < h; j++) {
        const w = Math.round((j / h) * half),
          edge = Math.round(w * 0.3); // the edge that faces us
        for (let i = -w; i <= w; i++) {
          const lit = i < edge,
            seam = (j + (lit ? 0 : 1)) % 4 == 3;
          let v = (lit ? 2.7 : 1.45) - (seam ? 0.4 : 0) - (hash((c + i) >> 1, j >> 1) > 0.9 ? 0.4 : 0);
          if (cap && j < h * 0.24 + 1.5 * Math.sin(i * 1.3)) v = lit ? 3.2 : 2.1;
          px(x + c + i, foot - h + j + dy, v - L, cap && j < h * 0.24 + 1.5 * Math.sin(i * 1.3) ? RAMP.light : RAMP.tan);
        }
      }
    });
  pyramid(-72, 38, 44, 140, false);
  pyramid(84, 30, 34, 141, false);
  pyramid(6, 60, 76, 146, true);
  // dunes
  for (let a = -130; a < 131; a++) {
    const y = 143 + 3 * Math.sin(a * 0.045 + 1) + 1.5 * Math.sin(a * 0.11);
    rect(
      x + a,
      y + dy,
      1,
      157 - y,
      (i, j) => (j < 1 ? 3.2 : (j + Math.round(2 * Math.sin(a * 0.16))) % 5 == 4 ? 2.3 : 2.8) - L,
      3,
    );
  }
  // a caravan
  const go = ((T * 3 + 215) % 340) - 170;
  for (const q of [0, 19, 38])
    cut(() => {
      const a = x + go - q,
        y = 144 + dy,
        st = Math.sin(T * 4 + q),
        v = 1.2 - n * 0.4;
      rect(a - 5, y - 8, 11, 4, v, RAMP.wood);
      disc(a, y - 9, 2.4, v + 0.4, RAMP.wood);
      for (const [l, d] of [
        [-4, 1],
        [-2, -1],
        [3, -1],
        [5, 1],
      ])
        line(a + l, y - 4, a + l + st * d * 1.4, y + 2, v - 0.2, RAMP.wood);
      line(a + 6, y - 6, a + 9, y - 12, v + 0.2, RAMP.wood, 2);
      rect(a + 9, y - 13, 4, 2, v + 0.4, RAMP.wood);
      rect(a - 2, y - 12, 5, 2, 2.2 - n * 0.4, 1);
    });
  palm(x - 104, 154 + dy, x - 98, 104 + dy, 19, s, T);
  palm(x + 112, 154 + dy, x + 106, 108 + dy, 18, s, T + 2);
}
