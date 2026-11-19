const fs = require('fs');
const read = p => fs.readFileSync(p, 'utf8');

let html = read('index.html');
const sidebar = read('new_sidebar.txt').replace(/\n$/, '');
const topbar = read('new_topbar.txt').replace(/\n$/, '');
const dashboard = read('new_dashboard.txt').replace(/\n$/, '');
const js = read('new_js.txt').replace(/\n$/, '');

// 1. Sidebar
const sbStart = html.indexOf('        <!-- SIDEBAR -->');
const mcStart = html.indexOf('        <!-- MAIN CONTENT -->');
if (sbStart < 0 || mcStart <= sbStart) throw new Error('sidebar markers not found');
html = html.slice(0, sbStart) + sidebar + '\n\n' + html.slice(mcStart);

// 2. Top bar after <main ...>
const mainLine = /^(\s*<main id="main-content"[^>]*>\s*\n)/m;
if (!mainLine.test(html)) throw new Error('main tag not found');
html = html.replace(mainLine, '$1' + topbar + '\n\n');

// 3. Dashboard section
const dashStart = html.indexOf('            <!-- VIEW: DASHBOARD -->');
const chatStart = html.indexOf('            <!-- VIEW: AI CHAT MENTOR -->');
if (dashStart < 0 || chatStart <= dashStart) throw new Error('dashboard markers not found');
html = html.slice(0, dashStart) + dashboard + '\n\n' + html.slice(chatStart);

// 4. switchTab top bar title update
const sw = "            if (activeBtn) { activeBtn.classList.add('active'); activeBtn.setAttribute('aria-current', 'page'); }";
if (!html.includes(sw)) throw new Error('switchTab marker not found');
html = html.replace(sw, sw + '\n\n            const topbarTitle = document.getElementById(\'topbarTitle\');\n            const tabTitles = { dashboard: \'Dashboard\', chat: \'AI Mentor\', resources: \'Resources Vault\', journey: \'Project Journey\', metrics: \'Metrics & Impact\', guide: \'Project Guide\', team: \'Team\' };\n            if (topbarTitle && tabTitles[tabId]) topbarTitle.textContent = tabTitles[tabId];');

// 5. Insert CMD-K + bell JS before AI SETTINGS MODAL section
const modalMarker = '        // --- AI SETTINGS MODAL ---';
if (!html.includes(modalMarker)) throw new Error('modal marker not found');
html = html.replace(modalMarker, js + '\n\n' + modalMarker);

fs.writeFileSync('index.html', html);
console.log('spliced: sidebar, topbar, dashboard, switchTab title, cmdk+bell');