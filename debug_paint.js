const fs = require('fs');
const { execFileSync } = require('child_process');
const html = fs.readFileSync('index.html', 'utf8');
const harness = `
<script>
window.addEventListener('load', () => {
  try {
    const errors = [];
    window.addEventListener('error', (e) => errors.push(String(e.message || e)));
    console.log = (...a) => {};
    document.getElementById('email').value = 'demo@kiet.ac.in';
    document.getElementById('password').value = 'whatever';
    document.getElementById('loginForm').dispatchEvent(new Event('submit', { cancelable: true }));
    setTimeout(() => {
      const pre = document.createElement('pre');
      pre.id = 'dbg';
      pre.textContent = JSON.stringify({
        errors,
        loginHidden: document.getElementById('loginScreen').classList.contains('hidden'),
        mainVisible: !document.getElementById('mainApp').classList.contains('hidden'),
        topbar: !!document.getElementById('topbarTitle'),
        topbarText: (document.getElementById('topbarTitle') || {}).textContent,
      });
      document.body.appendChild(pre);
    }, 900);
  } catch (e) {
    const pre = document.createElement('pre');
    pre.id = 'dbg';
    pre.textContent = 'HARNESS_ERR: ' + (e.message || e);
    document.body.appendChild(pre);
  }
});
</scr` + `ipt>`;
const tmp = 'E:\\Code Space\\Digital Ace\\Ace\\.debug-shot.html';
fs.writeFileSync(tmp, html.replace('</body>', harness + '\n</body>'));
try {
  const out = execFileSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-first-run',
    '--virtual-time-budget=6000', '--dump-dom', 'file:///E:/Code%20Space/Digital%20Ace/Ace/.debug-shot.html',
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const m = out.match(/<pre id="dbg">([\s\S]*?)<\/pre>/);
  console.log('dbg:', m ? m[1] : 'NO DBG PRE FOUND');
} finally {
  fs.unlinkSync(tmp);
}