// The closet: tap what you want to wear. It's drawn with the same pieces as the scenes, on its own canvas, and saves by itself.

const closet = (() => {
  // plus: they come with the membership (mobile/page/shop.js). On the computer there is no shop: everything can be used
  const EXTRAS = [
    { id: 'cap', name: 'Cap' },
    { id: 'glasses', name: 'Glasses' },
    { id: 'shades', name: 'Sunglasses' },
    { id: 'beanie', name: 'Beanie', plus: true },
    { id: 'headphones', name: 'Headphones', plus: true },
    { id: 'flower', name: 'Flower', plus: true },
    { id: 'hat', name: 'Straw hat', plus: true },
  ];
  const CLOTHES = [
    { id: 'plain', name: 'T-shirt' },
    { id: 'striped', name: 'Striped T-shirt' },
    { id: 'hoodie', name: 'Hoodie' },
    { id: 'dress', name: 'Dress' },
    { id: 'jersey', name: 'Jersey', plus: true },
    { id: 'overalls', name: 'Overalls', plus: true },
    { id: 'jacket', name: 'Jacket', plus: true },
    { id: 'poncho', name: 'Sarape', plus: true },
  ];
  const HAIR = [
    { id: 'short', name: 'Short hair' },
    { id: 'long', name: 'Long hair' },
    { id: 'curly', name: 'Curly hair' },
    { id: 'ponytail', name: 'Ponytail' },
    { id: 'afro', name: 'Afro' },
    { id: 'braids', name: 'Braids' },
    { id: 'shaved', name: 'Buzz cut' },
    { id: 'quiff', name: 'Quiff' },
    { id: 'mohawk', name: 'Mohawk' },
  ];
  const FACES = [
    { id: 'light', name: 'Light skin', part: 'skin' },
    { id: 'medium', name: 'Medium skin', part: 'skin' },
    { id: 'tan', name: 'Brown skin', part: 'skin' },
    { id: 'dark', name: 'Dark skin', part: 'skin' },
    { id: true, name: 'Beard', part: 'beard' },
    { id: true, name: 'Mustache', part: 'mustache' },
  ];
  const ANIMALS = [
    { id: 'dog', name: 'Dog' },
    { id: 'cat', name: 'Cat' },
    { id: 'xolo', name: 'Xolo', plus: true },
    { id: 'axolotl', name: 'Axolotl', plus: true },
    { id: 'parrot', name: 'Parrot', plus: true },
    { id: 'capybara', name: 'Capybara', plus: true },
    { id: 'turtle', name: 'Turtle', plus: true },
    { id: 'alebrije', name: 'Alebrije', plus: true },
  ];
  const CLOTH_COLORS = ['red', 'yellow', 'green', 'blue', 'purple', 'pink', 'gray'];
  const HAIR_COLORS = ['black', 'brown', 'ginger', 'yellow', 'pink', 'purple', 'green', 'gray'];
  const FIRST = { skin: 'medium', hair: 'short', color: 'black', top: 'plain', cloth: 'yellow', extra: '', pet: '' };
  const OPTIONAL = ['extra', 'pet', 'beard', 'mustache']; // what you can take off

  const box = $('closet');
  const view = $('closetView');
  const pen = view.getContext('2d');
  let look = { ...FIRST, beard: false, mustache: false };
  let tab = 'clothes';
  let clock = 0;
  let dressedAt = -9; // when you last put something on: for the hop
  let cols = 90;
  let rows = 190;
  let top = 0; // room for the phone's notch
  const slid = {}; // how far each shelf has moved

  /* ---------- what's on each shelf. y: its floor · tall: how much room it takes · wide: room for each thing ---------- */
  const shelves = () =>
    ({
      clothes: [
        { key: 'extra', part: 'extra', y: 46, tall: 22, wide: 21, list: EXTRAS, draw: anExtra },
        { key: 'top', part: 'top', y: 84, tall: 34, wide: 20, list: CLOTHES, draw: aGarment, rail: true },
      ],
      face: [
        { key: 'face', y: 46, tall: 22, wide: 21, list: FACES, draw: aFace },
        { key: 'hair', part: 'hair', y: 84, tall: 32, wide: 26, list: HAIR, draw: aHairdo },
      ],
      pets: [
        { key: 'pets1', part: 'pet', y: 54, tall: 32, wide: 36, list: ANIMALS.slice(0, 4), draw: anAnimal },
        { key: 'pets2', part: 'pet', y: 94, tall: 32, wide: 36, list: ANIMALS.slice(4), draw: anAnimal },
      ],
    })[tab].map((s) => ({ ...s, y: s.y + top }));
  const colors = () => ({ clothes: CLOTH_COLORS, face: HAIR_COLORS })[tab];
  const colored = () => (tab === 'clothes' ? 'cloth' : 'color');
  const isLocked = (item) => typeof shop !== 'undefined' && shop.isLocked(item);
  const isMine = (list) => list.filter((item) => !isLocked(item));
  const partOf = (shelf, item) => item.part || shelf.part;
  const isOn = (shelf, item) => look[partOf(shelf, item)] === item.id;
  const floor = () => rows - 44;
  const placeOf = (shelf, i) => 8 + shelf.wide / 2 + i * shelf.wide - (slid[shelf.key] || 0);
  const placeOfColor = (i, n) => Math.round(cols / 2 + (i - (n - 1) / 2) * Math.min(10, (cols - 12) / n));

  /* ---------- the things ---------- */
  const ON_SHELF = {
    cap(x, y) {
      rect(x - 7, y - 6, 13, 6, 2, 1);
      rect(x - 5, y - 8, 9, 2, 2.6, 1);
      rect(x + 3, y - 2, 8, 2, 1.4, 1);
      rect(x - 1, y - 5, 3, 3, 3, 3);
    },
    glasses(x, y) {
      for (const q of [-6, 1]) rect(x + q, y - 6, 6, 6, (i, j) => (i % 5 && j % 5 ? 4.6 : 0));
      px(x, y - 4, 0);
    },
    shades(x, y) {
      rect(x - 6, y - 6, 13, 1, 0.3, RAMP.black);
      for (const q of [-6, 1]) {
        rect(x + q, y - 5, 6, 4, 0.1, RAMP.black);
        px(x + q + 1, y - 4, 3);
      }
    },
    beanie(x, y) {
      rect(x - 7, y - 8, 14, 8, (i, j) => (j > 5 ? 1.3 : i % 3 ? 2 : 2.6), 4);
      disc(x, y - 10, 2, 3, 4);
    },
    headphones(x, y) {
      for (let i = -7; i <= 7; i++) rect(x + i, y - 9 - Math.round(Math.sqrt(1 - (i / 7.5) ** 2) * 4), 1, 2, 2.8, RAMP.gray);
      for (const q of [-8, 5]) rect(x + q, y - 8, 4, 8, 2.2, 1);
    },
    flower(x, y) {
      for (const [a, b] of [
        [0, -3],
        [3, 0],
        [0, 3],
        [-3, 0],
      ])
        disc(x + a, y - 6 + b, 2, 2.3, RAMP.pink);
      disc(x, y - 6, 1, 3, 3);
    },
    hat(x, y) {
      rect(x - 9, y - 3, 19, 3, (i, j) => (j > 1 ? 1.4 : i % 4 ? 2.2 : 3), 3);
      rect(x - 5, y - 9, 11, 6, (i) => (i < 4 ? 2.9 : 2.2), 3);
      rect(x - 5, y - 5, 11, 2, 2, 1);
    },
  };
  const anExtra = ({ id }, x, y, on) => on || cut(() => ON_SHELF[id](x, y));
  function aGarment({ id }, x, y, on) {
    const b = y - 22;
    const k = RAMP[look.cloth];
    cut(() => {
      line(x, b - 7, x, b - 3, 2.8, RAMP.gray);
      line(x - 6, b, x, b - 3, 2.8, RAMP.gray);
      line(x + 6, b, x, b - 3, 2.8, RAMP.gray);
    });
    if (on) return; // you are wearing it: only the hanger is left
    cut(() => {
      rect(x - 5, b, 11, id === 'dress' ? 9 : 13, (i) => (i < 2 ? 1.2 : 2), k);
      if (id !== 'poncho') {
        rect(x - 8, b + 1, 3, 8, id === 'jacket' ? 1.1 : 1.6, id === 'jacket' ? RAMP.black : k);
        rect(x + 6, b + 1, 3, 8, id === 'jacket' ? 1.5 : 2.3, id === 'jacket' ? RAMP.black : k);
      }
      TOPS[id](x, b, k);
    });
  }
  function aHead(x, y, some) {
    const L = { ...look, extra: '', beard: false, mustache: false, ...some };
    cut(() => {
      inSkin(L, () => rect(x - 3, y + 13, 6, 4, 1.3, 2));
      head(x, y, { look: L, T: 1 });
      fallingHair(L, x, y);
    });
  }
  const aHairdo = ({ id }, x, y, on) => {
    aHead(x, y - 18, { hair: id });
    if (on) rect(x - 5, y + 1, 11, 1, 3, 3);
  };
  function aFace({ id, part }, x, y, on) {
    const k = RAMP[look.color];
    if (part === 'skin') {
      aHead(x, y - 17, { skin: id, hair: 'shaved' });
      if (on) rect(x - 5, y + 1, 11, 1, 3, 3);
    } else if (on) return;
    else if (part === 'beard') cut(() => disc(x, y - 7, 7, (i, j) => (j < -1 ? -9 : (i + j) % 4 ? 1.7 : 1.1), k));
    else
      cut(() => {
        rect(x - 6, y - 5, 12, 3, 1.7, k);
        for (const q of [-8, 5]) rect(x + q, y - 6, 3, 2, 1.7, k);
      });
  }
  const padlock = (x, y) =>
    cut(() => {
      rect(x - 2, y - 8, 5, 4, (i, j) => (j && i % 4 ? -9 : 2.8), RAMP.gray);
      rect(x - 3, y - 5, 7, 5, (i, j) => (i === 3 && j > 0 && j < 4 ? 0 : i < 2 ? 3 : 2.3), 3);
    });
  const cushion = (x, y, r) => cut(() => disc(x, y, r, (i, j) => (j < 0 ? 1.3 : 2), 1, 0.28));
  const anAnimal = ({ id }, x, y, on) => (on ? cushion(x, y - 1, 11) : pet(id, x, y, clock + x));

  /* ---------- painting ---------- */
  const wood = (x, y, w, tall, v) => rect(x, y, w, tall, (i, j) => ((i + 7 * (j >> 5)) % 23 < 1 ? v - 1 : v), RAMP.wood);

  function draw() {
    const F = floor();
    setPal(12, false, 0, 0, true);
    clip = [0, 0, cols, rows];
    mV.fill(0);
    mK.fill(0);
    wood(0, 0, cols, rows, 1);
    cut(() => wood(3, 20 + top, cols - 6, F - 16 - top, 2));
    rect(7, 24 + top, cols - 14, F - 24 - top, 0, RAMP.wood);
    for (const s of shelves()) {
      if (s.rail) rect(7, s.y - 30, cols - 14, 2, (i, j) => (j ? 1 : 2), RAMP.gray);
      else cut(() => wood(5, s.y, cols - 10, 3, 2));
      clip = [7, 24 + top, cols - 7, F];
      s.list.forEach((item, i) => {
        const x = Math.round(placeOf(s, i));
        if (x <= -20 || x >= cols + 20) return;
        s.draw(item, x, s.y, isOn(s, item));
        if (isLocked(item)) padlock(x + (s.wide >> 1) - 4, s.y);
      });
      clip = [0, 0, cols, rows];
    }
    (colors() || []).forEach((c, i, all) => {
      const on = look[colored()] === c;
      const x = placeOfColor(i, all.length);
      const y = 90 + top - on;
      cut(() => rect(x - 3, y, 7, 7, (a, b) => (b < 2 ? 2.8 : a < 2 ? 1.2 : 2), RAMP[c]));
      if (on) rect(x - 3, y + 9, 7, 1, 3, 3);
    });

    // the floor, you and your pet
    rect(0, F + 4, cols, 1, 0, RAMP.wood);
    for (let x = 12; x < cols; x += 24) rect(x, F + 5, 1, rows, 0, RAMP.wood);
    const x = Math.round(cols / 2 - (look.pet ? 15 : 0));
    const hop = calm ? 1 : cl((clock - dressedAt) / 0.42);
    const jumping = hop < 1;
    guy({ look: null, x, y: F + 2 - Math.round(arcOf(hop) * 7), T: clock, d: 1, hold: jumping ? 'up' : '' });
    if (look.pet) {
      const at = Math.round(cols / 2 + 21);
      cushion(at, F + 1, 15);
      pet(look.pet, at, F, clock, -1);
    }
    if (jumping)
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63 + 0.3;
        px(x + Math.cos(a) * (12 + hop * 13), F - 20 + Math.sin(a) * (12 + hop * 13), i % 2 ? 3 : 5, i % 2 ? 3 : 0);
      }

    const picture = pen.createImageData(cols, rows);
    const pixels = new Uint32Array(picture.data.buffer);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const tones = ramp[mK[j * W + i]];
        pixels[j * cols + i] = tones[cl(Math.floor(mV[j * W + i] + 0.5), 0, tones.length - 1)];
      }
    pen.putImageData(picture, 0, 0);
    clip = [0, 0, W, H];
  }
  const arcOf = (k) => (k < 1 ? Math.sin(k * Math.PI) : 0);

  function measure() {
    const { width, height } = view.getBoundingClientRect();
    if (!width) return;
    const notch = parseFloat(getComputedStyle($('closetTop')).paddingTop) || 0;
    const zoom = Math.min(width / 90, (height - notch) / 188);
    top = Math.ceil(notch / zoom);
    cols = Math.min(W, Math.round(width / zoom));
    rows = Math.min(H, Math.round(height / zoom));
    if (view.width !== cols || view.height !== rows) Object.assign(view, { width: cols, height: rows });
    $('closetSays').style.top = (floor() + 7) * (height / rows) + 'px';
  }

  /* ---------- touching ---------- */
  let hush;
  function tell(text) {
    $('closetSays').textContent = text;
    $('closetSays').classList.add('on');
    clearTimeout(hush);
    hush = setTimeout(() => $('closetSays').classList.remove('on'), 2200);
  }
  function wear(change) {
    look = { ...look, ...change };
    LOOK = look;
    dressedAt = clock;
  }
  function choose(shelf, item) {
    if (isLocked(item)) return shop.open(t(item.name));
    const part = partOf(shelf, item);
    const off = isOn(shelf, item) && OPTIONAL.includes(part);
    wear({ [part]: off ? (typeof item.id === 'string' ? '' : false) : item.id });
    tell(off ? t('{thing}: put away', { thing: t(item.name) }) : t(item.name));
  }
  const spot = (e) => {
    const b = view.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * cols, ((e.clientY - b.top) / b.height) * rows];
  };
  const shelfAt = (y) => shelves().find((s) => y > s.y - s.tall && y <= s.y + 3);
  const slide = (s, to) => (slid[s.key] = cl(to, 0, Math.max(0, s.list.length * s.wide - (cols - 16))));

  let finger = null;
  view.addEventListener('pointerdown', (e) => {
    const [x, y] = spot(e);
    const shelf = shelfAt(y);
    finger = { x, y, shelf, from: (shelf && slid[shelf.key]) || 0, moved: 0 };
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', (e) => {
    if (!finger) return;
    const [x] = spot(e);
    finger.moved = Math.max(finger.moved, Math.abs(x - finger.x));
    if (finger.shelf && finger.moved > 2) slide(finger.shelf, finger.from + finger.x - x);
  });
  view.addEventListener('pointercancel', () => (finger = null));
  view.addEventListener('pointerup', () => {
    const f = finger;
    finger = null;
    if (!f || f.moved > 2) return;
    if (f.shelf) {
      const item = f.shelf.list.find((_, i) => Math.abs(placeOf(f.shelf, i) - f.x) <= f.shelf.wide / 2);
      if (item) choose(f.shelf, item);
    } else if (colors() && f.y > 87 + top && f.y < 103 + top) {
      const c = colors().find((_, i, all) => Math.abs(placeOfColor(i, all.length) - f.x) <= 5);
      if (c) wear({ [colored()]: c });
    }
  });
  view.addEventListener(
    'wheel',
    (e) => {
      const s = shelfAt(spot(e)[1]);
      if (!s) return;
      e.preventDefault();
      slide(s, (slid[s.key] || 0) + (e.deltaX || e.deltaY) / 4);
    },
    { passive: false },
  );
  $('closetTabs').addEventListener('click', (e) => {
    if (!e.target.dataset.tab) return;
    tab = e.target.dataset.tab;
    for (const b of $('closetTabs').children) b.setAttribute('aria-pressed', b === e.target);
  });
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  $('surprise').addEventListener('click', () => {
    const beard = Math.random() < 0.25;
    wear({
      skin: any(FACES.slice(0, 4)).id,
      hair: any(HAIR).id,
      color: any(HAIR_COLORS),
      top: any(isMine(CLOTHES)).id,
      cloth: any(CLOTH_COLORS),
      extra: Math.random() < 0.6 ? any(isMine(EXTRAS)).id : '',
      pet: any(isMine(ANIMALS)).id,
      beard,
      mustache: !beard && Math.random() < 0.15,
    });
  });

  /* ---------- opening, closing and remembering ---------- */
  const KEY = 'look';
  let changed = null;
  // Something saved by another version may have things that no longer exist
  function use(saved) {
    if (!saved || typeof saved !== 'object') return;
    const known = (list, id) => isMine(list).some((one) => one.id === id); // what Plus had is put away when it ends
    const next = { ...look, ...saved };
    if (!known(FACES, next.skin)) next.skin = FIRST.skin;
    if (!known(HAIR, next.hair)) next.hair = FIRST.hair;
    if (!known(CLOTHES, next.top)) next.top = FIRST.top;
    if (!known(EXTRAS, next.extra)) next.extra = '';
    if (!known(ANIMALS, next.pet)) next.pet = '';
    if (!HAIR_COLORS.includes(next.color)) next.color = FIRST.color;
    if (!CLOTH_COLORS.includes(next.cloth)) next.cloth = FIRST.cloth;
    look = LOOK = next;
  }
  function open() {
    changed = JSON.stringify(LOOK);
    LOOK = look;
    box.hidden = false;
    document.body.classList.add('dressing');
    measure();
    $('done').focus({ preventScroll: true });
    tell(t('Tap something to wear it · slide to see more'));
  }
  function close() {
    box.hidden = true;
    document.body.classList.remove('dressing');
    $('dress').focus({ preventScroll: true });
    if (JSON.stringify(LOOK) === changed) return;
    if (typeof phone !== 'undefined') phone.ask('look', LOOK);
    else
      try {
        localStorage.setItem(KEY, JSON.stringify(LOOK));
      } catch {
        // private window: it lasts until you close it
      }
    dispatchEvent(new Event('look')); // the list and the widget draw you again
  }
  $('dress').addEventListener('click', open);
  $('done').addEventListener('click', close);
  addEventListener(
    'keydown',
    (e) => e.key === 'Escape' && !box.hidden && !(typeof shop !== 'undefined' && shop.isOpen) && close(),
  );
  addEventListener('resize', () => box.hidden || measure());
  addEventListener('plus', () => LOOK && use(LOOK));

  if (typeof phone === 'undefined')
    try {
      use(JSON.parse(localStorage.getItem(KEY)));
    } catch {
      // nothing saved
    }

  return {
    use,
    get isOpen() {
      return !box.hidden;
    },
    paint(seconds) {
      clock = seconds;
      draw();
    },
    parts: { EXTRAS, CLOTHES, HAIR, FACES, ANIMALS, CLOTH_COLORS, HAIR_COLORS },
  };
})();
