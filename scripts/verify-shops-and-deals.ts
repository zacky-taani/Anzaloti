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
    '--remote-debugging-port=9234',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,1100',
    'http://localhost:3000/vendors'
  ]);

  await new Promise(r => setTimeout(r, 2500));
  const res = await fetch('http://127.0.0.1:9234/json');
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

  // 1. Vendors Light Mode
  await send('Page.navigate', { url: 'http://localhost:3000/vendors' });
  await new Promise(r => setTimeout(r, 2000));
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.remove('dark'); localStorage.setItem('anzaloti_lang', 'so'); window.dispatchEvent(new Event('anzaloti-lang-changed'));"
  });
  await new Promise(r => setTimeout(r, 1500));
  const venLight = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (!venLight.data) throw new Error('Chrome did not return the vendors screenshot.');
  fs.writeFileSync(`${artifactDir}/vendors_page_8shops_light.png`, Buffer.from(venLight.data, 'base64'));
  console.log('Saved vendors_page_8shops_light.png');

  // 2. Vendors Dark Mode
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.add('dark');"
  });
  await new Promise(r => setTimeout(r, 1000));
  const venDark = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (!venDark.data) throw new Error('Chrome did not return the vendors screenshot.');
  fs.writeFileSync(`${artifactDir}/vendors_page_8shops_dark.png`, Buffer.from(venDark.data, 'base64'));
  console.log('Saved vendors_page_8shops_dark.png');

  // 3. Deals Light Mode
  await send('Page.navigate', { url: 'http://localhost:3000/deals' });
  await new Promise(r => setTimeout(r, 2000));
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.remove('dark'); localStorage.setItem('anzaloti_lang', 'so'); window.dispatchEvent(new Event('anzaloti-lang-changed'));"
  });
  await send('Runtime.evaluate', {
    expression: "window.scrollTo(0, document.body.scrollHeight); setTimeout(() => window.scrollTo(0, 0), 500);"
  });
  await new Promise(r => setTimeout(r, 1500));
  const dealsLight = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (!dealsLight.data) throw new Error('Chrome did not return the deals screenshot.');
  fs.writeFileSync(`${artifactDir}/deals_page_14deals_light.png`, Buffer.from(dealsLight.data, 'base64'));
  console.log('Saved deals_page_14deals_light.png');

  // 4. Deals Dark Mode
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.add('dark'); window.scrollTo(0, document.body.scrollHeight); setTimeout(() => window.scrollTo(0, 0), 500);"
  });
  await new Promise(r => setTimeout(r, 1500));
  const dealsDark = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (!dealsDark.data) throw new Error('Chrome did not return the deals screenshot.');
  fs.writeFileSync(`${artifactDir}/deals_page_14deals_dark.png`, Buffer.from(dealsDark.data, 'base64'));
  console.log('Saved deals_page_14deals_dark.png');

  ws.close();
  chrome.kill();
  console.log('All verification screenshots saved successfully!');
}

capture().catch(console.error);
