"""The iPhone app from beginning to end, tapping like a person would, in WebKit: the engine iOS uses to show it.

pip install playwright && playwright install webkit
"""
import json
import re
from datetime import datetime, timedelta
from pathlib import Path

import pytest

sync = pytest.importorskip("playwright.sync_api")

ROOT = Path(__file__).parent.parent.parent
MOBILE = ROOT / "mobile"
PAGE = MOBILE / "page.html.js"
HERE = Path(__file__).parent
ID = "com.devmoraless.pixelday.plus."
PLANS = {"month": ID + "month", "half": ID + "sixmonths", "life": ID + "lifetime"}
PAID = ["beanie", "headphones", "flower", "hat", "jersey", "overalls", "jacket", "poncho", "xolo", "axolotl", "parrot", "capybara", "turtle", "alebrije"]
FREE = ["cap", "glasses", "shades", "plain", "striped", "hoodie", "dress", "dog", "cat"]
# where each shelf is: tab, row on the canvas, room for each thing and what it has, in order
SHELVES = [
    ("clothes", 40, 21, ["cap", "glasses", "shades", "beanie", "headphones", "flower", "hat"]),
    ("clothes", 72, 20, ["plain", "striped", "hoodie", "dress", "jersey", "overalls", "jacket", "poncho"]),
    ("pets", 46, 36, ["dog", "cat", "xolo", "axolotl"]),
    ("pets", 86, 36, ["parrot", "capybara", "turtle", "alebrije"]),
]
NOW = datetime.now().replace(minute=5, second=0, microsecond=0)

pytestmark = pytest.mark.skipif(not PAGE.exists(), reason="run node build-page.js in mobile/ first")


def native():
    """bridge.js, day.js and shop.js as they are, joined to the pretend iPhone."""
    def code(name):
        text = (MOBILE / name).read_text("utf-8")
        exported = re.findall(r"^export (?:async )?(?:function|const) (\w+)", text, re.M)
        return re.sub(r"^import .*$", "", text, flags=re.M).replace("export ", ""), exported

    day, _ = code("day.js")
    shop, names = code("shop.js")
    bridge, _ = code("bridge.js")
    app = f"{day}\nconst shop = (() => {{{shop}\nreturn {{ {', '.join(names)} }}; }})();\n{bridge}"
    return (HERE / "iphone.js").read_text("utf-8").replace("/* APP */", app)



class App:
    def __init__(self, context, problems):
        self.page = context.new_page()
        self.problems = problems
        self.weather = []
        self.page.on("pageerror", lambda e: problems.append(e.message))
        self.page.route("https://app.test/**", lambda r: r.fulfill(content_type="text/html", body=HTML))
        self.page.route("https://api.open-meteo.com/**", self.forecast)
        self.offline = False

    def forecast(self, route):
        if self.offline:
            return route.abort()
        self.weather.append(route.request.url)
        each = lambda v: [v] * 48
        route.fulfill(json={"elevation": 2250, "current": {"temperature_2m": 21, "precipitation": 0, "cloud_cover": 10},
                            "hourly": {"temperature_2m": each(21), "precipitation_probability": each(70), "cloud_cover": each(30)}},
                      headers={"Access-Control-Allow-Origin": "*"})

    def open(self):
        self.page.goto("https://app.test/")
        self.page.wait_for_function("typeof data === 'object' && $('name').textContent !== t('One second…') && shop && data?.weather")
        self.page.wait_for_timeout(300)
        return self

    def js(self, code):
        return self.page.evaluate(code)

    def tap(self, selector):
        self.page.locator(selector).tap()
        self.page.wait_for_timeout(120)

    def closet(self):
        self.tap("#dress")

    def reach(self, thing):
        """Slides the shelf until the thing can be seen and says where it is."""
        tab, row, wide, things = next(s for s in SHELVES if thing in s[3])
        self.tap(f"[data-tab={tab}]")
        box = self.page.locator("#closetView").bounding_box()
        cols, rows = self.js("[$('closetView').width, $('closetView').height]")
        at = lambda x, y: (box["x"] + x / cols * box["width"], box["y"] + y / rows * box["height"])
        mouse = self.page.mouse
        for _ in range(4):  # back to the beginning
            mouse.move(*at(15, row)), mouse.down(), mouse.move(*at(cols - 10, row), steps=4), mouse.up()
        place = 8 + wide / 2 + things.index(thing) * wide
        most = max(0, len(things) * wide - (cols - 16))
        slid = 0
        while place - slid > cols - 8 - wide / 2 and slid < most:
            step = min(30, most - slid)
            mouse.move(*at(cols - 12, row)), mouse.down(), mouse.move(*at(cols - 12 - step, row), steps=4), mouse.up()
            slid += step
        return at(place - slid, row)

    def wear(self, thing):
        self.page.mouse.click(*self.reach(thing))
        self.page.wait_for_timeout(120)

    @property
    def look(self):
        return self.js("LOOK")

    @property
    def wearing(self):
        return {self.look[k] for k in ("extra", "top", "pet")}

    @property
    def log(self):
        return self.js("iphone.apple.log")

    def bought(self):
        return [x[1] for x in self.log if x[0] == "buy"]

    def says(self):
        return self.page.locator("#shopSays").text_content()


