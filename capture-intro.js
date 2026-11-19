const fs = require('fs');
const { execFileSync } = require('child_process');
const tmp = 'E:\\Code Space\\Digital Ace\\Ace\\.intro-capture.html';
fs.copyFileSync('index.html', tmp);
try {
  execFileSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
    '--virtual-time-budget=1000', '--window-size=1400,900',
    '--screenshot=E:\\Code Space\\Digital Ace\\Ace\\test\\screenshots\\intro.png',
    'file:///E:/Code%20Space/Digital%20Ace/Ace/.intro-capture.html',
  ], { 'stdio': 'ignore' });
  console.log('captured');
} finally {
  fs.unlinkSync(tmp);
}