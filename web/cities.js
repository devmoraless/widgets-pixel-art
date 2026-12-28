// The cities and landscapes behind every scene. Each function draws what stands between the sky and the street.
// x: the middle of the landmark; its foot is at row 146. dy moves everything down.

RAMP.quarry = EX.push(['#5a2a2c', '#b06a58', '#e2a184', '#f8d0b0'].map(hex)); // pink stone

function birds(x0, dy, s, T, up = 0) {
  if (s.r >= 0.3 || s.n >= 0.5) return;
  for (let i = 0; i < 5; i++) {
    const x = ((T * 7 + i * 11 + (i % 2) * 4) % 300) - 150 + x0,
      y = 62 - up + 6 * Math.sin(T * 0.5 + i) + i * 3 + dy,
      f = Math.sin(T * 7 + i) > 0 ? 1 : -1;
    px(x, y, 0.4);
    for (const q of [-2, -1, 1, 2]) px(x + q, y - f, 0.4);
  }
}
// background buildings: [x, width, height, roof]
function blocks(list, x0, dy, s, T) {
  const { n, r } = s;
  list.forEach(([x, w, h, t], i) => {
    const base = mix(2.05 + (i % 3) * 0.3, 0.85 + (i % 3) * 0.12, n),
      top = 142 - h;
    for (let I = 0; I < w; I++) {
      let y0 = top;
      if (t == 1) y0 += Math.round((I / w) ** 2 * 9);
      if (t == 2) y0 += Math.abs(I - w / 2) > w / 2 - 3 ? 4 : 0;
      if (t == 3) y0 += Math.round((1 - I / w) * 7);
      for (let y = y0; y < 147; y++) {
        let v = base + (I < 2 ? 0.8 * (1 - n) : 0) - (I > w * 0.65 ? 0.45 : 0);
        if (I > 1 && I < w - 1 && I % 3 && (y - top) % 4 > 1 && y > y0 + 3) {
          const on = hash(i * 31 + ((I / 3) | 0), ((y - top) / 4) | 0);
          v = n > 0.35 || r > 0.6 ? (on < 0.36 + 0.1 * n ? mix(3.4, 4.8, n) : base - 0.25) : base + (on < 0.25 ? 0.95 : 0.35);
        }
        px(x0 + x + I, y + dy, v);
      }
    }
  });
}
function bushes(x0, dy, s, gap, k = 0) {
  for (let i = -13; i < 14; i++) {
    const x = i * 10 - 4,
      q = 4 + 4 * hash(i + 14, 9);
    if (Math.abs(x) > gap)
      disc(
        x0 + x,
        142 - q * 0.2 + dy,
        q + 2,
        (m, o) =>
          mix(k ? 1.6 : 1.5, k ? 0.8 : 0.6, s.n) +
          (m + o < -q * 0.5 ? 0.9 * (1 - s.n * 0.6) : 0) -
          (m * 0.6 + o > q * 0.6 ? 0.7 : 0),
        k,
      );
  }
}
// a ridge of mountains: points [x, height], lit from the left
function ridge(pts, x0, base, tone) {
  for (let x = pts[0][0]; x < pts.at(-1)[0]; x++) {
    const i = pts.findIndex((p) => p[0] > x),
      [a, ha] = pts[i - 1],
      [b, hb] = pts[i];
    const h = mix(ha, hb, (x - a) / (b - a)) + 1.2 * Math.sin(x * 0.9) + 0.8 * Math.sin(x * 0.37);
    for (let j = 0; j < h; j++) {
      const t = tone(x, j, h, (hb - ha) / (b - a));
      px(x0 + x, base - h + j, t[0], t[1]);
    }
  }
}
// an arched opening: lit at night
function arch(x, y, w, h, n, lit = true) {
  rect(
    x,
    y,
    w,
    h,
    (i, j) => (j == 0 && w > 2 && (i == 0 || i == w - 1) ? 3.4 - n : lit && n > 0.4 ? 2.9 : 1),
    lit && n > 0.4 ? 3 : 0,
  );
}
const lamp = (x, y, s, r = 34, p = 1.4) => s.n > 0.4 && add(x, y, r, p * s.n);

// a row of colorful houses: [x, width, height, color]. gable: with a pointed roof
function houses(list, x0, dy, s, gable = false) {
  const n = s.n,
    L = n * 0.45;
  list.forEach(([a, w, h, k], i) =>
    cut(() => {
      const top = 147 - h + dy;
      rect(x0 + a, top, w, h, (m) => (k == 3 ? 2.4 : 2) - (m > w - 4 ? 0.5 : 0) - L, k);
      if (gable)
        for (let j = 0; j < 9; j++)
          rect(
            x0 + a + 7 - j - 1,
            top - 9 + j,
            w - 12 + j * 2,
            1,
            (m) => (j == 8 ? 1.1 : (m + j) % 4 == 0 ? 1.3 : 1.9) - L,
            RAMP.wood,
          );
      else {
        rect(x0 + a - 1, top - 1, w + 2, 2, 4.8 - L);
        rect(x0 + a, top + 2, w, 1, 3.8 - L);
      }
      for (const q of [3, w - 7])
        for (const y of h > 27 ? [5, 17] : [5]) {
          const on = n > 0.4 && hash(i, q + y) > 0.35;
          rect(x0 + a + q - 1, top + y, 6, 8, 4.7 - L);
          rect(x0 + a + q, top + y + 1, 4, 7, on ? 2.9 : 1.1, on ? 3 : 0);
          rect(x0 + a + q - 1, top + y + 7, 6, 1, 0.6);
        }
    }),
  );
}

