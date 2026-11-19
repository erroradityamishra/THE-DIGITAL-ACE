const c = require('fs').readFileSync('index.html', 'utf8');
const tag = (t) => (c.match(new RegExp(t.replace(/[.*]/g, m => '\\' + m), 'g')) || []).length;
const counts = {};
for (const t of ['<main', '</main>', '<nav', '</nav>', '<div', '</div>', '<script', '</script>', '<style', '</style>']) counts[t] = tag(t);
console.log(counts);
const i = c.indexOf('id="main-content"');
console.log('top of main region:', JSON.stringify(c.slice(i - 30, i + 500)));