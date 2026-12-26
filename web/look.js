// How you look: skin, hair, clothes and accessories. Whoever has no "hair" of their own in a scene is you.
// While LOOK is null, nobody has opened the closet and you look as always.

let LOOK = null; // { skin, hair, color, top, cloth, extra, beard, mustache, pet }: ids from here and from pets.js

// More ramps, after the ones in palettes.js. RAMP.pink is the number that px() takes
const RAMP = { red: 1, medium: 2, yellow: 3, green: 4, blue: 5 };
for (const [name, tones] of Object.entries({
  black: ['#0b0a14', '#211d2e', '#3d3750', '#6d6687'],
  brown: ['#1c0c08', '#3d1c0e', '#64351a', '#96602f'],
  ginger: ['#5a1c0c', '#b0431a', '#ee7a30', '#ffb070'],
  pink: ['#6b1748', '#c93a86', '#ff74b4', '#ffc6e0'],
  purple: ['#2c1660', '#5f36b8', '#9268ee', '#cbb2ff'],
  gray: ['#23262f', '#555b6b', '#8f96a6', '#d5dae3'],
  light: ['#8a4a3a', '#e39c7c', '#ffd3b4', '#fff1e2'],
  tan: ['#43200f', '#94532b', '#c98350', '#eab482'],
  dark: ['#24100c', '#5a3020', '#8a5437', '#b98260'],
  wood: ['#2a130c', '#5b2f1a', '#8f522b', '#c08048'], // brown fur and furniture
}))
  RAMP[name] = EX.push(tones.map(hex));

const HATS = ['cap', 'beanie', 'hat'];
const covered = (look) => look.helmet || HATS.includes(look.extra);

/* ---------- head ---------- */
// The same face as HEAD, without hair
const FACE = [
  '................',
  '................',
  '................',
  '....sssssss.....',
  '...sssssssss....',
  '..ssssssssssss..',
  '..ssssssssssss..',
  '..sssssesssess..',
  '.sSssssesssess..',
  '.sSsssssssssss..',
  '..SssccsssssccS.',
  '..Sssssssmmss...',
  '...SSsssssss....',
  '.....SSSSSS.....',
];
const inSkin = (look, draw) => {
  const before = skinRamp;
  skinRamp = RAMP[look.skin] || 2;
  try {
    draw();
  } finally {
    skinRamp = before;
  }
};
// For the bits of your body that a scene draws by hand
const asYou = (draw) => (LOOK ? inSkin(LOOK, draw) : draw());

