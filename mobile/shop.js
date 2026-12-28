// Pixel Day Plus: two memberships and a single payment, for life. Apple charges, keeps who has paid and says so; there is no server and no login.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Store from 'expo-iap';

// The same ids as in App Store Connect. The prices are set there, never here.
export const PLANS = {
  month: 'com.devmoraless.pixelday.plus.month',
  half: 'com.devmoraless.pixelday.plus.sixmonths',
  life: 'com.devmoraless.pixelday.plus.lifetime', // paid once: for Apple it isn't a subscription
};
const MONTHS = { month: 1, half: 6, life: null };
const RENEWED = [PLANS.month, PLANS.half];
const IDS = [...RENEWED, PLANS.life];
const PAID = 'paid'; // until when, as Apple said last time
const ALWAYS = Date.UTC(9999, 0);

let connecting = null;
const connect = () =>
  (connecting ??= Store.initConnection().catch((e) => {
    connecting = null; // the next one tries again
    throw e;
  }));

// What you have. life: paid once. renews: a membership that Apple still charges for.
export async function mine() {
  await connect();
  const [members, bought] = [await Store.getActiveSubscriptions(RENEWED), await Store.getAvailablePurchases()];
  const member = members.filter((s) => s.isActive && RENEWED.includes(s.productId));
  const life = bought.some((p) => p.productId === PLANS.life && p.purchaseState !== 'pending');
  const until = life ? ALWAYS : Math.max(0, ...member.map((s) => s.expirationDateIOS || 0));
  await AsyncStorage.setItem(PAID, JSON.stringify(until));
  return { life, renews: member.some((s) => s.renewalInfoIOS?.willAutoRenew !== false), plus: life || member.length > 0 };
}

// Do you have Plus? If the store doesn't answer, what it said last time counts until that date.
export async function hasPlus() {
  try {
    return (await mine()).plus;
  } catch {
    const until = JSON.parse((await AsyncStorage.getItem(PAID).catch(() => null)) || '0');
    return until > Date.now();
  }
}

// The three plans with the price of your country, already written by Apple. Without a store, an empty list.
export async function plans() {
  try {
    await connect();
    const products = [
      ...(await Store.fetchProducts({ skus: RENEWED, type: 'subs' })),
      ...(await Store.fetchProducts({ skus: [PLANS.life], type: 'in-app' })),
    ];
    return Object.entries(PLANS).flatMap(([plan, id]) => {
      const p = products.find((one) => one.id === id);
      return p ? [{ plan, months: MONTHS[plan], price: p.displayPrice, amount: p.price, currency: p.currency }] : [];
    });
  } catch {
    return [];
  }
}

// 'plus' if it is yours now, 'cancelled', 'pending' (a parent must approve it, for example) or 'failed'
export async function buy(plan) {
  if (!Object.hasOwn(PLANS, plan)) return 'failed';
  try {
    await connect();
    const answer = await Store.requestPurchase({
      request: { apple: { sku: PLANS[plan] } },
      type: plan === 'life' ? 'in-app' : 'subs',
    });
    for (const purchase of [answer].flat()) await finish(purchase);
    const have = await mine();
    return (plan === 'life' ? have.life : have.plus) ? 'plus' : 'pending';
  } catch (e) {
    if (e?.code === Store.ErrorCode.UserCancelled) return 'cancelled';
    if ([Store.ErrorCode.Pending, Store.ErrorCode.DeferredPayment].includes(e?.code)) return 'pending';
    // it could have gone through anyway
    const have = await mine().catch(() => ({}));
    return (plan === 'life' ? have.life : have.plus) ? 'plus' : 'failed';
  }
}

// 'plus', 'nothing' (this Apple account hasn't bought it) or 'failed'
export async function restore() {
  try {
    await connect();
    await Store.restorePurchases();
    return (await hasPlus()) ? 'plus' : 'nothing';
  } catch (e) {
    return e?.code === Store.ErrorCode.UserCancelled ? 'cancelled' : 'failed';
  }
}

export const manage = () => Store.deepLinkToSubscriptions();

// Apple also speaks up on its own: a renewal, an approved purchase, a refund. tell(true | false)
export function listen(tell) {
  connect().catch(() => {});
  const listener = Store.purchaseUpdatedListener(async (purchase) => {
    await finish(purchase);
    tell(await hasPlus());
  });
  return () => listener.remove();
}

// Tells Apple it was delivered. Without this, it would come back each time the app opens.
async function finish(purchase) {
  if (!purchase || !IDS.includes(purchase.productId) || purchase.purchaseState === 'pending') return;
  await Store.finishTransaction({ purchase, isConsumable: false }).catch(() => {});
}
