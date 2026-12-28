// A pretend iPhone. Everything else is the real app: the page, mobile/bridge.js, mobile/day.js and mobile/shop.js.
// What Apple would keep (who paid, your permissions) stays in localStorage, so closing and opening the app works too.
(() => {
  const KEY = 'apple';
  const FIRST = {
    calendar: true,
    location: { latitude: 19.4785, longitude: -99.2396 },
    events: [],
    store: { offline: false, answer: 'ok', owned: [] },
    log: [],
  };
  const apple = JSON.parse(localStorage.getItem(KEY)) || {
    ...FIRST,
    ...window.START,
    store: { ...FIRST.store, ...window.START?.store },
  };
  const keep = () => localStorage.setItem(KEY, JSON.stringify(apple));
  const note = (...what) => (apple.log.push(what), keep());
  keep();

  const AsyncStorage = {
    getItem: async (k) => localStorage.getItem('app.' + k),
    setItem: async (k, v) => localStorage.setItem('app.' + k, v),
    removeItem: async (k) => localStorage.removeItem('app.' + k),
  };
  const Linking = { openSettings: async () => note('settings') };
  const Calendar = {
    EntityTypes: { EVENT: 'event' },
    requestCalendarPermissions: async () => ({ granted: apple.calendar }),
    getCalendars: async () => [{ id: '1', title: 'Personal' }],
    listEvents: async (_, start, end) =>
      apple.events
        .map((e) => ({ ...e, calendarId: '1', startDate: new Date(e.start), endDate: new Date(e.end) }))
        .filter((e) => e.startDate < end && e.endDate > start),
  };
  const Location = {
    Accuracy: { Lowest: 1 },
    requestForegroundPermissionsAsync: async () => (note('location'), { granted: !!apple.location }),
    getLastKnownPositionAsync: async () => ({ coords: apple.location }),
    getCurrentPositionAsync: async () => ({ coords: apple.location }),
  };

  // StoreKit, as expo-iap shows it
  const PRICES = { month: ['$29.00', 29], sixmonths: ['$129.00', 129], lifetime: ['$399.00', 399] };
  const DAYS = { month: 30, sixmonths: 182 };
  const planOf = (id) => id.split('.').pop();
  const listeners = new Set();
  const online = () => {
    if (apple.store.offline) throw Object.assign(new Error('offline'), { code: 'network-error' });
  };
  const give = (id) => {
    // one membership at a time: they are in the same group. What is paid once is apart
    const life = planOf(id) === 'lifetime';
    apple.store.owned = apple.store.owned.filter((o) => (planOf(o.productId) === 'lifetime') !== life);
    apple.store.owned.push({ productId: id, expirationDateIOS: life ? null : Date.now() + DAYS[planOf(id)] * 864e5 });
    keep();
    return { productId: id, purchaseState: 'purchased', transactionId: String(apple.log.length) };
  };
  const Store = {
    ErrorCode: { UserCancelled: 'user-cancelled', Pending: 'pending', DeferredPayment: 'deferred-payment' },
    initConnection: async () => (online(), true),
    getActiveSubscriptions: async (ids) => (
      online(),
      apple.store.owned
        .filter((o) => ids.includes(o.productId) && o.expirationDateIOS > Date.now())
        .map((o) => ({ ...o, isActive: true, renewalInfoIOS: { willAutoRenew: !o.cancelled } }))
    ),
    getAvailablePurchases: async () => (
      online(),
      apple.store.owned
        .filter((o) => !o.expirationDateIOS || o.expirationDateIOS > Date.now())
        .map((o) => ({ ...o, purchaseState: 'purchased' }))
    ),
    // each kind only answers for its own
    fetchProducts: async ({ skus, type }) => (
      online(),
      // backwards: Apple doesn't promise any order
      [...skus]
        .reverse()
        .filter((id) => PRICES[planOf(id)] && (planOf(id) === 'lifetime') === (type === 'in-app'))
        .map((id) => ({ id, displayPrice: PRICES[planOf(id)][0], price: PRICES[planOf(id)][1], currency: 'MXN' }))
    ),
    async requestPurchase({ request, type }) {
      online();
      note('buy', request.apple.sku, type);
      await new Promise((done) => setTimeout(done, 60)); // Apple's own sheet
      const fail = (code) => Promise.reject(Object.assign(new Error(code), { code }));
      if ((planOf(request.apple.sku) === 'lifetime') !== (type === 'in-app')) return fail('sku-not-found');
      if (apple.store.answer === 'cancel') return fail('user-cancelled');
      if (apple.store.answer === 'wait') return fail('deferred-payment');
      if (apple.store.answer === 'fail') return fail('purchase-error');
      const purchase = give(request.apple.sku);
      for (const tell of listeners) tell(purchase);
      return purchase;
    },
    finishTransaction: async ({ purchase }) => {
      note('finish', purchase.productId);
    },
    async restorePurchases() {
      online();
      note('restore');
      if (apple.store.elsewhere) give(apple.store.elsewhere); // bought on another phone
    },
    deepLinkToSubscriptions: async () => note('manage'),
    purchaseUpdatedListener: (tell) => (listeners.add(tell), { remove: () => listeners.delete(tell) }),
  };
  const DayWidget = { shown: null };
  const savePictures = async ({ name, pictures }) =>
    Object.fromEntries(Object.keys(pictures).map((k) => [k, `file://${name}-${k}.png`]));
  const showDays = (days) => (DayWidget.shown = days);

  /* APP */

  // The same as App.js: it carries the messages back and forth
  window.ReactNativeWebView = {
    async postMessage(message) {
      const { id, what, payload } = JSON.parse(message);
      let value = null;
      try {
        if (what !== 'bar') value = await answerTo(what, payload);
      } catch (e) {
        note('error', what, String(e));
      }
      phone.answer(id, value === undefined ? null : JSON.parse(JSON.stringify(value)));
    },
  };
  shop.listen((on) => phone.plus(on));

  // What a test can do from the outside
  window.iphone = {
    apple,
    change(what) {
      Object.assign(apple.store, what);
      keep();
    },
    // an approval, a renewal or a refund that arrives while the app is open
    arrives(id) {
      if (id) return Promise.all([...listeners].map((tell) => tell(give(id))));
      apple.store.owned = [];
      keep();
      return Promise.all([...listeners].map((tell) => tell({ productId: shop.PLANS.life, purchaseState: 'purchased' })));
    },
    widget: () => DayWidget.shown,
  };
})();