// the sea, deep far away and turquoise by the sand
function beach(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.6;
  rect(
    x - 130,
    116 + dy,
    262,
    30,
    (i, j) => {
      const w = Math.sin(i * 0.22 + T * 0.9 + j * 1.7) + Math.sin(i * 0.09 - T * 0.5 + j * 0.9);
      return mix(2.0 + j * 0.055, 0.9 + j * 0.03, n) + (w > 1.35 ? 1.1 : w > 0.9 ? 0.45 : 0) - r * 0.4;
    },
    0,
  );
  for (let q = -130; q < 132; q++) {
    const y = 141 + 2.2 * Math.sin(q * 0.05) + 1.6 * Math.sin(T * 0.8);
    rect(x + q, y + dy, 1, 3, mix(5, 3, n) - r * 0.4);
    rect(x + q, y + 3 + dy, 1, 156 - y, (i, j) => (j < 2 ? 2.1 : hash(q >> 1, j >> 1) > 0.86 ? 2.4 : 3) - n * 0.9 - r * 0.4, 3);
  }
  // a sailboat
  const bx = x - 74 + 8 * Math.sin(T * 0.1),
    by = 121 + dy;
  cut(() => {
    rect(bx - 6, by, 13, 3, 1.9 - L * 0.6, 1);
    for (let j = 0; j < 15; j++) rect(bx - j * 0.4, by - 16 + j, 1 + j * 0.65, 1, 4.9 - L);
  });
}

function palm(x, y, tx, ty, size, s, T) {
  const L = s.n * 0.6 + s.r * 0.2,
    sway = (s.r > 0.3 ? 2.2 : 1) * Math.sin(T * 1.1);
  const bend = (u) => mix(x, tx + sway * 0.6, u) + Math.sin(u * Math.PI) * (tx - x) * -0.55;
  cut(() => {
    for (let j = 0; j <= y - ty; j++) {
      const u = j / (y - ty),
        w = u < 0.08 ? 3 : u < 0.5 ? 2 : 1;
      rect(bend(u) - w, y - j, w * 2 + 1, 1, (i) => (j % 5 == 0 ? 0.8 : i <= w ? 2 : 1.3) - L * 0.7, 3);
    }
  });
  const c = bend(1);
  for (const [a, k] of [
    [-2.75, 0],
    [-0.4, 0],
    [-1.95, 1],
    [-1.2, 1],
    [-3.35, 1],
    [0.2, 1],
    [-1.57, 2],
  ])
    cut(() => {
      for (let q = 0; q <= size; q++) {
        const u = q / size,
          fx = c + Math.cos(a) * q + sway * u,
          fy = ty + Math.sin(a) * q * 0.75 + u * u * size * 0.62;
        const leaf = Math.round(5.5 * Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI) + 0.5);
        for (let j = -1; j <= leaf; j++)
          if (j < leaf - 1 || q % 2) px(fx, fy + j, (j < 1 ? 2.8 : j < 3 ? 2 : 1.3) - L - (k ? 0 : 0.4), 4);
      }
    });
  cut(() => {
    for (const [a, b] of [
      [-2, 2],
      [2, 3],
      [0, 4],
    ])
      disc(c + a, ty + b, 1.6, 1.4 - L * 0.5, 3);
  });
}

