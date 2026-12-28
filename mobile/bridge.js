// What the page can ask the iPhone for. App.js carries the messages; the tests in tests/e2e use this same file.
import { Linking } from 'react-native';

import { lastDrawn, readDay, saveCorrections, saveLook, savePlace } from './day';
import * as shop from './shop';
import { savePictures, showDays } from './widget';

export async function answerTo(what, payload) {
  if (what === 'day') return readDay(payload, await shop.hasPlus());
  if (what === 'save') await saveCorrections(payload);
  if (what === 'look') await saveLook(payload);
  if (what === 'place') await savePlace(payload);
  if (what === 'drawn') return lastDrawn(payload);
  if (what === 'settings') await Linking.openSettings();
  if (what === 'picture') return savePictures(payload);
  if (what === 'widget') showDays(payload);
  if (what === 'mine') return shop.mine();
  if (what === 'plans') return shop.plans();
  if (what === 'buy') return shop.buy(payload);
  if (what === 'restore') return shop.restore();
  if (what === 'manage') await shop.manage();
  return true;
}
