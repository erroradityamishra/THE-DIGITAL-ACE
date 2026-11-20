// ponytail smoke test: drives index.html in headless Chrome, asserts the whole flow.
// No dependencies — uses the chrome binary already on this machine.
// Run: node test/smoke.mjs
import { readFileSync, writeFileSync, rmSync, existsSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const chromeCandidates = process.env.CHROME_BIN
  ? [process.env.CHROME_BIN]
  : [
      '/usr/bin/google-chrome',               // Linux CI (ubuntu-latest)
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', // macOS
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    ];
const chrome = chromeCandidates.find(existsSync);
if (!chrome) { console.error('Chrome not found — set CHROME_BIN'); process.exit(1); }

// The harness runs INSIDE the page (virtual-time-budget fast-forwards all timers).
const harness = `
<script>
window.addEventListener('load', () => {
  const out = [];
  const log = (name, ok) => out.push((ok ? 'PASS' : 'FAIL') + ' ' + name);
  const step = (name, fn) => { try { fn(); } catch (e) { log(name + ' — error: ' + (e.message || e), false); } };

  step('start now opens login', () => {
    const btn = document.getElementById('startNowBtn');
    log('start now button present', !!btn);
    btn.click();
    log('start now shows loginScreen', !document.getElementById('loginScreen').classList.contains('hidden'));
    log('start now keeps mainApp hidden', document.getElementById('mainApp').classList.contains('hidden'));
  });

  step('login form submits', () => {
    document.getElementById('email').value = 'demo@kiet.ac.in';
    document.getElementById('password').value = 'whatever';
    document.getElementById('loginForm').dispatchEvent(new Event('submit', { cancelable: true }));
  });

  setTimeout(() => {
    step('intro overlay removed', () => log('intro overlay removed', !document.getElementById('introOverlay')));
    step('login hides loginScreen', () => log('login hides loginScreen', document.getElementById('loginScreen').classList.contains('hidden')));
    step('login shows mainApp', () => log('login shows mainApp', !document.getElementById('mainApp').classList.contains('hidden')));

    step('tab switch to journey', () => {
      switchTab('journey');
      log('journey tab visible', !document.getElementById('view-journey').classList.contains('hidden'));
      log('dashboard hidden after tab switch', document.getElementById('view-dashboard').classList.contains('hidden'));
    });

    step('chat with XSS payload', () => {
      const input = document.getElementById('chatInput');
      input.value = '<img src=x onerror=alert(1)> python';
      document.getElementById('chatForm').dispatchEvent(new Event('submit', { cancelable: true }));
    });

    setTimeout(() => {
      step('chat XSS escaped', () => {
        const payload = document.querySelector('#chat-container img[src="x"], #chat-container [onerror]');
        const text = document.getElementById('chat-container').textContent;
        log('XSS payload escaped', !payload && text.includes('<img'));
        log('bot replied to python keyword', document.getElementById('chat-container').innerHTML.includes('Python 3.11'));
      });

      step('theme toggle', () => {
        const before = document.body.getAttribute('data-theme');
        toggleTheme();
        log('theme toggles', document.body.getAttribute('data-theme') !== before);
        toggleTheme();
      });

      step('resources search filters', () => {
        const search = document.getElementById('resourceSearch');
        search.value = 'tensorflow';
        search.dispatchEvent(new Event('input', { bubbles: true }));
      });

      setTimeout(() => {
        step('search results', () => {
          const cards = [...document.querySelectorAll('.resource-card')];
          const visible = cards.filter(c => c.style.display !== 'none');
          log('search narrows to tensorflow card', visible.length === 1 && visible[0].textContent.toLowerCase().includes('tensorflow'));
        });

        step('metrics animate', () => switchTab('metrics'));
        setTimeout(() => {
          step('metric ring offset set', () => {
            const offset = parseFloat(document.getElementById('metric1').style.strokeDashoffset);
            log('metric ring animated (offset set)', !isNaN(offset) && offset < 283);
          });
          step('metric5 displays 4.5', () => log('metric5 reads 4.5 not 9.0', document.getElementById('metric5-value').textContent.trim() === '4.5'));
          step('active tab tracks view', () => log('metrics nav active', document.getElementById('btn-metrics').classList.contains('active')));

          step('team grid renders', () => log('team grid has 5 cards', document.querySelectorAll('#teamGrid > div').length === 5));

          const pre = document.createElement('pre');
          pre.id = 'smoke-results';
          pre.textContent = out.join('\\n');
          document.body.appendChild(pre);
        }, 2500); // metric5 animation finishes at ~100 + 4*150 + 900 ms
      }, 400);
    }, 1800);
  }, 800);
});
</scr` + `ipt>`;

const html = readFileSync(join(root, 'index.html'), 'utf8');
const tmp = join(root, `.smoke-tmp-${process.pid}.html`);
writeFileSync(tmp, html.replace('</body>', harness + '\n</body>'));

const profile = mkdtempSync(join(tmpdir(), 'da-smoke-')); // fresh localStorage every run
let dump;
try {
  dump = execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--user-data-dir=' + profile,
    '--virtual-time-budget=8000', '--dump-dom', 'file:///' + tmp.replaceAll('\\', '/'),
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
} finally {
  rmSync(tmp, { force: true });
  rmSync(profile, { recursive: true, force: true });
}

const match = dump.match(/<pre[^>]*id="smoke-results"[^>]*>([\s\S]*?)<\/pre>/);
if (!match) { console.error('HARNESS DID NOT REPORT (page error?)'); process.exit(1); }

const results = match[1].trim().split('\n');
let failures = 0;
for (const line of results) {
  if (line.startsWith('FAIL')) failures++;
  console.log(line);
}
console.log(failures === 0 ? `\nSMOKE OK — ${results.length} checks passed` : `\nSMOKE FAILED — ${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);