// the cathedral and its two yellow spires
function guadalajara(x, dy, s, T) {
  const n = s.n,
    L = n * 0.45;
  ridge(
    [
      [-130, 10],
      [-90, 20],
      [-50, 15],
      [-10, 24],
      [40, 18],
      [80, 27],
      [130, 14],
    ],
    x,
    142 + dy,
    (a, j) => [mix(2.9, 1.2, n) - (j < 1 ? -0.4 : 0) - s.r * 0.4, 0],
  );
  blocks(
    [
      [-124, 20, 24, 0],
      [-102, 14, 38, 2],
      [-86, 16, 20, 0],
      [-68, 14, 28, 0],
      [54, 15, 24, 0],
      [71, 13, 42, 1],
      [86, 18, 22, 0],
      [106, 16, 34, 2],
    ],
    x,
    dy,
    s,
    T,
  );
  birds(x, dy, s, T);
  bushes(x, dy, s, 44);
  lamp(x, 132 + dy, s, 56, 1.2);
  cut(() => {
    // the dome, behind
    for (let j = 0; j < 14; j++) {
      const w = Math.round(12 * Math.sqrt(1 - ((14 - j) / 14.5) ** 2));
      rect(
        x - w,
        90 + j + dy,
        w * 2 + 1,
        1,
        (i) => ((((i - w) / Math.max(w, 1)) * 2.4 + 6) % 0.8 < 0.16 ? 1.5 - L : i < w * 0.8 ? 2.9 - L : 2 - L),
        3,
      );
    }
    rect(x - 2, 84 + dy, 5, 6, (i) => (i == 2 ? 1.6 : 4.4 - i * 0.2) - L);
    rect(x - 1, 82 + dy, 3, 2, 2.8 - L, 3);
    rect(x, 78 + dy, 1, 4, 2.6, 3);
    rect(x - 12, 104 + dy, 25, 8, (i, j) => (j < 1 ? 4.7 : i % 6 == 3 && j > 2 ? 1.8 : 3.8) - L);
  });
  cut(() => {
    // the front
    rect(x - 20, 112 + dy, 41, 34, (i, j) => (j < 2 ? 4.9 : j == 14 ? 3.2 : 4.4 - i * 0.012) - L);
    for (let j = 0; j < 9; j++) rect(x - 1 - j * 1.5, 103 + j + dy, 3 + j * 3, 1, (i) => (i < 1 || i > 1 + j * 3 ? 4.9 : 4) - L);
    disc(x, 109 + dy, 2, n > 0.4 ? 2.9 : 1.6, n > 0.4 ? 3 : 0);
    for (const q of [-14, 0, 14]) {
      arch(x + q - (q ? 2 : 3), (q ? 134 : 131) + dy, q ? 5 : 7, q ? 12 : 15, n);
      arch(x + q - 1, 118 + dy, 3, 6, n);
    }
    for (const q of [-8, 7]) rect(x + q, 114 + dy, 2, 32, 4.9 - L);
    for (const d of [-1, 1]) {
      const c = x + d * 29;
      rect(c - 9, 104 + dy, 19, 42, (i, j) => (j < 2 || j == 20 ? 4.9 : i < 3 ? 4.7 : i > 14 ? 3.2 : 4.1) - L);
      for (const q of [-4, 2]) arch(c + q, 109 + dy, 3, 9, n);
      arch(c - 2, 130 + dy, 5, 9, n, false);
      // the spire: yellow tiles with blue stripes
      for (let j = 0; j < 40; j++) {
        const w = Math.round((j / 39) ** 1.12 * 7.4);
        rect(c - w, 64 + j + dy, w * 2 + 1, 1, (i) => (j % 8 == 7 ? 1.3 : i <= w * 0.9 ? 3 : 2) - L, 3);
      }
      rect(c, 58 + dy, 1, 7, 2.7, 3);
      rect(c - 1, 60 + dy, 3, 1, 2.7, 3);
      for (const q of [-8, 8]) {
        rect(c + q, 97 + dy, 1, 2, 2.8 - L, 3);
        rect(c + q - 1, 99 + dy, 3, 5, 4.6 - L);
      }
    }
    rect(x - 42, 146 + dy, 85, 3, 4.5 - L);
    rect(x - 46, 149 + dy, 93, 3, 3.7 - L);
    rect(x - 50, 152 + dy, 101, 3, 3 - L);
  });
}

// Cerro de la Silla over the city
function monterrey(x, dy, s, T) {
  const n = s.n,
    r = s.r;
  ridge(
    [
      [-130, 44],
      [-105, 50],
      [-80, 40],
      [-40, 30],
      [130, 20],
    ],
    x,
    142 + dy,
    (a, j) => [mix(3.1, 1.3, n) - r * 0.4 + (j < 1 ? 0.4 : 0), 0],
  );
  const S = [
    [-126, 4],
    [-104, 12],
    [-84, 22],
    [-66, 36],
    [-54, 47],
    [-46, 50],
    [-39, 57],
    [-31, 71],
    [-26, 74],
    [-22, 71],
    [-17, 77],
    [-12, 75],
    [-6, 63],
    [1, 53],
    [10, 47],
    [20, 46],
    [29, 51],
    [36, 59],
    [41, 61],
    [47, 56],
    [54, 58],
    [61, 51],
    [74, 38],
    [92, 25],
    [112, 13],
    [130, 6],
  ];
  cut(() =>
    ridge(S, x, 143 + dy, (a, j, h, up) => {
      // gullies that open towards the foot, and bare rock only at the top
      const c = a < 14 ? -20 : 42,
        g = Math.sin(((a - c) / (9 + j * 0.42)) * 7 + Math.sin(j * 0.17) * 0.5);
      const side = a < c ? 0.4 : -0.3,
        rock = 9 + 4 * Math.sin(a * 0.55) + 3 * hash(a >> 1, 3) - (h < 45 ? 12 : 0);
      if (j < rock) return [mix(3.1, 1.7, n) + side * 1.3 + (g > 0.4 ? 0.5 : g < -0.5 ? -0.7 : 0) - r * 0.4, 0];
      return [
        mix(1.75, 0.75, n) +
          side * 0.8 +
          (g > 0.55 ? 0.4 : g < -0.55 ? -0.5 : 0) +
          (hash(a >> 1, j >> 1) > 0.88 ? -0.35 : 0) -
          r * 0.3,
        4,
      ];
    }),
  );
  if (n < 0.5 || r > 0.4)
    for (let i = 0; i < 3; i++) {
      const c = ((i * 97 + 40 + T * 1.6) % 300) - 150 + x,
        y = 96 + i * 9 + dy;
      for (let q = -14; q < 15; q++) rect(c + q, y - Math.round(2.5 * Math.sqrt(1 - (q / 15) ** 2)), 1, 3, mix(4.5, 2, n) - r);
    }
  birds(x, dy, s, T, 14);
  blocks(
    [
      [-124, 17, 40, 0],
      [-105, 12, 62, 1],
      [-91, 16, 30, 0],
      [-73, 13, 46, 2],
      [-58, 14, 26, 0],
      [-42, 11, 34, 0],
      [-29, 15, 20, 0],
      [-12, 12, 27, 2],
      [2, 16, 18, 0],
      [20, 12, 30, 0],
      [34, 15, 22, 0],
      [51, 13, 40, 3],
      [66, 16, 26, 0],
      [84, 12, 72, 2],
      [98, 14, 36, 0],
      [113, 14, 52, 1],
    ],
    x,
    dy,
    s,
    T,
  );
  bushes(x, dy, s, -1, 4);
}

