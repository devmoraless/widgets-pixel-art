/* ---------- palettes by hour ---------- */
const P = {
  night: { m: ['#080f22', '#11203f', '#1e3a63', '#3a5f8a', '#7d9ab0', '#f8e6b0'], bg: '#1a3050', t: 0.42, l: 0.8 },
  dawn: { m: ['#232c47', '#7c3553', '#b9475a', '#e27a6b', '#f3b18d', '#fde9c4'], bg: '#f3c6ab', t: 0.25, l: 1 },
  green: { m: ['#173a45', '#2c6765', '#4c957a', '#94ba8c', '#f0c79a', '#fdf0cf'], bg: '#f2dcb6', t: 0.2, l: 1 },
  blue: { m: ['#123a4a', '#17587b', '#1d7ca6', '#5cadbd', '#abdccf', '#fbf6e2'], bg: '#dfe6c8', t: 0.15, l: 1 },
  rain: { m: ['#13222a', '#293f46', '#466065', '#76908c', '#a9bbaf', '#ecebd2'], bg: '#94a79b', t: 0.4, l: 0.9 },
  sunset: { m: ['#2a1420', '#6b1c2b', '#a42b2f', '#dc672f', '#f2aa4b', '#fde3a0'], bg: '#eeb568', t: 0.25, l: 1 },
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
for (const p of Object.values(P)) {
  p.m = p.m.map(hex);
  p.bg = hex(p.bg);
}
// extra ramps: 1 red, 2 skin, 3 yellow, 4 green, and 5 water and snow, which has six tones like the palettes
const EX = [
  ['#5c1626', '#a32838', '#dd4a45', '#f79a7e'],
  ['#6b3a2e', '#b56f4c', '#e3a273', '#f7c79a'],
  ['#7a4a16', '#c98420', '#f4b73a', '#ffe08a'],
  ['#143f2c', '#2f7d46', '#63b557', '#b9dd84'],
  ['#123a4a', '#17587b', '#2489b4', '#6bbccb', '#b5e2da', '#fbf6e2'],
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
let ramp, bgc;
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
  bgc = m3(m3(a.bg, b.bg, t), g.bg, w);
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
    s = document.documentElement.style,
    nt = bgc[0] + bgc[1] + bgc[2] < 330;
  s.setProperty('--bg', css(bgc));
  s.setProperty('--btn', css(nt ? m[0] : m[5]));
  s.setProperty('--dark', css(nt ? m[5] : m[0]));
  $('card').style.setProperty('--dark', css(m[0]));
  $('card').style.setProperty('--light', css(inv ? m[0] : m[5]));
}
