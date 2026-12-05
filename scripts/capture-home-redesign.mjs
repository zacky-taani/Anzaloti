import { spawn } from 'child_process';
import fs from 'fs';

async function waitServer() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch('http://localhost:3000/api/health');
      if (r.ok) return;
    } catch {}
    await new Promise(r => setTimeout(r, 2000));
  }
  throw new Error('Server timeout');
}

async function main() {
  await waitServer();
  const artifactDir = 'C:/Users/mrzaa/.gemini/antigravity/brain/fc719b57-5d70-4884-9069-3954a047d2fd';
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9251',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900',
    'http://localhost:3000/'
  ]);

  await new Promise(r => setTimeout(r, 3500));
  const res = await fetch('http://127.0.0.1:9251/json');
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
  await new Promise(r => setTimeout(r, 4000));

  // 1. Light mode hero
  await send('Runtime.evaluate', { expression: "document.documentElement.classList.remove('dark');" });
  await new Promise(r => setTimeout(r, 500));
  let shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/verify_hero_light.png`, Buffer.from(shot.data, 'base64'));

  // 2. Light mode wholesale banner
  await send('Runtime.evaluate', {
    expression: "document.querySelector('[aria-labelledby=\"wholesale-pricing-heading\"]')?.scrollIntoView({ block: 'center' });"
  });
  await new Promise(r => setTimeout(r, 500));
  shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/verify_wholesale_light.png`, Buffer.from(shot.data, 'base64'));

  // 3. Light mode footer newsletter banner & bottom footer
  await send('Runtime.evaluate', {
    expression: "document.querySelector('footer')?.scrollIntoView({ block: 'start' });"
  });
  await new Promise(r => setTimeout(r, 500));
  shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/verify_newsletter_light.png`, Buffer.from(shot.data, 'base64'));

  await send('Runtime.evaluate', {
    expression: "window.scrollTo(0, document.body.scrollHeight);"
  });
  await new Promise(r => setTimeout(r, 500));
  shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/verify_footer_bottom_light.png`, Buffer.from(shot.data, 'base64'));

  // 4. Dark mode hero (Pure black like Dugsiiye)
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.add('dark'); window.scrollTo(0, 0);"
  });
  await new Promise(r => setTimeout(r, 600));
  shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/verify_hero_dark.png`, Buffer.from(shot.data, 'base64'));

  ws.close();
  chrome.kill();
  console.log('Captured all 4 verification screenshots!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