// the cathedral, the volcanoes and the colorful streets
function puebla(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.45;
  const snow = (line, low) => (a, j, h, up) => {
    const lit = up > 0;
    return j < h * line + 3 * Math.sin(a * 0.8)
      ? [mix(lit ? 4.9 : 3.9, lit ? 3 : 2.3, n) - r, 0]
      : [mix(lit ? low + 0.4 : low, 1.35, n) - r * 0.5, 0];
  };
  ridge(
    [
      [18, 0],
      [40, 22],
      [52, 34],
      [60, 32],
      [72, 42],
      [86, 40],
      [98, 30],
      [108, 33],
      [130, 10],
    ],
    x,
    142 + dy,
    snow(0.42, 2.8),
  );
  ridge(
    [
      [-130, 12],
      [-112, 24],
      [-94, 44],
      [-80, 64],
      [-74, 70],
      [-68, 69],
      [-60, 62],
      [-44, 42],
      [-24, 24],
      [6, 6],
      [14, 0],
    ],
    x,
    142 + dy,
    snow(0.4, 2.7),
  );
  // the smoke of Popocatepetl
  for (let i = 0; i < 9; i++) {
    const u = (i / 9 + T * 0.03) % 1;
    disc(
      x - 71 + u * 34 + 2 * Math.sin(i * 2 + T * 0.4),
      71 - u * 24 + dy,
      2 + u * 6,
      (m, o) => mix(o < 0 ? 4.6 : 3.8, o < 0 ? 2.3 : 1.8, n) - r,
      0,
      0.8,
    );
  }
  birds(x, dy, s, T);
  lamp(x, 132 + dy, s, 56, 1.2);
  houses(
    [
      [-122, 21, 26, 1],
      [-101, 18, 32, 3],
      [-83, 20, 24, 5],
      [-63, 19, 30, 1],
      [45, 20, 28, 3],
      [65, 18, 34, 4],
      [83, 20, 25, 1],
      [103, 20, 31, 3],
    ],
    x,
    dy,
    s,
  );
  cut(() => {
    // the tiled dome, behind
    for (let j = 0; j < 15; j++) {
      const w = Math.round(14 * Math.sqrt(1 - ((15 - j) / 15.5) ** 2));
      rect(
        x - w,
        91 + j + dy,
        w * 2 + 1,
        1,
        (i) => ((i - w + j + 60) % 6 < 1 || (i - w - j + 60) % 6 < 1 ? 1.4 : i < w * 1.3 ? 2.9 : 2.1) - L,
        3,
      );
    }
    rect(x - 2, 84 + dy, 5, 7, (i) => (i == 2 ? 1.5 : 4.4 - i * 0.2) - L);
    rect(x - 1, 82 + dy, 3, 2, 2.8 - L, 3);
    rect(x, 77 + dy, 1, 5, 2.7, 3);
    rect(x - 14, 106 + dy, 29, 8, (i, j) => (j < 1 ? 4.4 : i % 6 == 4 && j > 2 ? 1.6 : 3.3) - L);
  });
  cut(() => {
    rect(x - 24, 114 + dy, 49, 32, (i, j) => (j < 2 ? 4.5 : j == 13 ? 2.6 : 3.4) - L);
    for (let j = 0; j < 6; j++) rect(x - 2 - j * 1.5, 108 + j + dy, 5 + j * 3, 1, 3.9 - L);
    for (const q of [-16, 0, 16]) {
      rect(x + q - 5, 128 + dy, 11, 18, 4.5 - L);
      arch(x + q - 3, 131 + dy, 7, 15, n);
      rect(x + q - 2, 118 + dy, 5, 6, 4.4 - L);
      arch(x + q - 1, 119 + dy, 3, 5, n);
    }
    for (const d of [-1, 1]) {
      const c = x + d * 31;
      rect(c - 7, 100 + dy, 15, 46, (i, j) => (j < 1 || j == 22 ? 4.6 : i < 3 ? 4 : i > 11 ? 2.4 : 3.2) - L);
      rect(c - 6, 84 + dy, 13, 16, (i, j) => (j < 2 || j == 15 ? 4.6 : i < 2 ? 4.1 : i > 9 ? 2.6 : 3.4) - L);
      rect(c - 5, 70 + dy, 11, 14, (i, j) => (j < 2 || j == 13 ? 4.6 : i < 2 ? 4.1 : i > 7 ? 2.6 : 3.5) - L);
      for (const q of [-3, 2]) {
        arch(c + q, 88 + dy, 2, 8, n);
        arch(c + q, 74 + dy, 2, 7, n);
      }
      arch(c - 1, 108 + dy, 3, 6, n, false);
      arch(c - 1, 128 + dy, 3, 7, n, false);
      for (let j = 0; j < 6; j++) {
        const w = Math.round(4.5 * Math.sqrt(1 - ((6 - j) / 6.5) ** 2));
        rect(c - w, 64 + j + dy, w * 2 + 1, 1, (i) => (i < w ? 2.9 : 2) - L, 3);
      }
      rect(c - 1, 60 + dy, 3, 4, 4.4 - L);
      rect(c, 53 + dy, 1, 7, 2.7, 3);
      rect(c - 1, 55 + dy, 3, 1, 2.7, 3);
    }
    rect(x - 42, 146 + dy, 85, 3, 4.2 - L);
    rect(x - 46, 149 + dy, 93, 3, 3.5 - L);
    rect(x - 50, 152 + dy, 101, 3, 2.9 - L);
  });
}

