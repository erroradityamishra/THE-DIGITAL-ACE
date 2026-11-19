const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
try { new Function(m[1]); console.log('JS syntax OK'); } catch (e) { console.log('SYNTAX ERROR:', e.message); process.exit(1); }