HTML = ""


@pytest.fixture(scope="module")
def browser():
    global HTML
    HTML = json.loads(PAGE.read_text("utf-8").removeprefix("export default ").rstrip().rstrip(";"))
    with sync.sync_playwright() as p:
        try:
            b = p.webkit.launch()
        except sync.Error:
            pytest.skip("run: playwright install webkit")
        yield b, p
        b.close()


@pytest.fixture
def phone(browser):
    b, p = browser
    contexts, problems = [], []

    def start(language="es-MX", device="iPhone 13", **apple):
        c = b.new_context(**p.devices[device], reduced_motion="no-preference")
        c.add_init_script(f"window.LANGUAGE = {json.dumps(language)}; window.START = {json.dumps(apple)};")
        c.add_init_script(native())
        app = App(c, problems)
        contexts.append(c)
        return app.open()

    yield start
    for c in contexts:
        c.close()
    assert problems == []  # nothing broke along the way


def event(title, hours, long=1):
    start = NOW + timedelta(hours=hours)
    return {"title": title, "start": start.isoformat(), "end": (start + timedelta(hours=long)).isoformat()}


OWNED = {"owned": [{"productId": PLANS["month"], "expirationDateIOS": 4e12}]}


# ---------- what is paid can't be used without paying ----------
def test_nothing_from_plus_can_be_worn_without_paying(phone):
    app = phone()
    app.closet()
    for thing in PAID:
        app.wear(thing)
        assert app.page.locator("#shop").is_visible(), thing
        assert "viene con Plus" in app.page.locator("#wanted").text_content()
        assert thing not in app.wearing
        app.tap("#shopClose")
    for thing in FREE:
        app.wear(thing)
        assert not app.page.locator("#shop").is_visible(), thing
        assert thing in app.wearing, thing


def test_surprise_me_only_uses_what_is_yours(phone):
    app = phone()
    app.closet()
    seen = set()
    for _ in range(150):
        app.js("$('surprise').click()")
        seen |= app.wearing
    assert not seen & set(PAID)
    assert seen >= set(FREE)


def test_a_saved_look_from_plus_is_not_drawn_without_plus(phone):
    app = phone()
    app.js("""localStorage.setItem('app.look', JSON.stringify({ skin: 'dark', hair: 'afro', color: 'black', top: 'poncho', cloth: 'red',
      extra: 'hat', pet: 'xolo', beard: false, mustache: false }))""")
    app.open()
    assert not app.wearing & set(PAID)
    assert (app.look["skin"], app.look["hair"]) == ("dark", "afro")  # the rest stays


# ---------- buying ----------
@pytest.mark.parametrize("plan", PLANS)
def test_each_plan_buys_its_own_membership_and_opens_everything(phone, plan):
    app = phone()
    app.closet()
    app.wear("poncho")
    app.tap(f"[data-plan={plan}]")
    app.tap("#buy")
    app.page.wait_for_selector("#mine")
    assert app.bought() == [PLANS[plan]]
    assert ["finish", PLANS[plan]] in app.log  # Apple knows it was delivered
    app.tap("#shopClose")
    for thing in PAID:
        app.wear(thing)
        assert thing in app.wearing, thing
    app.tap("#done")
    app.open()  # close the app and open it again
    assert "alebrije" in app.wearing
    app.closet()
    app.wear("hat")
    assert not app.page.locator("#shop").is_visible()


def test_the_prices_are_the_ones_apple_gives(phone):
    app = phone()
    app.tap("#plus")
    text = lambda: app.page.locator("#shop").inner_text()
    order = app.js("[...document.querySelectorAll('[data-plan]')].map((e) => e.dataset.plan)")
    assert order == ["month", "half", "life"]
    for price in ("$29.00", "$129.00", "$399.00", "$21.50 al mes", "Ahorras 25%", "Un solo pago. No se renueva"):
        assert price in text(), price
    for plan, line in (("month", "$29.00 cada mes."), ("half", "$129.00 cada 6 meses."), ("life", "$399.00, una sola vez.")):
        app.tap(f"[data-plan={plan}]")
        assert line in text()
        assert ("Se renueva sola" in text()) == (plan != "life")
        assert app.page.locator("#buy").text_content() == ("Comprar" if plan == "life" else "Suscribirme")
    links = app.js("[...document.querySelectorAll('#shopLinks a')].map((a) => a.href)")
    assert "stdeula" in links[0] and "PRIVACY.md" in links[1]


