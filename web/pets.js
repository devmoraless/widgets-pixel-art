// Your pet. It takes the place of the cat at the window and of the dog in the park.
// Each one gets x (the middle), y (the floor), T and eye(x, y), which closes when it sleeps.

const PETS = {
  dog(x, y, T, eye) {
    const wag = Math.round(Math.sin(T * 9));
    const k = RAMP.wood;
    rect(x - 8, y - 11, 15, 7, (i, j) => (j < 2 ? 2.6 : 2), k);
    rect(x - 8, y - 5, 3, 5, 1.6, k);
    rect(x + 3, y - 5, 3, 5, 2, k);
    line(x - 9, y - 11, x - 12, y - 16 + wag, 2, k, 2);
    disc(x + 8, y - 14, 5, (i, j) => (i + j < -2 ? 2.7 : 2), k);
    rect(x + 11, y - 14, 5, 4, 4.8);
    rect(x + 14, y - 14, 2, 2, 0);
    rect(x + 3, y - 18, 4, 8, 1.1, k);
    eye(x + 9, y - 16);
    rect(x + 3, y - 9, 6, 2, 2, 1);
    px(x + 7, y - 7, 3, 3);
  },
  cat(x, y, T, eye) {
    const k = RAMP.ginger;
    disc(x - 2, y - 6, 6, (i, j) => (j % 3 === 0 && i < 1 ? 1.4 : 2.2), k);
    rect(x + 1, y - 7, 3, 7, 2.4, k);
    line(x - 7, y - 2, x - 12, y - 6, 2, k, 2);
    line(x - 12, y - 6, x - 12 + Math.sin(T * 2) * 2, y - 13, 2, k, 2);
    disc(x + 2, y - 14, 5, (i, j) => (j < -3 ? 1.5 : 2.3), k);
    for (const q of [-3, 5]) {
      rect(x + q, y - 20, 2, 3, 2, k);
      px(x + q + (q < 0 ? 2 : -1), y - 18, 2, k);
    }
    eye(x + 1, y - 15);
    eye(x + 5, y - 15);
    px(x + 4, y - 12, 2, RAMP.pink);
    rect(x + 1, y - 2, 5, 2, 5);
  },
  xolo(x, y, T, eye) {
    const k = RAMP.gray;
    const wag = Math.round(Math.sin(T * 8));
    rect(x - 7, y - 14, 13, 6, (i, j) => (j < 1 ? 1.9 : 1.1), k);
    rect(x + 1, y - 13, 5, 7, 1.1, k);
    for (const [q, v] of [
      [-7, 0.7],
      [-4, 1.2],
      [2, 0.7],
      [4, 1.2],
    ])
      rect(x + q, y - 8, 2, 8, v, k);
    line(x - 8, y - 14, x - 12, y - 10 + wag, 1.1, k);
    line(x + 5, y - 14, x + 7, y - 19, 1.2, k, 3);
    rect(x + 5, y - 23, 7, 6, (i, j) => (j < 1 ? 1.9 : 1.1), k);
    rect(x + 11, y - 20, 5, 3, 1.1, k);
    px(x + 15, y - 20, 0);
    for (const q of [4, 9]) {
      rect(x + q, y - 29, 2, 6, 1.2, k);
      px(x + q + 1, y - 27, 2, RAMP.pink);
      px(x + q + 2, y - 25, 1.2, k);
    }
    px(x + 9, y - 21, 3, 3);
    eye(x + 10, y - 22);
    for (const [q, v] of [
      [6, 2.8],
      [8, 2.4],
      [10, 2.8],
    ])
      px(x + q, y - 28, v, 3);
    rect(x + 4, y - 16, 6, 2, 2, 1);
    disc(x + 8, y - 13, 1, 3, 3);
  },
  // out of the water it floats, because it's an axolotl
  axolotl(x, y, T, eye) {
    const k = RAMP.pink;
    const b = y - 5 + Math.round(Math.sin(T * 2) * 2);
    for (let i = 0; i < 12; i++) {
      const wave = Math.sin(T * 4 + i * 0.5) * 1.5;
      rect(x - 17 + i, b - 7 + wave - (i < 6 ? 2 - i * 0.1 : 0), 1, i < 6 ? 7 : 5, i % 3 ? 2.4 : 2, k);
    }
    rect(x - 7, b - 9, 11, 8, (i, j) => (j > 5 ? 3 : 2.3), k);
    disc(x + 6, b - 7, 7, (i, j) => (j > 3 ? 3 : 2.4), k, 0.85);
    for (const [p, q] of [
      [-1, -15],
      [-4, -11],
      [-4, -6],
    ]) {
      line(x + 1, b - 8, x + p, b + q, 1.3, k, 2);
      disc(x + p, b + q, 1, 1.5, k);
    }
    line(x + 9, b - 12, x + 11, b - 16, 1.3, k, 2);
    line(x + 9, b - 12, x + 15, b - 13, 1.3, k, 2);
    eye(x + 3, b - 8);
    eye(x + 10, b - 8);
    rect(x + 5, b - 5, 5, 1, 1.1, k);
    px(x + 4, b - 6, 1.1, k);
    px(x + 10, b - 6, 1.1, k);
    rect(x - 4, b - 1, 2, 3, 2, k);
    rect(x + 2, b - 1, 2, 3, 2, k);
  },
  parrot(x, y, T, eye) {
    const nod = Math.sin(T * 3) > 0.7 ? 1 : 0;
    rect(x - 8, y - 2, 16, 2, 1.6, RAMP.wood);
    rect(x - 1, y, 2, 1, 1.6, RAMP.wood);
    line(x - 3, y - 8, x - 8, y + 3, 1.6, 4, 3);
    line(x - 5, y - 4, x - 8, y + 4, 2, 5);
    disc(x, y - 8, 5, (i, j) => (i + j < -2 ? 2.7 : 2), 4, 1.3);
    disc(x - 2, y - 7, 4, (i, j) => (j > 1 ? 2 : 1.4), 4, 1.2);
    rect(x - 4, y - 4, 4, 2, 2, 5);
    disc(x + 2, y - 15 + nod, 4, (i, j) => (j < -1 ? 2 : 2.4), 4);
    rect(x + 1, y - 19 + nod, 4, 2, 2, 1);
    rect(x + 6, y - 16 + nod, 3, 4, 2.6, 3);
    rect(x + 7, y - 13 + nod, 2, 2, 1.6, 3);
    eye(x + 3, y - 16 + nod);
    px(x - 1, y - 2, 2, 3);
    px(x + 2, y - 2, 2, 3);
  },
  capybara(x, y, T, eye) {
    const k = RAMP.wood;
    const b = y + (Math.sin(T * 2) > 0 ? 1 : 0);
    disc(x - 4, y - 9, 9, (i, j) => (j < -4 ? 2.3 : j > 4 ? 1.3 : 1.8), k, 0.85);
    rect(x - 10, y - 4, 4, 4, 1.2, k);
    rect(x, y - 4, 4, 4, 1.5, k);
    rect(x + 2, b - 19, 13, 10, (i, j) => (j < 2 ? 2.4 : j > 7 ? 1.4 : 1.9), k);
    rect(x + 13, b - 17, 3, 7, 1.3, k);
    rect(x + 14, b - 16, 2, 2, 0);
    rect(x + 2, b - 21, 3, 3, 1.3, k);
    rect(x + 7, b - 16, 3, 1, 0); // always half asleep
    disc(x + 8, b - 22, 3, (i, j) => (i + j < -1 ? 3 : 2.2), RAMP.ginger);
    px(x + 8, b - 26, 2, 4);
    px(x + 9, b - 26, 2.6, 4);
  },
  turtle(x, y, T, eye) {
    const k = RAMP.wood;
    const s = Math.round(Math.sin(T * 3));
    rect(x - 8 + s, y - 4, 4, 4, 2, 4);
    rect(x + 3 - s, y - 4, 4, 4, 2, 4);
    rect(x + 7, y - 9, 5, 4, 2.4, 4);
    disc(x + 13, y - 10, 4, (i, j) => (j < -1 ? 2.8 : 2.3), 4);
    eye(x + 14, y - 11);
    px(x + 15, y - 8, 1, 4);
    for (let j = 0; j < 11; j++) {
      const w = Math.sqrt(1 - ((10 - j) / 11) ** 2) * 11;
      const tone = (i) => {
        const u = Math.abs(i - w);
        const seam =
          (j > 1 && Math.abs(u - (3 + j * 0.25)) < 0.6) || (j === 5 && u > 4) || (j === 3 && u < 3) || (j === 8 && u < 4);
        return seam ? 0.9 : j < 3 || i < 4 ? 2.4 : 1.7;
      };
      rect(x - w, y - 14 + j, w * 2, 1, tone, k);
    }
    rect(x - 11, y - 4, 22, 2, 2.7, k);
  },
  alebrije(x, y, T, eye) {
    const flap = Math.sin(T * 5) * 3;
    for (let i = 0; i < 9; i++)
      rect(x - 2 - i, y - 16 - i * 0.9 - (flap * i) / 9, 1, 9 - i * 0.5, i % 3 ? 2.2 : 3, i % 3 ? RAMP.purple : 3);
    disc(x - 2, y - 9, 6, (i, j) => ((i * 2 + j * 3) % 5 ? 2 : 2.8), 5, 0.8);
    rect(x - 7, y - 5, 3, 5, 2, 3);
    rect(x + 1, y - 5, 3, 5, 2, 1);
    line(x - 8, y - 9, x - 14, y - 14 + flap * 0.4, 2, RAMP.pink, 3);
    line(x - 14, y - 14 + flap * 0.4, x - 12, y - 20 + flap * 0.4, 2.4, 4, 2);
    disc(x + 6, y - 15, 5, (i, j) => (i + j < -2 ? 2.8 : 2.1), RAMP.pink);
    rect(x + 10, y - 15, 4, 4, 2.3, 3);
    px(x + 13, y - 14, 0);
    rect(x + 7, y - 17, 2, 2, 5);
    eye(x + 8, y - 17, 1);
    for (const q of [2, 7]) line(x + q, y - 19, x + q - 2, y - 24, 2.6, 3, 2);
    for (const [p, q, k] of [
      [-5, -10, 1],
      [-1, -11, 3],
      [2, -8, RAMP.pink],
      [-3, -7, 4],
      [4, -13, 5],
      [6, -12, 3],
    ])
      rect(x + p, y + q, 2, 2, 2.7, k);
  },
};
const LEGS = { dog: 4, cat: 2, xolo: 8, axolotl: -2, parrot: 0, capybara: 3, turtle: 3, alebrije: 5 }; // how much it goes down to sleep

// d: 1 looks to the right, -1 to the left
function pet(name, x, y, T, d = 1, asleep = false) {
  const before = clip;
  if (asleep && name !== 'parrot') clip = [clip[0], clip[1], clip[2], Math.min(clip[3], y)]; // the legs stay under the body
  const eye = (a, b, size = 2) => (asleep ? rect(a - 1, b + 1, size + 1, 1, 0) : rect(a, b, size, size, 0));
  flip = d < 0 ? x : null;
  cut(() => PETS[name](x, y + (asleep ? LEGS[name] : 0), asleep ? 0.3 + Math.sin(T) * 0.05 : T, eye));
  flip = null;
  if (asleep) {
    const u = (T * 0.3) % 1;
    tiny('Z', x + d * 14 + Math.sin(u * 7) * 2, y - 20 - u * 14, 5 - u * 1.5);
  } else if (name === 'axolotl')
    for (let i = 0; i < 3; i++) {
      const u = (T * 0.4 + i / 3) % 1;
      px(x + d * 16 + Math.sin(u * 9) * 2, y - 13 - u * 16, 5); // bubbles
    }
  clip = before;
}