// the aqueduct
function queretaro(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.75 + r * 0.25,
    k = RAMP.quarry;
  ridge(
    [
      [-130, 26],
      [-80, 18],
      [-30, 30],
      [20, 20],
      [70, 34],
      [130, 22],
    ],
    x,
    142 + dy,
    (a, j) => [mix(2.9, 1.2, n) + (j < 1 ? 0.4 : 0) - r * 0.4, 0],
  );
  blocks(
    [
      [-122, 18, 18, 0],
      [-100, 14, 26, 0],
      [-82, 18, 16, 0],
      [-60, 12, 24, 2],
      [-44, 16, 17, 0],
      [30, 16, 18, 0],
      [50, 13, 28, 0],
      [66, 18, 17, 0],
      [88, 13, 24, 0],
      [104, 18, 19, 0],
    ],
    x,
    dy,
    s,
    T,
  );
  birds(x, dy, s, T, 18);
  // a church, seen through the arches
  cut(() => {
    rect(x - 13, 124 + dy, 27, 22, (i, j) => (j < 1 ? 4.8 : i > 20 ? 3.2 : 4.1) - n * 0.6, 0);
    for (let j = 0; j < 10; j++) {
      const w = Math.round(9 * Math.sqrt(1 - ((10 - j) / 10.5) ** 2));
      rect(x - w, 114 + j + dy, w * 2 + 1, 1, (i) => (i < w ? 1.9 : 1.3) - n * 0.4, 1);
    }
    rect(x - 1, 109 + dy, 3, 5, 4.6 - n * 0.6);
    rect(x, 105 + dy, 1, 4, 2.7, 3);
    arch(x - 2, 135 + dy, 5, 11, n);
    for (const q of [-9, 7]) arch(x + q, 129 + dy, 3, 5, n);
  });
  bushes(x, dy, s, 16);
  for (let i = -6; i <= 6; i++) lamp(x + 13 + i * 26, 142 + dy, s, 26, 1.1);
  cut(() => {
    const gap = 26;
    for (let a = -130; a < 131; a++) {
      const i = Math.floor((a + 13) / gap),
        m = a + 13 - i * gap - 13; // -13..12, 0 is the middle of the arch
      const pier = Math.abs(m) > 9;
      const under = 82 + 10 - Math.sqrt(Math.max(0, 100 - m * m)); // the round top of the opening
      for (let y = 70; y < 152; y++) {
        if (!pier && y > under) continue;
        const side = m > 0 ? m - 10 : m + 16; // 0..5 inside a pier
        let v = pier && y > 82 ? (side < 1 ? 3 : side < 3 ? 2.5 : side > 4 ? 1.1 : 1.8) : 2.3;
        if ((y * 1 + (((a + 200) >> 2) % 2) * 2) % 5 == 0) v -= 0.45;
        if (y < 72) v = 3.2;
        else if (y == 74) v = 1.2;
        else if (!pier && y > under - 2) v = 3;
        if (y == 92 && pier) v = 3.2;
        if (y > 146) v += 0.3;
        px(x + a, y + dy, v - L + (n > 0.4 ? cl((y - 96) / 50) * 0.9 : 0), k);
      }
    }
  });
  // bougainvilleas at the foot
  for (const a of [-91, -39, 39, 91])
    cut(() => {
      for (const [q, w, u] of [
        [0, 0, 6],
        [-6, 3, 4],
        [6, 3, 5],
      ])
        disc(
          x + a + q,
          146 + w + dy,
          u,
          (m, o) => (hash(m + a, o) > 0.35 ? (m + o < 0 ? 2.5 : 1.7) : 1.2) - n * 0.7,
          hash(q, a) > 0.6 ? 4 : RAMP.pink,
        );
    });
}