function lookHead(x, y, o) {
  const look = o.helmet ? { ...o.look, helmet: true } : o.look;
  inSkin(look, () => paintHead(x, y, { ...o, look }));
}
function paintHead(x, y, o) {
  const L = o.look;
  const k = RAMP[L.color] || RAMP.black;
  const [dim, mid, lit] = [1.1, 1.7, 2]; // tones of the hair
  const extra = o.sleep || o.bare || (L.helmet && L.extra !== 'glasses') ? '' : L.extra;
  const hat = L.helmet || HATS.includes(extra);
  const hair = L.hair;

  // what is behind the face
  if (hair === 'long') rect(x - 8, y + 4, 5, 9, (i) => (i < 1 ? dim : mid), k);
  if (hair === 'braids') rect(x - 8, y + 6, 4, 6, mid, k);
  if (hair === 'ponytail') {
    if (hat) {
      disc(x - 9, y + 8, 3, mid, k);
      rect(x - 12, y + 9, 4, 9, (i) => (i < 2 ? dim : mid), k);
    } else {
      disc(x - 10, y + 6, 4, (i, j) => (i + j < 0 ? lit : mid), k);
      rect(x - 13, y + 7, 5, 11, (i) => (i < 2 ? dim : mid), k);
    }
  }
  const frizz = (i, j) => ((i + j) % 3 ? mid : dim);
  if (hair === 'afro')
    if (hat) {
      disc(x - 7, y + 8, 5, frizz, k);
      disc(x + 6, y + 7, 3, frizz, k);
    } else disc(x - 1, y + 4, 11, (i, j) => (hash(i, j) > 0.75 || i + j < -9 ? lit : frizz(i, j)), k);
  if (hair === 'curly' && hat) {
    disc(x - 7, y + 7, 4, (i, j) => (i + j < -2 ? lit : mid), k);
    disc(x - 6, y + 11, 3, mid, k);
  }

  const full = !hat && ['short', 'long', 'ponytail', 'braids'].includes(hair);
  const closed = o.sleep || (o.T * 0.37 + (o.seed || 0)) % 1 < 0.045;
  spr(full ? HEAD : FACE, x - 8, y, {
    h: [mid, k],
    H: [lit, k],
    s: [2, 2],
    S: [1.2, 2],
    e: closed ? [1.2, 2] : [0],
    c: [2.2, 1],
    m: [1, 1],
  });

  // the hair in front. Under a hat only what would stick out
  if (hat && hair !== 'mohawk') {
    rect(x - 7, y + 4, 4, 5, (i) => (i < 1 ? dim : mid), k);
    rect(x - 3, y + 4, 9, 2, mid, k);
    if (hair === 'curly') for (const q of [-2, 1, 4]) disc(x + q, y + 5, 1, mid, k);
  }
  if (!hat && hair === 'afro')
    for (let i = -6; i < 6; i++) disc(x + i, y + 2 - Math.abs(i) * 0.1, 2, (p, q) => ((p + q + i) % 3 ? mid : dim), k);
  if (!hat && hair === 'curly')
    for (const [p, q, r] of [
      [-7, 6, 3],
      [-7, 2, 4],
      [-3, 0, 4],
      [2, -1, 4],
      [5, 2, 3],
      [-1, 2, 3],
      [-8, 10, 2],
    ])
      disc(x + p, y + q, r, (i, j) => (i + j < -r * 0.6 ? lit : i + j > r * 0.7 ? dim : mid), k);
  if (!hat && hair === 'shaved') {
    for (let j = 1; j < 6; j++) {
      const inset = j < 2 ? 3 : j < 3 ? 1 : 0;
      rect(x - 7 + inset, y + j, 13 - (j < 2 ? 5 : inset * 2), 1, (i) => ((i + j) % 2 ? dim : mid), k);
    }
    rect(x - 7, y + 5, 3, 4, mid, k);
  }
  if (!hat && hair === 'mohawk')
    for (let i = 0; i < 9; i++)
      rect(x - 7 + i, y - 4 + Math.abs(i - 5) * 0.6, 1, 8 - Math.abs(i - 5) * 0.4, i % 3 ? mid : lit, k);
  if (!hat && hair === 'quiff') {
    rect(x - 7, y + 1, 13, 4, (i, j) => (j < 1 ? lit : mid), k);
    rect(x - 3, y - 3, 11, 5, (i, j) => (j < 1 ? lit : i > 8 ? dim : mid), k);
    rect(x - 7, y + 4, 4, 5, dim, k);
  }

  if (L.beard) {
    for (const [q, p, w] of [
      [8, -6, 2],
      [9, -6, 3],
      [10, -6, 5],
      [11, -5, 11],
      [12, -4, 9],
      [13, -2, 6],
    ])
      rect(x + p, y + q, w, 1, (i) => ((i + q) % 4 ? mid : dim), k);
    rect(x, y + 10, 5, 1, mid, k);
    rect(x + 1, y + 11, 3, 1, 1, 1);
  }
  if (L.mustache) {
    rect(x, y + 10, 6, 1, mid, k);
    px(x - 1, y + 11, mid, k);
    px(x + 6, y + 11, mid, k);
  }

  if (WORN[extra]) WORN[extra](x, y, hair);
}

