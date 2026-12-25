/* ---------- palettes by hour ---------- */
const P = {
  night: { m: ['#0a1030', '#1a2660', '#2f479b', '#5a7fd0', '#9cc0ea', '#ffedb0'], t: 0.19, l: 0.95 },
  dawn: { m: ['#2a2558', '#8a3570', '#e0527a', '#ff8b74', '#ffc498', '#fff0cf'], t: 0.11, l: 1 },
  green: { m: ['#0f3f52', '#1b7a74', '#39ad82', '#93d488', '#ffd38f', '#fff5d2'], t: 0.09, l: 1 },
  blue: { m: ['#0c3558', '#0f63a6', '#1e97dc', '#5cc6ee', '#b0ecee', '#fffbe6'], t: 0.07, l: 1 },
  rain: { m: ['#0c222e', '#22424c', '#40666d', '#739993', '#acc6b4', '#f8f7d2'], t: 0.18, l: 0.95 },
  sunset: { m: ['#2b0f33', '#7a1f52', '#d13b4a', '#fb7a3c', '#ffc04d', '#fff0b8'], t: 0.11, l: 1 },
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
for (const p of Object.values(P)) {
  p.m = p.m.map(hex);
}
// extra ramps: 1 red, 2 skin, 3 yellow, 4 green, and 5 water and snow, which has six tones like the palettes
const EX = [
  ['#690f24', '#bd1e33', '#ff413b', '#ff9a76'],
  ['#773728', '#c96f41', '#f9a569', '#ffce93'],
  ['#874906', '#e08705', '#ffbe1c', '#ffea7b'],
  ['#0c432b', '#238841', '#5bc54b', '#bdec79'],
  ['#093d51', '#0a5e8b', '#1194cc', '#61c9dd', '#b6f0e5', '#ffffe8'],
].map((r) => r.map(hex));
const KEY = [
  [6, 'night'],
  [6.5, 'night'],
  [7.1, 'dawn'],
  [8, 'dawn'],
  [8.9, 'green'],
  [9.6, 'green'],
  [10.5, 'blue'],
  [16.3, 'blue'],
  [17.2, 'sunset'],
  [18.2, 'sunset'],
  [18.9, 'night'],
  [24, 'night'],
];
let ramp;
// rain goes from 0 to 1 and fades the hour's palette toward gray
// light: true in rooms with the lights on, so people don't look dim at night
function setPal(h, inv, rain, night, light) {
  let i = 0;
  while (i < KEY.length - 2 && h > KEY[i + 1][0]) i++;
  const a = P[KEY[i][1]],
    b = P[KEY[i + 1][1]],
    t = ss(KEY[i][0], KEY[i + 1][0], h),
    m3 = (p, q, u) => p.map((c, j) => mix(c, q[j], u));
  const g = P.rain,
    w = rain * (1 - night * 0.7);
  let m = a.m.map((c, j) => m3(m3(c, b.m[j], t), g.m[j], w)),
    tt = mix(mix(a.t, b.t, t), g.t, w),
    l = mix(mix(a.l, b.l, t), g.l, w);
  if (light) {
    tt = Math.min(tt, 0.18);
    l = Math.max(l, 0.95);
  }
  let R = [
    m,
    ...EX.map((r) =>
      r.map((c, j) =>
        m3(
          c.map((z) => z * l),
          m[r.length > 4 ? j : [0, 1, 3, 5][j]],
          tt,
        ),
      ),
    ),
  ];
  if (inv) R = R.map((r) => [...r].reverse());
  ramp = R.map((r) => r.map((c) => ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0));
  const css = (c) => `rgb(${c.map(Math.round)})`,
    s = document.documentElement.style;
  // the page takes the darkest tone, the same as the day bar, and the texts the lightest
  s.setProperty('--ink', css(m[0]));
  s.setProperty('--paper', css(m[5]));
  $('card').style.setProperty('--dark', css(m[0]));
  $('card').style.setProperty('--light', css(inv ? m[0] : m[5]));
}