// palm trees and hotels by the sea
function cancun(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.6;
  // hotels along the coast
  [
    [22, 14, 20],
    [37, 16, 32],
    [54, 13, 24],
    [68, 20, 40],
    [89, 15, 28],
    [105, 18, 36],
  ].forEach(([a, w, h], i) => {
    for (let I = 0; I < w; I++) {
      const top = i % 2 ? Math.round(Math.abs(I - w / 2) * 0.9) : 0;
      for (let y = 116 - h + top; y < 118; y++) {
        const win = (y - 116 + h) % 3 == 1 && I > 0 && I < w - 1;
        const on = hash(i * 40 + (I >> 1), y) < 0.45;
        px(x + a + I, y + dy, win ? (n > 0.35 ? (on ? 4.8 : 1.2) : 2.9) : mix(I < w * 0.7 ? 4.5 : 3.7, 1.7, n) - r * 0.6);
      }
    }
  });
  birds(x, dy, s, T, 10);
  beach(x, dy, s, T);
  // umbrellas
  for (const [a, k] of [
    [-52, 1],
    [62, 3],
    [92, 1],
  ])
    cut(() => {
      rect(x + a, 138 + dy, 1, 13, 4.4 - L);
      for (let j = 0; j < 6; j++) {
        const w = Math.round(3 + j * 1.5);
        rect(x + a - w, 133 + j + dy, w * 2 + 1, 1, (i) => (Math.floor(((i - w) / w) * 2.5 + 5) % 2 ? 4.9 - L : 2.4 - L), 0);
        for (let i = -w; i <= w; i++) if (Math.floor((i / w) * 2.5 + 5) % 2 == 0) px(x + a + i, 133 + j + dy, 2.3 - L, k);
      }
    });
  palm(x + 5, 152 + dy, x - 3, 84 + dy, 27, s, T);
  palm(x - 98, 153 + dy, x - 88, 98 + dy, 21, s, T + 2);
}

// a quiet town with its clock tower, for anywhere in the world
function town(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.45;
  ridge(
    [
      [-130, 20],
      [-90, 34],
      [-50, 24],
      [-10, 38],
      [35, 26],
      [80, 40],
      [130, 24],
    ],
    x,
    142 + dy,
    (a, j) => [mix(2.9, 1.2, n) + (j < 1 ? 0.4 : 0) - r * 0.4, 0],
  );
  ridge(
    [
      [-130, 22],
      [-95, 14],
      [-55, 22],
      [-15, 12],
      [30, 20],
      [70, 13],
      [130, 24],
    ],
    x,
    143 + dy,
    (a, j) => [mix(1.9, 0.8, n) + (j < 2 ? 0.5 : 0) - r * 0.3, 4],
  );
  birds(x, dy, s, T);
  houses(
    [
      [-120, 23, 20, 3],
      [-94, 22, 24, 1],
      [-68, 24, 19, 5],
      [46, 24, 23, 1],
      [73, 22, 19, 3],
      [98, 24, 24, 5],
    ],
    x,
    dy,
    s,
    true,
  );
  for (const a of [-36, 34])
    cut(() => {
      rect(x + a - 1, 132 + dy, 3, 15, 1.4 - n * 0.4, 3);
      for (const [q, w, u] of [
        [0, 0, 10],
        [-6, 5, 6],
        [6, 5, 6],
      ])
        disc(x + a + q, 122 + w + dy, u, (m, o) => (m + o < -u * 0.5 ? 2.6 : m + o > u * 0.5 ? 1 : 1.7) - n * 0.5, 4);
    });
  lamp(x, 130 + dy, s, 50, 1.2);
  cut(() => {
    rect(x - 9, 92 + dy, 19, 54, (i, j) => (j == 24 || j == 38 ? 3 : i < 3 ? 4.7 : i > 14 ? 3.2 : 4.1) - L);
    rect(x - 11, 90 + dy, 23, 3, 4.8 - L);
    for (let j = 0; j < 22; j++) {
      const w = Math.round((j / 21) * 10);
      rect(x - w, 68 + j + dy, w * 2 + 1, 1, (i) => (j % 6 == 5 ? 1.2 : i < w ? 2.3 : 1.6) - L, 1);
    }
    rect(x, 62 + dy, 1, 6, 2.7, 3);
    rect(x + 1, 62 + dy, 5, 3, 2.6, 3);
    disc(x, 103 + dy, 7, n > 0.4 ? 3 : 4.9, n > 0.4 ? 3 : 0);
    line(x, 103 + dy, x, 98 + dy, 0.4);
    line(x, 103 + dy, x + 3, 105 + dy, 0.4);
    for (const q of [-5, 3]) arch(x + q, 119 + dy, 3, 8, n);
    arch(x - 3, 133 + dy, 7, 13, n);
    rect(x - 14, 146 + dy, 29, 3, 4.2 - L);
    rect(x - 18, 149 + dy, 37, 4, 3.4 - L);
  });
}

