// The canvas: each pixel stores a tone (V) and a color ramp (K). The final color comes from the hour's palette.
const W = 240,
  H = 240,
  N = W * H,
  $ = (i) => document.getElementById(i);
const cx = $('c').getContext('2d'),
  img = cx.createImageData(W, H),
  out = new Uint32Array(img.data.buffer),
  old = new Uint32Array(N);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- canvas: each pixel stores a tone (v) and a ramp (k), the color comes from the hour's palette ---------- */
const mV = new Float32Array(N),
  mK = new Uint8Array(N),
  lV = new Float32Array(N),
  lK = new Uint8Array(N);
let V = mV,
  K = mK,
  clip = [0, 0, W, H],
  flip = null,
  turned = null, // [x, y]: draws lying down, with the head to the left
  skinRamp = 2; // the ramp that skin takes: look.js changes it while it draws you
const B = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3,
  35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((b) => (b + 0.5) / 64);
const hash = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const mix = (a, b, t) => a + (b - a) * t,
  cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  ss = (a, b, x) => {
    x = cl((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
function px(x, y, v, k = 0) {
  x = Math.round(x);
  y = Math.round(y);
  if (turned) [x, y] = [turned[0] + y, turned[1] + 15 - x];
  if (flip !== null) x = 2 * flip - x;
  if (x < clip[0] || y < clip[1] || x >= clip[2] || y >= clip[3]) return;
  const i = y * W + x;
  V[i] = v;
  K[i] = k === 2 ? skinRamp : k;
}
function rect(x, y, w, h, v, k = 0) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof v == 'function' ? v(i, j) : v, k);
}
function disc(x, y, r, v, k = 0, sy = 1) {
  const q = Math.ceil(r);
  for (let j = -q; j <= q; j++)
    for (let i = -q; i <= q; i++)
      if (i * i + (j * j) / sy / sy <= r * r + 0.5) px(x + i, y + j, typeof v == 'function' ? v(i, j) : v, k);
}
function line(x, y, a, b, v, k = 0, w = 1) {
  const n = Math.max(Math.abs(a - x), Math.abs(b - y), 1);
  for (let i = 0; i <= n; i++) for (let q = 0; q < w; q++) px(mix(x, a, i / n) + q, mix(y, b, i / n), v, k);
}
function add(x, y, r, p) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = Math.max(clip[1], y - r); j < Math.min(clip[3], y + r); j++)
    for (let i = Math.max(clip[0], x - r); i < Math.min(clip[2], x + r); i++) {
      const d = 1 - Math.hypot(i - x, j - y) / r;
      if (d > 0) V[j * W + i] += p * d * d;
    }
}
/* draws on a separate layer and pastes it with a dark outline */
function cut(fn, o = 0) {
  lV.fill(-9);
  V = lV;
  K = lK;
  fn();
  V = mV;
  K = mK;
  const [a, b, c, d] = clip;
  for (let y = b; y < d; y++)
    for (let x = a; x < c; x++) {
      const i = y * W + x;
      if (lV[i] > -9) {
        mV[i] = lV[i];
        mK[i] = lK[i];
      } else if (
        o !== null &&
        ((x > 0 && lV[i - 1] > -9) || (x < W - 1 && lV[i + 1] > -9) || (y > 0 && lV[i - W] > -9) || (y < H - 1 && lV[i + W] > -9))
      ) {
        mV[i] = o;
        mK[i] = 0;
      }
    }
}
function spr(s, x, y, m) {
  s.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) {
      const c = m[r[i]];
      if (c) px(x + i, y + j, c[0], c[1] || 0);
    }
  });
}
const G3 = {
  A: '25755',
  C: '34443',
  D: '65556',
  E: '74647',
  F: '74644',
  B: '65656',
  G: '34553',
  J: '11152',
  X: '55255',
  '+': '02720',
  '=': '07070',
  ':': '02020',
  H: '55755',
  I: '72227',
  L: '44447',
  M: '57755',
  N: '65555',
  O: '25552',
  P: '65644',
  R: '65655',
  S: '34216',
  T: '72222',
  U: '55557',
  V: '55552',
  Z: '71247',
  z: '71247',
  0: '75557',
  1: '26227',
  2: '71747',
  3: '71717',
  4: '55711',
  7: '71122',
  8: '75757',
  K: '55655',
  Q: '25573',
  W: '55775',
  Y: '55222',
  5: '74616',
  6: '34757',
  9: '75716',
  '-': '00700',
  ' ': '00000',
};
function tiny(s, x, y, v, k = 0, z = 1) {
  for (const ch of s) {
    const g = G3[ch] || G3[' '];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((+g[j] >> (2 - i)) & 1) rect(x + i * z, y + j * z, z, z, v, k);
    x += 4 * z;
  }
}