def test_cancelling_leaves_everything_as_it_was(phone):
    app = phone(store={"answer": "cancel"})
    app.tap("#plus")
    app.tap("#buy")
    app.page.wait_for_selector("#buy:enabled")
    assert app.says() == ""  # you changed your mind: nothing to explain
    assert not app.js("shop.on")
    app.js("iphone.change({ answer: 'ok' })")
    app.tap("#buy")
    app.page.wait_for_selector("#mine")


def test_when_it_fails_it_says_so_and_opens_nothing(phone):
    app = phone(store={"answer": "fail"})
    app.tap("#plus")
    app.tap("#buy")
    app.page.wait_for_selector("#buy:enabled")
    assert "No se completó la compra" in app.says()
    assert not app.js("shop.on")


def test_a_purchase_waiting_for_approval_opens_by_itself(phone):
    app = phone(store={"answer": "wait"})
    app.tap("#plus")
    app.tap("#buy")
    app.page.wait_for_selector("#buy:enabled")
    assert "esperando aprobación" in app.says()
    assert not app.js("shop.on")
    app.js(f"iphone.arrives('{PLANS['life']}')")
    app.page.wait_for_selector("#mine")
    assert app.js("shop.on")


def test_tapping_many_times_buys_once(phone):
    app = phone()
    app.tap("#plus")
    app.js("for (let i = 0; i < 5; i++) $('buy')?.click()")
    app.page.wait_for_selector("#mine")
    assert len(app.bought()) == 1


def test_for_life_never_ends(phone):
    app = phone()
    app.tap("#plus")
    app.tap("[data-plan=life]")
    app.tap("#buy")
    app.page.wait_for_selector("#mine")
    assert "de por vida" in app.page.locator("#mine").text_content()
    assert app.page.locator("#manage, #forLife, #buy").count() == 0  # nothing left to pay or cancel
    app.js("Date.now = () => Date.UTC(2060, 0)")
    app.js("iphone.change({ offline: true })")
    assert app.js("phone.ask('day', 'today').then((d) => d.plus)")


def test_changing_to_life_warns_that_the_membership_still_renews(phone):
    app = phone(store=OWNED)
    app.tap("#plus")
    app.page.wait_for_selector("#forLife")
    app.tap("#forLife")
    app.page.wait_for_selector("#twice")
    assert "Cancélala" in app.page.locator("#twice").text_content()
    app.tap("#manage")
    assert ["manage"] in app.log
    app.js("iphone.apple.store.owned.forEach((o) => (o.cancelled = true)), iphone.change({})")
    app.tap("#shopClose")
    app.tap("#plus")
    app.page.wait_for_function("!$('twice') && $('mine').textContent.includes('de por vida')")


# ---------- restoring, ending, no connection ----------
def test_restoring_on_another_phone(phone):
    app = phone(store={"elsewhere": PLANS["life"]})
    app.tap("#plus")
    app.tap("#restore")
    app.page.wait_for_selector("#mine")
    assert app.bought() == []


def test_restoring_without_a_membership(phone):
    app = phone()
    app.tap("#plus")
    app.tap("#restore")
    app.page.wait_for_selector("#restore:enabled")
    assert "no tiene Plus" in app.says()
    assert not app.js("shop.on")


def test_when_it_ends_everything_locks_again(phone):
    app = phone(store=OWNED)
    app.closet()
    app.wear("jacket")
    app.tap("#done")
    app.page.select_option("#city", "tokyo")
    app.page.wait_for_function("CITY === 'tokyo'")
    app.js("iphone.change({ owned: [] })")
    app.open()
    assert not app.js("shop.on")
    assert "jacket" not in app.wearing
    assert app.js("CITY") == "cdmx"


def test_a_refund_while_the_app_is_open(phone):
    app = phone(store=OWNED)
    app.closet()
    app.wear("xolo")
    app.js("iphone.arrives(null)")
    app.page.wait_for_function("!shop.on")
    assert "xolo" not in app.wearing


def test_managing_the_membership(phone):
    app = phone(store=OWNED)
    app.tap("#plus")
    assert app.page.locator("#buy").count() == 0  # it can't be bought twice
    app.tap("#manage")
    assert ["manage"] in app.log