// Accessories on your head: x, y is the corner where HEAD starts, plus 8
const WORN = {
  glasses(x, y) {
    for (const q of [-2, 3]) {
      rect(x + q, y + 6, 4, 4, (i, j) => (i % 3 && j % 3 ? 4.6 : 0.2));
      px(x + q + 1, y + 7, 0);
    }
    rect(x - 6, y + 7, 4, 1, 0.2);
  },
  shades(x, y) {
    rect(x - 6, y + 6, 12, 1, 0.1);
    for (const q of [-2, 3]) {
      rect(x + q, y + 6, 4, 3, 0.1);
      px(x + q + 1, y + 7, 3);
    }
  },
  cap(x, y) {
    rect(x - 8, y, 14, 5, (i, j) => (j < 1 ? 2.6 : 2), 1);
    rect(x - 6, y - 2, 10, 2, 2.6, 1);
    rect(x + 4, y + 4, 8, 2, 1.4, 1);
    rect(x - 1, y + 1, 3, 3, 3, 3);
  },
  beanie(x, y) {
    rect(x - 8, y - 1, 15, 6, (i, j) => (j > 3 ? 1.3 : i % 3 ? 2 : 2.6), 4);
    rect(x - 6, y - 3, 11, 2, 2.4, 4);
    disc(x - 1, y - 5, 2, 3, 4);
  },
  hat(x, y) {
    rect(x - 14, y + 2, 28, 3, (i, j) => (j > 1 ? 1.3 : i % 4 ? 2.4 : 2.9), 3);
    rect(x - 6, y - 5, 12, 7, (i, j) => (j > 4 ? 2 : i < 4 ? 2.8 : 2.2), 3);
    rect(x - 6, y, 12, 2, 2, 1);
  },
  headphones(x, y, hair) {
    const [r, top] = hair === 'afro' ? [10, -7] : ['quiff', 'mohawk', 'curly'].includes(hair) ? [8, -4] : [7, -1];
    for (let i = -r; i < r; i++) {
      const b = Math.sqrt(1 - ((i + 0.5) / r) ** 2);
      rect(x - 1 + i, y + top - Math.round(b * 2) + Math.round((1 - b) * (6 - top)), 1, 2, 4.5);
    }
    rect(x - 7, y + 5, 5, 7, (i) => (i < 2 ? 1.4 : 2.4), 1);
    rect(x - 6, y + 7, 2, 3, 2.9, 1);
  },
  flower(x, y, hair) {
    const b = y + (hair === 'afro' ? -2 : 2);
    for (const [p, q] of [
      [0, -2],
      [2, 0],
      [0, 2],
      [-2, 0],
    ])
      disc(x - 5 + p, b + q, 1, 2.3, RAMP.pink);
    px(x - 5, b, 3, 3);
  },
};

/* ---------- clothes: x is the middle, b the shoulders, k the ramp of the cloth. The shirt underneath is already there ---------- */
const TOPS = {
  plain() {},
  striped(x, b) {
    for (let j = 2; j < 12; j += 4) rect(x - 5, b + j, 11, 2, 5);
  },
  hoodie(x, b, k) {
    rect(x - 6, b - 1, 12, 3, 1.4, k);
    rect(x + 1, b + 2, 1, 4, 5);
    rect(x + 4, b + 2, 1, 4, 5);
    rect(x - 2, b + 8, 7, 3, 1.4, k);
  },
  dress(x, b, k) {
    for (let j = 0; j < 10; j++)
      rect(x - 5 - j * 0.35, b + 9 + j, 11 + j * 0.7, 1, (i) => (i < 3 ? 1.3 : (i + j) % 5 ? 2 : 2.8), k);
    rect(x - 5, b + 8, 11, 2, 2.8, k);
  },
  jersey(x, b) {
    rect(x - 5, b, 11, 1, 5);
    tiny('10', x - 3, b + 4, 5);
  },
  overalls(x, b) {
    rect(x - 5, b + 5, 11, 7, 1.8, 5);
    for (const q of [-4, 3]) {
      rect(x + q, b, 2, 5, 1.8, 5);
      px(x + q + 1, b + 5, 3, 3);
    }
  },
  jacket(x, b) {
    rect(x - 5, b, 4, 12, (i) => (i < 1 ? 0.8 : 1.3), RAMP.black);
    rect(x + 2, b, 4, 12, 1.4, RAMP.black);
    rect(x - 2, b, 1, 11, 2.8, RAMP.gray);
  },
  poncho(x, b, k, rows = 10) {
    for (let j = 0; j < rows; j++) {
      const w = 6 + Math.min(3, j * 0.6);
      rect(x - w, b + j, w * 2 + 1, 1, j % 4 === 3 ? 5 : 2, [1, 1, 3, 3, 4, 4, 5, 5, 1, 3][j]);
    }
    if (rows > 9) for (let i = -8; i < 9; i += 2) px(x + i, b + 10, 2.6, 3);
  },
};

