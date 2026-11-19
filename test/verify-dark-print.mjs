// Captures dark-mode screenshot + print PDF of index.html. Windows-targeted dev tool.
// Usage: node test/verify-dark-print.mjs
import { readFileSync, writeFileSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'test', 'screenshots');
mkdirSync(out, { recursive: true });

const chrome = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
].find(existsSync);
if (!chrome) { console.error('Chrome not found'); process.exit(1); }

const html = readFileSync(join(root, 'index.html'), 'utf8');
const darkHarness = `
<script>
window.addEventListener('load', () => {
  document.getElementById('email').value = 'demo@kiet.ac.in';
  document.getElementById('password').value = 'whatever';
  document.getElementById('loginForm').dispatchEvent(new Event('submit', { cancelable: true }));
  setTimeout(() => { toggleTheme(); }, 700);
});
</scr` + `ipt>`;
const printHarness = `
<script>
window.addEventListener('load', () => {
  document.getElementById('email').value = 'demo@kiet.ac.in';
  document.getElementById('password').value = 'whatever';
  document.getElementById('loginForm').dispatchEvent(new Event('submit', { cancelable: true }));
  setTimeout(() => { switchTab('guide'); }, 700);
});
</scr` + `ipt>`;

const tmpDark = join(root, '.dark-tmp.html');
const tmpPrint = join(root, '.print-tmp.html');
writeFileSync(tmpDark, html.replace('</body>', darkHarness + '\n</body>'));
writeFileSync(tmpPrint, html.replace('</body>', printHarness + '\n</body>'));

execFileSync(chrome, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--virtual-time-budget=6000', '--window-size=1400,900',
  `--screenshot=${join(out, 'dark.png')}`, 'file:///' + tmpDark.replaceAll('\\', '/'),
], { stdio: 'ignore' });

execFileSync(chrome, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--virtual-time-budget=6000',
  `--print-to-pdf=${join(out, 'guide-print.pdf')}`, 'file:///' + tmpPrint.replaceAll('\\', '/'),
], { stdio: 'ignore' });

rmSync(tmpDark, { force: true });
rmSync(tmpPrint, { force: true });
console.log('captured dark.png and guide-print.pdf');