def test_without_a_store_there_are_no_invented_prices(phone):
    app = phone(store={"offline": True})
    app.tap("#plus")
    app.page.wait_for_selector("#again:enabled")
    text = app.page.locator("#shop").inner_text()
    assert "No pude conectarme" in text and "$" not in text
    app.js("iphone.change({ offline: false })")
    app.tap("#again")
    app.page.wait_for_selector("#buy")


def test_who_already_paid_keeps_plus_without_connection_until_it_ends(phone):
    app = phone(store=OWNED)
    app.js("iphone.change({ offline: true })")
    app.open()
    assert app.js("shop.on")
    app.js("localStorage.setItem('app.paid', String(Date.now() - 1000))")
    app.open()
    assert not app.js("shop.on")


# ---------- cities ----------
def test_another_city_comes_with_plus(phone):
    app = phone()
    assert "🔒" in app.page.locator("#city option[value=tokyo]").text_content()
    app.page.select_option("#city", "tokyo")
    assert app.page.locator("#shop").is_visible()
    assert "Tokio viene con Plus" in app.page.locator("#wanted").text_content()
    assert app.js("CITY") == "cdmx" and app.page.locator("#city").input_value() == ""
    app.tap("#buy")
    app.page.wait_for_selector("#mine")
    app.tap("#shopClose")
    app.page.select_option("#city", "tokyo")
    app.page.wait_for_function("CITY === 'tokyo'")
    app.page.wait_for_timeout(400)
    assert "latitude=35.69" in app.weather[-1]
    assert "🔒" not in app.page.locator("#city").inner_text()


def test_landscapes_and_your_own_city_are_free(phone):
    app = phone()
    app.page.select_option("#city", "cdmx")
    assert not app.page.locator("#shop").is_visible()
    app.page.select_option("#city", "coast")
    app.page.wait_for_function("CITY === 'coast'")
    app.page.wait_for_timeout(300)
    assert not app.page.locator("#shop").is_visible() and app.js("CITY") == "coast"


def test_without_location_you_can_pick_your_city_for_free(phone):
    app = phone(location=None)
    assert "No sé dónde estás" in app.page.locator("#notice").text_content()
    app.page.select_option("#city", "monterrey")
    app.page.wait_for_function("CITY === 'monterrey' && data.weather.length")
    assert not app.page.locator("#shop").is_visible()
    assert "latitude=25.669" in app.weather[-1]


def test_your_exact_place_never_leaves_the_phone(phone):
    app = phone()
    assert app.weather and all("latitude=19.5&longitude=-99.2&" in url for url in app.weather)


# ---------- the day ----------
def test_a_day_with_plans(phone):
    app = phone(events=[event("fut con los cuates", 1), event("dentista", 25)])
    if NOW.hour < 22:
        assert "fut con los cuates" in app.page.locator("#list").inner_text()
        app.tap("#list button")
        assert "fut con los cuates" in app.page.locator("#name").text_content()
    app.page.locator("#days button").nth(1).tap()
    app.page.wait_for_function("$('list').textContent.includes('dentista')")
    app.page.wait_for_function("iphone.widget()?.entries.length")


def test_without_calendar_it_asks_for_it(phone):
    app = phone(calendar=False)
    assert "No puedo ver tu calendario" in app.page.locator("#notice").text_content()
    app.tap("#settings")
    assert ["settings"] in app.log


def test_without_internet_it_still_draws_your_day(phone):
    app = phone(events=[event("cena", 0)])
    app.offline = True
    app.open()
    assert "cena" in app.page.locator("#list").inner_text()
    assert "No pude obtener el clima" in app.page.locator("body").inner_text()


# ---------- the screen ----------
@pytest.mark.parametrize("device", ["iPhone SE", "iPhone 13", "iPhone 15 Pro Max"])
@pytest.mark.parametrize("language", ["es-MX", "en-US"])
def test_the_shop_fits_and_can_be_tapped(phone, device, language):
    app = phone(language=language, device=device)
    app.tap("#plus")
    app.page.wait_for_selector("#buy")
    wide, screen = app.js("[$('shop').scrollWidth, innerWidth]")
    assert wide <= screen
    assert app.js("$('buy').getBoundingClientRect().bottom <= innerHeight - (innerHeight > 700 ? 81 : 0)")  # you see it without sliding
    small = app.js("""[...document.querySelectorAll('#shop button, #shop a')]
      .filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent)""")
    assert small == []
    text = app.page.locator("#shop").inner_text()
    assert ("Comprar" in text) == (language == "es-MX") and ("Buy" in text) == (language == "en-US")
