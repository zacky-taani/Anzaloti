import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';

type CdpTarget = { type: string; webSocketDebuggerUrl?: string };
type CdpResult = { data?: string };
type CdpMessage = { id?: number; result?: CdpResult; error?: { message?: string } };

async function capture() {
  const artifactDir = os.tmpdir();
  const chrome = spawn(process.env.CHROME_PATH || 'chrome', [
    '--headless=new',
    '--remote-debugging-port=9233',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,1100',
    'http://localhost:3000/categories'
  ]);

  await new Promise(r => setTimeout(r, 2500));
  const res = await fetch('http://127.0.0.1:9233/json');
  const targets = await res.json() as CdpTarget[];
  const t = targets.find(target => target.type === 'page');
  if (!t?.webSocketDebuggerUrl) throw new Error('Chrome did not expose a page target.');
  const ws = new WebSocket(t.webSocketDebuggerUrl);

  let id = 1;
  const send = (method: string, params: Record<string, unknown> = {}): Promise<CdpResult> => new Promise((resolve, reject) => {
    const cur = id++;
    const handler = (event: MessageEvent<string>) => {
      const message = JSON.parse(event.data) as CdpMessage;
      if (message.id === cur) {
        ws.removeEventListener('message', handler);
        if (message.error) reject(new Error(message.error.message || 'Chrome DevTools request failed.'));
        else resolve(message.result || {});
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: cur, method, params }));
  });

  await new Promise<void>(resolve => ws.addEventListener('open', () => resolve(), { once: true }));
  await send('Page.enable');
  await send('Runtime.enable');

  // --- 1. Categories Page Light Mode (Af-Soomaali Full Page) ---
  await send('Page.navigate', { url: 'http://localhost:3000/categories' });
  await new Promise(r => setTimeout(r, 2000));
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.remove('dark'); localStorage.setItem('anzaloti_lang', 'so'); window.dispatchEvent(new Event('anzaloti-lang-changed'));"
  });
  await new Promise(r => setTimeout(r, 1500));
  const catLight = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (!catLight.data) throw new Error('Chrome did not return the categories screenshot.');
  fs.writeFileSync(`${artifactDir}/categories_page_light_verified.png`, Buffer.from(catLight.data, 'base64'));
  console.log('Saved categories_page_light_verified.png');

  // --- 2. Categories Page Dark Mode (Full Page) ---
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.add('dark');"
  });
  await new Promise(r => setTimeout(r, 1000));
  const catDark = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (!catDark.data) throw new Error('Chrome did not return the categories screenshot.');
  fs.writeFileSync(`${artifactDir}/categories_page_dark_verified.png`, Buffer.from(catDark.data, 'base64'));
  console.log('Saved categories_page_dark_verified.png');

  // --- 3. Vendors Page Light Mode (Full Page) ---
  await send('Page.navigate', { url: 'http://localhost:3000/vendors' });
  await new Promise(r => setTimeout(r, 2000));
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.remove('dark'); localStorage.setItem('anzaloti_lang', 'so'); window.dispatchEvent(new Event('anzaloti-lang-changed'));"
  });
  await new Promise(r => setTimeout(r, 1500));
  const venLight = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (!venLight.data) throw new Error('Chrome did not return the vendors screenshot.');
  fs.writeFileSync(`${artifactDir}/vendors_page_light_verified.png`, Buffer.from(venLight.data, 'base64'));
  console.log('Saved vendors_page_light_verified.png');

  // --- 4. Vendors Page Dark Mode (Full Page) ---
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.add('dark');"
  });
  await new Promise(r => setTimeout(r, 1000));
  const venDark = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (!venDark.data) throw new Error('Chrome did not return the vendors screenshot.');
  fs.writeFileSync(`${artifactDir}/vendors_page_dark_verified.png`, Buffer.from(venDark.data, 'base64'));
  console.log('Saved vendors_page_dark_verified.png');

  ws.close();
  chrome.kill();
  console.log('All verification screenshots complete!');
}

capture().catch(console.error);
