"""Draws you with the real web/*.js in Node, without a browser, to check that nothing covers your hands, your eyes or your clothes."""
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).parent.parent
pytestmark = pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")

BROWSER = """
const node = () => ({ style: { setProperty() {} }, addEventListener() {}, classList: { add() {}, remove() {}, toggle() {} },
  dataset: {}, children: [], hidden: true, getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }) });
globalThis.document = { getElementById: node, documentElement: node(), body: node(), createElement: node };
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {} };
const t = (text) => text;
"""


def run(code):
    page = (ROOT / "web" / "index.html").read_text("utf-8")
    files = [f for f in re.findall(r'<script src="([\w-]+\.js)">', page) if f not in ("texts.js", "app.js")]
    activities = (ROOT / "catalog" / "activities.json").read_text("utf-8")
    script = BROWSER + "\n".join((ROOT / "web" / f).read_text("utf-8") for f in files) + f"\nconst ACTIVITIES = {activities};\n" + code
    done = subprocess.run(["node", "-"], input=script, capture_output=True, text=True, encoding="utf-8")
    assert done.returncode == 0, done.stderr[-2000:]
    return json.loads(done.stdout)


COMBINATIONS = """
const { CLOTHES, HAIR, EXTRAS } = closet.parts;
const POSES = {
  still: {}, walking: { pose: 'walk', T: 0.26 }, left: { d: -1 }, raised: { hold: 'up' }, sitting: { pose: 'sit', y: 52 },
  scarf: { scarf: true }, stretched: { hands: [[9, 3], [-9, 3]] }, helmet: { helmet: true },
  cup: { hold: 'cup' }, book: { hold: 'book' }, taco: { hold: 'taco' }, umbrella: { hold: 'umb' }, lollipop: { hold: 'lolly' }, reaching: { reach: 1 },
};
const BOTH = ['still', 'walking', 'left', 'raised', 'sitting', 'scarf', 'stretched', 'helmet'];
const EYES = [...FACE[7]].flatMap((c, i) => (c === 'e' ? [i - 8] : []));
const wrong = [];
let drawn = 0;
for (const [pose, o] of Object.entries(POSES))
  for (const { id: top } of CLOTHES)
    for (const { id: hair } of HAIR)
      for (const extra of ['', ...EXTRAS.map((e) => e.id)])
        for (const face of [0, 1, 2, 3]) {
          drawn++;
          mV.fill(-5);
          mK.fill(0);
          clip = [0, 0, 90, 80];
          LOOK = { skin: 'light', hair, color: 'ginger', top, cloth: 'pink', extra, beard: !!(face & 1), mustache: !!(face & 2), pet: '' };
          let hy;
          guy({ x: 40, y: 64, T: 1, d: 1, ...o, gear: (x, by, h) => (hy = h) });
          const at = (x, y) => y * W + x;
          const bad = (what) => wrong.push([pose, what, top, hair, extra, face].join(' '));
          let hands = 0;
          let over = 0;
          let scarf = 0;
          for (let y = 0; y < 80; y++)
            for (let x = 0; x < 90; x++) {
              const v = mV[at(x, y)];
              const k = mK[at(x, y)];
              if (k === RAMP.light && Math.abs(v - 2.2) < 0.01) hands++;
              if (k === RAMP.ginger && y < hy + 3) over++;
              if (k === 1 && y > hy + 11 && y < hy + 16 && Math.abs(x - 40) < 7) scarf++;
            }
          if (hands < (BOTH.includes(pose) ? 12 : 4)) bad('hands');
          if (HATS.includes(extra) && pose !== 'helmet' && over) bad('hair over the hat');
          if (pose === 'scarf' && scarf < 14) bad('scarf');
          if (extra !== 'glasses' && extra !== 'shades')
            for (const eye of EYES) if (![0, 1.2].includes(mV[at(40 + eye * (o.d || 1), hy + 7)])) bad('eyes');
        }
console.log(JSON.stringify({ drawn, wrong }));
"""


def test_everything_in_the_closet_fits_with_everything():
    answer = run(COMBINATIONS)
    assert answer["drawn"] == 14 * 8 * 9 * 8 * 4
    assert answer["wrong"] == []


def test_every_activity_draws_you_with_any_look():
    answer = run("""
    const looks = closet.parts.CLOTHES.map(({ id: top }, i) => ({ skin: closet.parts.FACES[i % 4].id, hair: closet.parts.HAIR[i].id,
      color: closet.parts.HAIR_COLORS[i], top, cloth: closet.parts.CLOTH_COLORS[i % 7], extra: ['', ...closet.parts.EXTRAS.map((e) => e.id)][i],
      beard: i % 3 === 0, mustache: false, pet: closet.parts.ANIMALS[i].id }));
    const missing = [];
    for (const a of ACTIVITIES) {
      LOOK = looks[ACTIVITIES.indexOf(a) % looks.length];
      for (const T of [0.5, 3, 7.7]) {
        mV.fill(0); mK.fill(0);
        compose({ h: 12, n: 0, r: 0, wet: false, cold: false, event: { recipe: a } }, T);
        if (mV.some(Number.isNaN)) missing.push(a.id);
      }
      if (skinRamp !== 2 || turned || flip) missing.push(a.id + ' leaves something on');
    }
    console.log(JSON.stringify(missing));""")
    assert answer == []


def test_whatever_was_saved_is_safe():
    answer = run("""
    closet.use({ skin: 'medium', hair: 'gone', color: 'x', top: 'x', cloth: 'x', extra: 'x', pet: 'unicorn' });
    console.log(JSON.stringify(LOOK));""")
    assert answer == {"skin": "medium", "hair": "short", "color": "black", "top": "plain", "cloth": "yellow",
                      "extra": "", "pet": "", "beard": False, "mustache": False}
