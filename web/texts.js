// The app's texts are written in English in the code. texts/es.json has each one in Spanish; for another language, add its file.
// The language is the phone's or the browser's. To try one: http://127.0.0.1:8000/?lang=es

const language = (new URLSearchParams(location.search).get('lang') || globalThis.LANGUAGE || navigator.language || 'en')
  .slice(0, 2)
  .toLowerCase();
let known = typeof TEXTS === 'undefined' ? {} : TEXTS[language] || {}; // the iPhone app already carries them inside

// t('{n} events', { n: 3 }) -> '3 eventos'. If nobody has translated it, it stays in English.
function t(text, values = {}) {
  const said = Object.hasOwn(known, text) ? known[text] : text;
  return said.replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);
}

function translatePage() {
  const change = (text) => text.replace(/\S[\s\S]*\S|\S/, (inside) => t(inside.replace(/\s+/g, ' ')));
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!['SCRIPT', 'STYLE'].includes(node.parentNode.tagName) && node.data.trim()) node.data = change(node.data);
  }
  for (const name of ['aria-label', 'placeholder', 'value'])
    for (const e of document.querySelectorAll(`[${name}]`)) e.setAttribute(name, change(e.getAttribute(name)));
  document.title = t(document.title);
  document.documentElement.lang = !Object.keys(known).length ? 'en' : language;
}

const textsReady = (async () => {
  // also waits until every file has loaded: some listen to what app.js announces when it starts
  const loaded = new Promise((done) => addEventListener('DOMContentLoaded', done));
  if (typeof TEXTS === 'undefined' && language !== 'en') {
    const r = await fetch(`texts/${encodeURIComponent(language)}.json`).catch(() => null);
    if (r?.ok) known = await r.json();
  }
  await loaded;
  translatePage();
})();
