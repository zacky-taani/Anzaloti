import { spawn } from 'child_process';
import fs from 'fs';

async function main() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9232',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1280,1000',
    'http://localhost:3000/'
  ]);
  await new Promise(r => setTimeout(r, 2000));
  const res = await fetch('http://127.0.0.1:9232/json');
  const targets = await res.json();
  const t = targets.find(t => t.type === 'page' && t.url.includes('3000'));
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
  await new Promise(r => setTimeout(r, 2000));

  // Set language to Somali
  await send('Runtime.evaluate', { 
    expression: "localStorage.setItem('anzaloti_lang', 'so'); window.dispatchEvent(new Event('anzaloti-lang-changed'));" 
  });
  await new Promise(r => setTimeout(r, 1000));

  // Somali Desktop
  const ssSoDesktop = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/mrzaa/.gemini/antigravity/brain/fc719b57-5d70-4884-9069-3954a047d2fd/hero_desktop_so.png', Buffer.from(ssSoDesktop.data, 'base64'));

  // Somali Mobile
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
  await new Promise(r => setTimeout(r, 500));
  const ssSoMobile = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/mrzaa/.gemini/antigravity/brain/fc719b57-5d70-4884-9069-3954a047d2fd/hero_mobile_so.png', Buffer.from(ssSoMobile.data, 'base64'));

  // Switch back to English
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Runtime.evaluate', { 
    expression: "localStorage.setItem('anzaloti_lang', 'en'); window.dispatchEvent(new Event('anzaloti-lang-changed'));" 
  });
  await new Promise(r => setTimeout(r, 1000));

  // English Desktop
  const ssEnDesktop = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/mrzaa/.gemini/antigravity/brain/fc719b57-5d70-4884-9069-3954a047d2fd/hero_desktop_en.png', Buffer.from(ssEnDesktop.data, 'base64'));

  ws.close();
  chrome.kill();
  console.log('All screenshots captured successfully!');
}

main().catch(console.error);
