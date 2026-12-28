// Pixel Day Plus, on the phone: what it includes, the three plans and the lock on what isn't yours yet.
// The page never writes a price: Apple gives each one for your country (../shop.js).

const shop = (() => {
  const TERMS = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
  const PRIVACY = 'https://github.com/devmoraless/widgets-pixel-art/blob/main/PRIVACY.md';
  const CREDITS = 'https://github.com/devmoraless/widgets-pixel-art#credits';
  const PLANS = {
    month: { name: 'Monthly', every: '{price} every month' },
    half: { name: 'Every 6 months', every: '{price} every 6 months' },
    life: { name: 'For life', every: '{price}, only once' },
  };
  let on = false; // Apple hasn't said yet: closed until it does
  let located = false; // with your location the app already knows your city; without it, picking one is free
  let offers = [];
  let picked = 'life';
  let have = {}; // { life, renews }
  let busy = false;
  let wanted = null; // what you tapped before seeing the plans
  let before = null; // where the focus goes back to

  const make = (tag, props = {}, ...children) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...children);
    return e;
  };
  const box = make('section', { id: 'shop', hidden: true });
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  const button = make('button', { id: 'plus', textContent: 'Pixel Day Plus' });
  button.addEventListener('click', () => open());
  document.querySelector('main').after(box);
  document.getElementById('where').before(button);

  /* ---------- what is locked ---------- */
  const isLocked = (item) => !!item.plus && !on;
  const isCityLocked = (id) => !on && located && !!CITIES[id]?.reach;

  // Apple's last word, and whether we know where you are
  function set(plus, knowsWhere = located) {
    const changed = plus !== on || knowsWhere !== located;
    on = plus;
    located = knowsWhere;
    if (changed) dispatchEvent(new Event('plus'));
  }

  /* ---------- the screen ---------- */
  const perMonth = ({ amount, currency, months }) =>
    months > 1 && amount && currency
      ? t('{price} a month', {
          price: new Intl.NumberFormat(globalThis.LANGUAGE, { style: 'currency', currency }).format(amount / months),
        })
      : '';
  // How much less than paying month by month, rounded down
  function saves({ amount, months }) {
    const month = offers.find((o) => o.plan === 'month')?.amount;
    const less = month && amount && months > 1 ? Math.floor((1 - amount / (month * months)) * 100) : 0;
    return less > 0 ? t('Save {percent}%', { percent: less }) : '';
  }

  function show(message = '') {
    const count = (list) => list.filter((one) => one.plus).length;
    const { EXTRAS, CLOTHES, ANIMALS } = closet.parts;
    const says = make('p', { id: 'shopSays', textContent: message });
    says.setAttribute('role', 'status');
    const top = make('nav', {}, make('button', { id: 'shopClose', textContent: t('Close') }));
    const picture = make('canvas', { width: 150, height: 62 });
    picture.setAttribute('role', 'img');
    picture.setAttribute('aria-label', t('Characters and pets of Plus'));
    const body = make(
      'div',
      {},
      top,
      picture,
      make('h1', { textContent: 'Pixel Day Plus' }),
      ...(wanted && !on ? [make('p', { id: 'wanted', textContent: t('{thing} comes with Plus', { thing: wanted }) })] : []),
      make(
        'ul',
        {},
        make('li', { textContent: t('{n} more clothes and accessories', { n: count(EXTRAS) + count(CLOTHES) }) }),
        make('li', { textContent: t('{n} more pets', { n: count(ANIMALS) }) }),
        make('li', {
          textContent: t('Any of the {n} cities', { n: Object.values(CITIES).filter((c) => c.reach).length }),
        }),
      ),
    );
    if (on) {
      const life = offers.find((o) => o.plan === 'life');
      body.append(
        make('p', { id: 'mine', textContent: t(have.life ? 'You have Plus for life. Thank you!' : 'You have Plus. Thank you!') }),
      );
      if (have.life && have.renews)
        body.append(
          make('p', { id: 'twice', textContent: t('Your membership still renews. Cancel it so you are not charged again.') }),
        );
      body.append(says);
      if (!have.life || have.renews) body.append(make('button', { id: 'manage', textContent: t('Manage your membership') }));
      if (!have.life && life)
        body.append(
          make('button', {
            id: 'forLife',
            textContent: t('Change to Plus for life: {price}', { price: life.price }),
            disabled: busy,
          }),
        );
    } else if (offers.length) {
      const plans = make('div', { id: 'plans' });
      plans.setAttribute('role', 'radiogroup');
      plans.setAttribute('aria-label', t('Choose a plan'));
      for (const o of offers) {
        const one = make(
          'button',
          {},
          make('b', { textContent: t(PLANS[o.plan].name) }),
          make('strong', { textContent: o.price }),
          make('small', {
            textContent: o.months ? [perMonth(o), saves(o)].filter(Boolean).join(' · ') : t('One payment. It never renews'),
          }),
        );
        one.dataset.plan = o.plan;
        one.setAttribute('role', 'radio');
        one.setAttribute('aria-checked', o.plan === picked);
        plans.append(one);
      }
      const { every } = PLANS[picked];
      const { price } = offers.find((o) => o.plan === picked);
      body.append(
        plans,
        says,
        make('button', {
          id: 'buy',
          textContent: t(busy ? 'One moment…' : picked === 'life' ? 'Buy' : 'Subscribe'),
          disabled: busy,
        }),
        make('p', {
          className: 'small',
          textContent: `${t(every, { price })}. ${
            picked === 'life'
              ? t('It is not a subscription.')
              : t('It renews by itself until you cancel, at least 24 hours before, in Settings > your name > Subscriptions.')
          }`,
        }),
      );
    } else {
      body.append(
        says,
        make('p', {
          id: 'noStore',
          textContent: busy ? t('One moment…') : t("I couldn't reach the App Store. Check your connection and try again."),
        }),
        make('button', { id: 'again', textContent: t('Try again'), disabled: busy }),
      );
    }
    const link = (text, href) => make('a', { textContent: t(text), href });
    body.append(
      make(
        'p',
        { id: 'shopLinks' },
        make('button', { id: 'restore', className: 'textlink', textContent: t('Restore purchases'), disabled: busy }),
        link('Terms of use', TERMS),
        link('Privacy', PRIVACY),
        link('Credits', CREDITS),
      ),
    );
    box.setAttribute('aria-label', 'Pixel Day Plus');
    box.replaceChildren(body);
    paint(picture);
  }

  // Three people and their pets, with the same pieces as the closet
  function paint(canvas) {
    const { width, height } = canvas;
    const look = LOOK;
    const people = [
      [20, 'jacket', 'headphones', 'curly', 'dark', 'purple', 'axolotl'],
      [68, 'poncho', 'hat', 'braids', 'tan', 'red', 'xolo'],
      [116, 'overalls', 'flower', 'long', 'light', 'blue', 'capybara'],
    ];
    setPal(12, false, 0, 0, true);
    clip = [0, 0, width, height];
    mV.fill(-9);
    mK.fill(0);
    people.forEach(([x, top, extra, hair, skin, cloth, animal], i) => {
      LOOK = { skin, hair, color: 'black', top, cloth, extra, pet: animal, beard: false, mustache: false };
      guy({ look: null, x, y: 57, T: i, d: 1 });
      pet(animal, x + 23, 57, i, -1);
    });
    LOOK = look;
    const pen = canvas.getContext('2d');
    const picture = pen.createImageData(width, height);
    const pixels = new Uint32Array(picture.data.buffer);
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++) {
        const v = mV[j * W + i];
        const tones = ramp[mK[j * W + i]];
        if (v > -5) pixels[j * width + i] = tones[cl(Math.floor(v + 0.5), 0, tones.length - 1)];
      }
    pen.putImageData(picture, 0, 0);
    clip = [0, 0, W, H];
    dirty = true; // the scene paints itself again with its own colors
  }

  const focus = (id) => document.getElementById(id)?.focus({ preventScroll: true });
  async function open(thing = null) {
    wanted = thing;
    if (box.hidden) before = document.activeElement;
    box.hidden = false;
    box.scrollTop = 0;
    document.body.classList.add('shopping');
    if (on || !offers.length) return load();
    show();
    focus('shopClose');
  }
  async function load() {
    busy = true;
    show();
    focus('shopClose');
    [offers, have] = await Promise.all([phone.ask('plans'), phone.ask('mine')]).then(([a, b]) => [a || [], b || {}]);
    if (offers.length && !offers.some((o) => o.plan === picked)) picked = offers[0].plan;
    busy = false;
    if (!box.hidden) show();
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true;
    document.body.classList.remove('shopping');
    before?.focus?.({ preventScroll: true });
  }

  const SAYS = {
    plus: 'You have Plus. Thank you!',
    cancelled: '',
    pending: "It's waiting for approval. Plus turns on by itself when it arrives.",
    nothing: "This Apple account doesn't have Plus.",
    failed: "I couldn't complete the purchase. Try again.",
    notRestored: "I couldn't check your purchases. Try again.",
  };
  // Buy and restore: one at a time, whatever you tap meanwhile
  async function ask(what, payload) {
    if (busy) return;
    busy = true;
    show();
    const said = (await phone.ask(what, payload)) || 'failed';
    if (said === 'plus') have = (await phone.ask('mine')) || {};
    busy = false;
    if (said === 'plus') {
      set(true);
      if (!trying) showDay(); // your saved clothes and your city come back
    }
    show(said === 'plus' ? '' : t(SAYS[what === 'restore' && said === 'failed' ? 'notRestored' : said]));
    focus(on ? 'shopClose' : what);
  }

  box.addEventListener('click', (e) => {
    const { id } = e.target;
    const plan = e.target.closest('[data-plan]')?.dataset.plan;
    if (plan && !busy) {
      picked = plan;
      show();
      box.querySelector(`[data-plan=${plan}]`).focus({ preventScroll: true });
    }
    if (id === 'shopClose') close();
    if (id === 'buy') ask('buy', picked);
    if (id === 'forLife') ask('buy', 'life');
    if (id === 'restore') ask('restore');
    if (id === 'again' && !busy) load();
    if (id === 'manage') phone.ask('manage');
  });
  addEventListener('keydown', (e) => e.key === 'Escape' && close());
  addEventListener('plus', () => {
    if (!box.hidden && !busy) show();
  });

  return {
    open,
    set,
    isLocked,
    isCityLocked,
    get on() {
      return on;
    },
    get isOpen() {
      return !box.hidden;
    },
  };
})();
