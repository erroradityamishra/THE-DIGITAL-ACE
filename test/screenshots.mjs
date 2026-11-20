// Captures screenshots of index.html in headless Chrome. No dependencies.
// Usage: node test/screenshots.mjs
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

// login harness: dismiss intro, optionally submit login, then jump to a tab
const loginHarness = (tab) => `
<script>
window.addEventListener('load', () => {
  document.getElementById('startNowBtn').click();
  ${tab === null ? '' : `
  document.getElementById('email').value = 'demo@kiet.ac.in';
  document.getElementById('password').value = 'whatever';
  document.getElementById('loginForm').dispatchEvent(new Event('submit', { cancelable: true }));
  setTimeout(() => { if ('${tab}' !== 'dashboard') switchTab('${tab}'); }, 700);
  setTimeout(() => document.getElementById('loginScreen').classList.add('hidden'), 700);`}
});
</scr` + `ipt>`;

const shots = [
  { name: 'intro', tab: 'raw' },
  { name: 'login', tab: null },
  { name: 'dashboard', tab: 'dashboard' },
  { name: 'journey', tab: 'journey' },
  { name: 'metrics', tab: 'metrics' },
  { name: 'guide', tab: 'guide' },
];

for (const shot of shots) {
  // unique filename per capture: Chrome caches file:// URLs by path and serves stale shots otherwise
  const tmp = join(root, `.shot-${shot.name}-${process.pid}.html`);
  const src = shot.tab === 'raw' ? html : html.replace('</body>', loginHarness(shot.tab) + '\n</body>');
  writeFileSync(tmp, src);
  execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--incognito',
    '--force-prefers-reduced-motion',
    '--hide-scrollbars', '--virtual-time-budget=6000', '--window-size=1400,900',
    `--screenshot=${join(out, shot.name + '.png')}`,
    'file:///' + tmp.replaceAll('\\', '/'),
  ], { stdio: 'ignore' });
  rmSync(tmp, { force: true });
  console.log('captured', shot.name);
}