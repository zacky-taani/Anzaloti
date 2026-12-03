import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

type CdpTarget = { type: string; url: string; webSocketDebuggerUrl?: string };
type CdpResult = { data?: string };
type CdpMessage = { id?: number; result?: CdpResult; error?: { message?: string } };

async function main() {
  const chrome = spawn(process.env.CHROME_PATH || 'chrome', [
    '--headless=new',
    '--remote-debugging-port=9232',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1280,1000',
    'http://localhost:3000/'
  ]);
  await new Promise(r => setTimeout(r, 2000));
  const res = await fetch('http://127.0.0.1:9232/json');
  const targets = await res.json() as CdpTarget[];
  const t = targets.find(target => target.type === 'page' && target.url.includes('3000'));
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
  await new Promise(r => setTimeout(r, 2000));

  // Set language to Somali
  await send('Runtime.evaluate', {
    expression: "localStorage.setItem('anzaloti_lang', 'so'); window.dispatchEvent(new Event('anzaloti-lang-changed'));"
  });
  await new Promise(r => setTimeout(r, 1000));

  // Somali Desktop
  const ssSoDesktop = await send('Page.captureScreenshot', { format: 'png' });
  if (!ssSoDesktop.data) throw new Error('Chrome did not return the Somali desktop screenshot.');
  fs.writeFileSync(path.join(os.tmpdir(), 'hero_desktop_so.png'), Buffer.from(ssSoDesktop.data, 'base64'));

  // Somali Mobile
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
  await new Promise(r => setTimeout(r, 500));
  const ssSoMobile = await send('Page.captureScreenshot', { format: 'png' });
  if (!ssSoMobile.data) throw new Error('Chrome did not return the Somali mobile screenshot.');
  fs.writeFileSync(path.join(os.tmpdir(), 'hero_mobile_so.png'), Buffer.from(ssSoMobile.data, 'base64'));

  // Switch back to English
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Runtime.evaluate', {
    expression: "localStorage.setItem('anzaloti_lang', 'en'); window.dispatchEvent(new Event('anzaloti-lang-changed'));"
  });
  await new Promise(r => setTimeout(r, 1000));

  // English Desktop
  const ssEnDesktop = await send('Page.captureScreenshot', { format: 'png' });
  if (!ssEnDesktop.data) throw new Error('Chrome did not return the English desktop screenshot.');
  fs.writeFileSync(path.join(os.tmpdir(), 'hero_desktop_en.png'), Buffer.from(ssEnDesktop.data, 'base64'));

  ws.close();
  chrome.kill();
  console.log('All screenshots captured successfully!');
}

main().catch(console.error);