// snowy peaks, pines and a cabin
function mountains(x, dy, s, T) {
  const n = s.n,
    r = s.r,
    L = n * 0.5;
  const peaks = (line, low) => (a, j, h, up) => {
    const lit = up > 0;
    return j < h * line + 4 * Math.sin(a * 0.7)
      ? [mix(lit ? 5 : 3.8, lit ? 3 : 2.2, n) - r, 0]
      : [mix(lit ? low + 0.5 : low, 1.2, n) - r * 0.4, 0];
  };
  ridge(
    [
      [-130, 40],
      [-112, 58],
      [-104, 55],
      [-84, 34],
      [-62, 50],
      [-54, 46],
      [-30, 24],
      [34, 26],
      [58, 52],
      [66, 48],
      [80, 62],
      [90, 58],
      [112, 34],
      [130, 46],
    ],
    x,
    142 + dy,
    peaks(0.4, 2.7),
  );
  cut(() =>
    ridge(
      [
        [-64, 4],
        [-44, 28],
        [-34, 34],
        [-16, 62],
        [-8, 68],
        [0, 80],
        [6, 77],
        [14, 60],
        [24, 52],
        [40, 28],
        [62, 4],
      ],
      x,
      143 + dy,
      peaks(0.45, 2.1),
    ),
  );
  birds(x, dy, s, T, 14);
  ridge(
    [
      [-130, 16],
      [-70, 10],
      [0, 7],
      [70, 12],
      [130, 18],
    ],
    x,
    147 + dy,
    (a, j) => [mix(2.1, 1, n) + (j < 1 ? 0.6 : 0) - r * 0.3, 4],
  );
  const pine = (a, y, h) =>
    cut(() => {
      rect(x + a - 1, y - 4 + dy, 3, 5, 1.2, 3);
      for (let j = 0; j < h; j++) {
        const w = 1 + (j % 9) * 0.55 + j * 0.16;
        rect(x + a - w, y - 4 - h + j + dy, w * 2 + 1, 1, (i) => (j % 9 > 7 ? 0.8 : i < w ? 2.1 : 1.4) - n * 0.4, 4);
      }
    });
  for (const [a, y, h] of [
    [-112, 145, 34],
    [-94, 149, 28],
    [-76, 146, 36],
    [-55, 150, 26],
    [-38, 148, 32],
    [42, 149, 32],
    [58, 146, 26],
    [76, 150, 36],
    [96, 146, 30],
    [114, 149, 34],
  ])
    pine(a, y, h);
  lamp(x, 138 + dy, s, 40, 1.4);
  cut(() => {
    rect(x - 15, 130 + dy, 31, 20, (i, j) => (j % 4 == 3 ? 1 : i > 26 ? 1.6 : 2.3) - L, RAMP.wood);
    rect(x + 8, 114 + dy, 5, 9, (i, j) => (j < 1 ? 4 : 2.6) - L);
    for (let j = 0; j < 13; j++)
      rect(x - 6 - j, 118 + j + dy, 13 + j * 2, 1, (i) => (j < 3 || i < 3 ? 4.8 : j == 12 ? 1.4 : 2) - L, j < 3 ? 0 : 1);
    arch(x - 3, 137 + dy, 7, 13, n);
    for (const q of [-12, 7]) arch(x + q, 135 + dy, 6, 6, n);
  });
  for (let i = 0; i < 5; i++) {
    const u = (i / 5 + T * 0.06) % 1;
    disc(x + 10 + u * 12 + Math.sin(i + T * 0.5), 111 - u * 22 + dy, 1.5 + u * 3.5, mix(4.4, 2.4, n) - r);
  }
}

// a lighthouse by the sea
function coast(x, dy, s, T) {
  const n = s.n,
    L = n * 0.5;
  birds(x, dy, s, T, 10);
  beach(x, dy, s, T);
  cut(() =>
    ridge(
      [
        [-34, 3],
        [-26, 14],
        [-12, 21],
        [12, 22],
        [24, 15],
        [34, 10],
        [44, 2],
      ],
      x,
      152 + dy,
      (a, j) => (j < 4 ? [2.2 - n * 0.7, 4] : [2.7 + (hash(a >> 2, j >> 2) > 0.6 ? 0.6 : 0) - (a > 12 ? 0.6 : 0) - n * 1.1, 0]),
    ),
  );
  if (n > 0.4) {
    // the beam goes round
    const turn = Math.sin(T * 0.7);
    for (let q = 6; q < 110; q++)
      for (let j = -q * 0.11; j <= q * 0.11; j++) {
        const X = Math.round(x + q * turn),
          y = Math.round(74 + j + dy);
        if (X >= clip[0] && X < clip[2] && y >= clip[1] && y < clip[3]) V[y * W + X] += 0.9 * (1 - q / 110) * n * Math.abs(turn);
      }
    add(x, 74 + dy, 26, 2.2 * n);
  }
  cut(() => {
    for (let j = 0; j < 50; j++) {
      const w = Math.round(6 + j * 0.07),
        red = Math.floor(j / 10) % 2 == 0;
      rect(
        x - w,
        82 + j + dy,
        w * 2 + 1,
        1,
        (i) => (red ? (i < 3 ? 2.6 : i > w * 1.5 ? 1.5 : 2.1) : i < 3 ? 5 : i > w * 1.5 ? 3.4 : 4.4) - L,
        red ? 1 : 0,
      );
    }
    rect(x - 8, 80 + dy, 17, 2, 4.6 - L);
    rect(x - 4, 70 + dy, 9, 10, (i) => (i % 4 == 0 ? 1.2 : n > 0.4 ? 3 : 3.6), n > 0.4 ? 3 : 0);
    for (let j = 0; j < 6; j++) rect(x - 1 - j, 64 + j + dy, 3 + j * 2, 1, (i) => (i < 2 + j ? 2.4 : 1.7) - L, 1);
    rect(x, 60 + dy, 1, 4, 2.7, 3);
    for (const y of [95, 114]) arch(x - 1, y + dy, 3, 5, n);
  });
}

