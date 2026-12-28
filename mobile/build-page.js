// Puts the web page (../web) and the phone's own files into a single text, page.html.js, that the app shows.
// It runs by itself after "npm install" and before "npm start". The scenes live only in ../web: don't copy them here.
const fs = require('fs');
const path = require('path');

const read = (...parts) => fs.readFileSync(path.join(__dirname, ...parts), 'utf8');
const json = (...parts) => JSON.stringify(JSON.parse(read(...parts)));

let html = read('..', 'web', 'index.html');
function swap(from, to) {
  if (html.split(from).length !== 2) throw new Error(`build-page.js: expected exactly one "${from}" in web/index.html`);
  html = html.replace(from, () => to);
}

const scripts = [...html.matchAll(/<script src="([\w-]+\.js)"><\/script>\s*/g)];
const languages = fs.readdirSync(path.join(__dirname, '..', 'catalog', 'languages')).sort();
const texts = fs.readdirSync(path.join(__dirname, '..', 'web', 'texts')).map((f) => f.replace('.json', ''));
const code = [
  `const ACTIVITIES = ${json('..', 'catalog', 'activities.json')};`,
  `const DESTINATIONS = ${json('..', 'catalog', 'destinations.json')};`,
  `const LANGUAGES = [${languages.map((f) => json('..', 'catalog', 'languages', f))}];`,
  `const MODEL = ${json('page', 'model.json')};`,
  `const TEXTS = {${texts.map((l) => `${l}: ${json('..', 'web', 'texts', `${l}.json`)}`)}};`,
  read('page', 'brain.js'),
  read('page', 'phone.js'),
  ...scripts.map((s) => read('..', 'web', s[1])),
  read('page', 'shop.js'),
  read('page', 'lock.js'),
  read('page', 'look.js'),
  read('page', 'widget.js'),
];
if (!scripts.length || code.some((c) => c.includes('</script'))) throw new Error('build-page.js: check the scripts');

scripts.forEach((s, i) => swap(s[0], i ? '' : '<!--scripts-->'));
swap('<!--scripts-->', code.map((c) => `<script>${c}</script>`).join('\n'));
swap('width=device-width,initial-scale=1', 'width=device-width,initial-scale=1,viewport-fit=cover');
swap(
  '<link rel="stylesheet" href="style.css" />',
  `<style>${read('..', 'web', 'style.css')}${read('page', 'phone.css')}</style>`,
);
html = html.replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/, ''); // the iPhone's own font: works offline

fs.writeFileSync(path.join(__dirname, 'page.html.js'), `export default ${JSON.stringify(html)};\n`);
console.log(`page.html.js: ${(html.length / 1e6).toFixed(1)} MB`);
