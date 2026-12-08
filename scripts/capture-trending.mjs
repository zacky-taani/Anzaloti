import { spawn } from 'child_process';
import fs from 'fs';

async function main() {
  const artifactDir = 'C:/Users/mrzaa/.gemini/antigravity/brain/fc719b57-5d70-4884-9069-3954a047d2fd';
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9255',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900',
    'http://localhost:3000/'
  ]);

  await new Promise(r => setTimeout(r, 3500));
  const res = await fetch('http://127.0.0.1:9255/json');
  const targets = await res.json();
  const t = targets.find(t => t.type === 'page');
  const ws = new WebSocket(t.webSocketDebuggerUrl);

  let id = 1;
  const send = (m, p = {}) => new Promise((resolve) => {
    const cur = id++;
    const handler = (e) => {
      const d = JSON.parse(e.data);
      if (d.id === cur) { ws.removeEventListener('message', handler); resolve(d.result); }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: cur, method: m, params: p }));
  });

  await new Promise(r => ws.onopen = r);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: 'http://localhost:3000/' });
  await new Promise(r => setTimeout(r, 3500));

  await send('Runtime.evaluate', {
    expression: `
      document.documentElement.classList.remove('dark');
      const el = [...document.querySelectorAll('h2')].find(h => h.textContent?.includes('Trending Marketplace') || h.textContent?.includes('Badeecooyinka'));
      el?.scrollIntoView({ block: 'start' });
    `
  });
  await new Promise(r => setTimeout(r, 3000));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/verify_trending_products.png`, Buffer.from(shot.data, 'base64'));
  console.log('Saved verify_trending_products.png');

  ws.close();
  chrome.kill();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