// What stands behind the scenes. narrow: how far it moves aside so a small window shows its best part.
// reach: up to how many km away it's still "your city". bus: its color. abroad: outside Mexico, no taco stand or water tank.
const CITIES = {
  cdmx: { name: 'Mexico City', latitude: 19.427, longitude: -99.168, reach: 45, draw: mexicoCity, bus: 1 },
  guadalajara: {
    name: 'Guadalajara',
    latitude: 20.677,
    longitude: -103.347,
    reach: 50,
    draw: guadalajara,
    narrow: 15,
    bus: RAMP.purple,
  },
  monterrey: { name: 'Monterrey', latitude: 25.669, longitude: -100.31, reach: 50, draw: monterrey, narrow: 22, bus: 4 },
  puebla: { name: 'Puebla', latitude: 19.043, longitude: -98.198, reach: 40, draw: puebla, narrow: 13, bus: 5 },
  queretaro: { name: 'Querétaro', latitude: 20.593, longitude: -100.39, reach: 40, draw: queretaro, bus: RAMP.ginger },
  cancun: { name: 'Cancún', latitude: 21.161, longitude: -86.851, reach: 80, draw: cancun, beach: true },
  paris: { name: 'Paris', latitude: 48.858, longitude: 2.294, reach: 40, draw: paris, bus: 4, abroad: true },
  london: { name: 'London', latitude: 51.501, longitude: -0.125, reach: 45, draw: london, bus: 1, abroad: true },
  rome: { name: 'Rome', latitude: 41.89, longitude: 12.492, reach: 40, draw: rome, bus: RAMP.ginger, abroad: true },
  madrid: { name: 'Madrid', latitude: 40.42, longitude: -3.689, reach: 45, draw: madrid, bus: 5, abroad: true },
  newYork: { name: 'New York', latitude: 40.713, longitude: -74.006, reach: 60, draw: newYork, bus: 5, abroad: true },
  sanFrancisco: {
    name: 'San Francisco',
    latitude: 37.775,
    longitude: -122.419,
    reach: 60,
    draw: sanFrancisco,
    bus: RAMP.ginger,
    abroad: true,
  },
  buenosAires: {
    name: 'Buenos Aires',
    latitude: -34.604,
    longitude: -58.382,
    reach: 50,
    draw: buenosAires,
    bus: 4,
    abroad: true,
  },
  rio: {
    name: 'Rio de Janeiro',
    latitude: -22.949,
    longitude: -43.155,
    reach: 50,
    draw: rio,
    narrow: -6,
    beach: true,
    abroad: true,
  },
  tokyo: { name: 'Tokyo', latitude: 35.69, longitude: 139.692, reach: 60, draw: tokyo, narrow: 24, bus: 4, abroad: true },
  cairo: { name: 'Cairo', latitude: 30.044, longitude: 31.236, reach: 45, draw: cairo, bus: 1, abroad: true },
  // anywhere else: only the drawing, the weather is the one where you are
  coast: { name: 'The coast', draw: coast, beach: true, abroad: true },
  mountains: { name: 'The mountains', draw: mountains, bus: 1, abroad: true },
  town: { name: 'A town', draw: town, bus: 4, abroad: true },
};
const HIGH = 1500; // meters: from here on, mountains
let CITY = 'cdmx';
const here = () => CITIES[CITY];

function kmBetween(a, b) {
  const rad = Math.PI / 180;
  const u = Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2;
  const v = Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(u + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * v));
}
// The closest city that is within reach or, if there is none, a landscape
function cityNear(place) {
  if (!place) return 'town';
  const [near] = Object.entries(CITIES)
    .filter(([, c]) => c.reach)
    .map(([id, c]) => [id, kmBetween(place, c), c.reach])
    .filter(([, km, reach]) => km <= reach)
    .sort((a, b) => a[1] - b[1]);
  return near?.[0] ?? (place.elevation >= HIGH ? 'mountains' : 'town');
}
