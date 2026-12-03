import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

type CdpTarget = { type: string; webSocketDebuggerUrl?: string };
type CdpResult = { data?: string };
type CdpMessage = { id?: number; result?: CdpResult; error?: { message?: string } };

async function main() {
  const screenshotPath = path.join(os.tmpdir(), 'login_otp_received_dark.png');
  const chrome = spawn(process.env.CHROME_PATH || 'chrome', [
    '--headless=new',
    '--remote-debugging-port=9236',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1280,950',
    'http://localhost:3000/login'
  ]);

  await new Promise(r => setTimeout(r, 2500));
  const res = await fetch('http://127.0.0.1:9236/json');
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

  await send('Page.navigate', { url: 'http://localhost:3000/login' });
  await new Promise(r => setTimeout(r, 2000));
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.add('dark');"
  });
  await new Promise(r => setTimeout(r, 1000));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (!shot.data) throw new Error('Chrome did not return screenshot data.');
  fs.writeFileSync(screenshotPath, Buffer.from(shot.data, 'base64'));
  console.log(`Saved screenshot: ${screenshotPath}`);

  ws.close();
  chrome.kill();
}

main().catch(console.error);
