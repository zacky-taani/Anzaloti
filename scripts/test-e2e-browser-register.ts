import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import crypto from 'crypto';

type CdpTarget = { type: string; webSocketDebuggerUrl?: string };
type CdpResult = { data?: string };
type CdpMessage = { id?: number; result?: CdpResult; error?: { message?: string } };

async function main() {
  const artifactDir = os.tmpdir();
  const chrome = spawn(process.env.CHROME_PATH || 'chrome', [
    '--headless=new',
    '--remote-debugging-port=9246',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1280,950',
    'http://localhost:3000/register'
  ]);

  await new Promise(r => setTimeout(r, 3000));
  const res = await fetch('http://127.0.0.1:9246/json');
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

  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.add('dark');"
  });

  const testUser = `test_${Date.now()}`;
  const testEmail = `${testUser}@example.com`;
  const testPass = crypto.randomBytes(16).toString('hex');

  console.log('Typing into inputs...');
  await send('Runtime.evaluate', {
    expression: `
      (() => {
        const inputs = document.querySelectorAll('main form input[type="text"], main form input[type="email"], main form input[type="password"]');
        if (inputs.length >= 3) {
          inputs[0].value = '${testUser}';
          inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
          inputs[0].dispatchEvent(new Event('change', { bubbles: true }));

          inputs[1].value = '${testEmail}';
          inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
          inputs[1].dispatchEvent(new Event('change', { bubbles: true }));

          inputs[2].value = '${testPass}';
          inputs[2].dispatchEvent(new Event('input', { bubbles: true }));
          inputs[2].dispatchEvent(new Event('change', { bubbles: true }));
        }
      })()
    `
  });
  await new Promise(r => setTimeout(r, 600));

  let shot = await send('Page.captureScreenshot', { format: 'png' });
  if (!shot.data) throw new Error('Chrome did not return screenshot data.');
  fs.writeFileSync(`${artifactDir}/register_filled_with_password.png`, Buffer.from(shot.data, 'base64'));
  console.log('Saved register_filled_with_password.png');

  ws.close();
  chrome.kill();
  console.log('Done!');
}

main().catch(console.error);