// Long hair and braids fall over the shoulders
function fallingHair(look, x, y) {
  const k = RAMP[look.color] || RAMP.black;
  if (look.hair === 'long') rect(x - 8, y + 12, 4, 8, (i, j) => (i < 1 || j > 6 ? 1.1 : i === 2 ? 2 : 1.7), k);
  if (look.hair === 'braids')
    for (const q of [-9, 5])
      for (let j = 0; j < 10; j++)
        rect(x + q + (j % 4 > 1 ? 1 : 0), y + 11 + j, 4, 1, j % 4 === 0 ? 1.1 : j > 7 ? 2 : 1.7, j > 7 ? 1 : k);
}

// Takes what a scene asks of you (guy's options) and adds how you look
function dressed(o, look = LOOK) {
  const L = o.helmet ? { ...look, helmet: true } : look;
  const k = RAMP[L.cloth] || 3;
  // with your hands busy, the hair stays behind the arm so it doesn't cover what you carry
  const busy = (o.hold && o.hold !== 'up') || o.hands || o.reach;
  const tallHead = covered(L) || ['afro', 'quiff', 'mohawk', 'curly'].includes(L.hair);
  return {
    ...o,
    look: L,
    tv: 2,
    tk: k,
    side: true,
    sleeve: L.top === 'jacket' ? [1.5, RAMP.black] : [2.2, k],
    lift: tallHead ? 8 : L.extra === 'headphones' ? 4 : 0, // the umbrella goes up so it doesn't hit the hat
    scarf: false,
    // under the arms
    under(x, by, hy) {
      TOPS[L.top](x, by, k);
      if (busy) fallingHair(L, x, hy);
    },
    // over the arms
    gear(x, by, hy) {
      if (L.top === 'poncho' && !busy) TOPS.poncho(x, by, k, 6);
      if (o.scarf) {
        rect(x - 5, by - 1, 11, 3, 2, 1);
        rect(x - 6, by + 2, 3, 6, 1.6, 1);
      }
      if (!busy) fallingHair(L, x, hy);
      o.gear?.(x, by, hy);
    },
  };
}

/* ---------- you, seen from behind or lying down ---------- */
const yourCloth = () => (!LOOK ? 3 : LOOK.top === 'jacket' ? RAMP.black : RAMP[LOOK.cloth]);
function hairFromBehind(x, y, r) {
  const { hair, color, extra } = LOOK;
  const k = RAMP[color];
  const shine = (i, j) => (i + j < -r * 0.7 ? 2 : 1.6);
  if (hair === 'mohawk') {
    asYou(() => disc(x, y, r, 2, 2));
    rect(x - 2, y - r - 3, 5, r * 2, 1.7, k);
  } else
    disc(
      x,
      y,
      hair === 'afro' && !HATS.includes(extra) ? r + 3 : r,
      hair === 'shaved' ? (i, j) => ((i + j) % 2 ? 1.1 : 1.7) : shine,
      k,
    );
  if (hair === 'long') rect(x - r + 1, y, r * 2 - 1, r + 6, (i) => (i % 5 ? 1.6 : 1.1), k);
  if (hair === 'ponytail') rect(x - 2, y - 1, 5, r + 9, (i) => (i < 2 ? 2 : 1.3), k);
  if (hair === 'braids') for (const q of [-r, r - 3]) rect(x + q, y + 3, 4, r + 6, (i, j) => (j % 4 ? 1.7 : 1.1), k);
  if (extra === 'cap') rect(x - r + 1, y - r, r * 2 - 1, r, (i, j) => (j < 2 ? 2.6 : 2), 1);
  if (extra === 'beanie') rect(x - r + 1, y - r - 1, r * 2 - 1, r + 1, (i, j) => (j > r - 3 ? 1.3 : i % 3 ? 2 : 2.6), 4);
  if (extra === 'hat') {
    rect(x - r - 6, y - 3, r * 2 + 13, 3, (i) => (i % 4 ? 2.4 : 2.9), 3);
    rect(x - 6, y - r - 2, 13, r - 1, 2.4, 3);
  }
  if (extra === 'headphones') for (const q of [-r - 2, r - 1]) rect(x + q, y - 3, 4, 7, 2, 1);
}
function backOfYou(x, y) {
  if (!LOOK) return backOfHead(x, y, 1.1, 2, 3);
  cut(() => {
    rect(x - 9, y + 8, 19, 40, LOOK.top === 'jacket' ? 1.3 : 2, yourCloth());
    hairFromBehind(x, y, 9);
  });
}
