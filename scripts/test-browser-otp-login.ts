import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

type CdpTarget = { type: string; webSocketDebuggerUrl?: string };
type CdpResult = { data?: string; result?: { value?: unknown } };
type CdpMessage = { id?: number; result?: CdpResult; error?: { message?: string } };

async function main() {
  if (process.env.ALLOW_TEST_DB_WRITES !== 'true') {
    throw new Error('Set ALLOW_TEST_DB_WRITES=true before requesting a test OTP.');
  }

  const email = process.env.TEST_USER_EMAIL;
  if (!email) throw new Error('Set TEST_USER_EMAIL to the account to test.');

  const port = 9250;
  const chrome = spawn(process.env.CHROME_PATH || 'chrome', [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900',
    'http://localhost:3000/login',
  ]);
  let ws: WebSocket | undefined;

  try {
    await new Promise(resolve => setTimeout(resolve, 2500));
    const response = await fetch(`http://127.0.0.1:${port}/json`);
    if (!response.ok) throw new Error(`Chrome DevTools returned HTTP ${response.status}.`);
    const targets = await response.json() as CdpTarget[];
    const target = targets.find(page => page.type === 'page');
    if (!target?.webSocketDebuggerUrl) throw new Error('Chrome did not expose a page target.');

    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise<void>((resolve, reject) => {
      ws?.addEventListener('open', () => resolve(), { once: true });
      ws?.addEventListener('error', () => reject(new Error('Could not connect to Chrome DevTools.')), { once: true });
    });

    let id = 1;
    const send = (method: string, params: Record<string, unknown> = {}): Promise<CdpResult> =>
      new Promise((resolve, reject) => {
        const requestId = id++;
        const handler = (event: MessageEvent<string>) => {
          const message = JSON.parse(event.data) as CdpMessage;
          if (message.id !== requestId) return;
          ws?.removeEventListener('message', handler);
          if (message.error) reject(new Error(message.error.message || 'Chrome DevTools request failed.'));
          else resolve(message.result || {});
        };
        ws?.addEventListener('message', handler);
        ws?.send(JSON.stringify({ id: requestId, method, params }));
      });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const emailFilled = await send('Runtime.evaluate', {
      expression: `(() => {
        const input = document.querySelector('input[type="email"]');
        const submit = document.querySelector('button[type="submit"]');
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
        if (!input || !submit || !setter) return false;
        setter.call(input, ${JSON.stringify(email)});
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        submit.click();
        return true;
      })()`,
      returnByValue: true,
    });
    if (emailFilled.result?.value !== true) throw new Error('Could not submit the test email.');

    await new Promise(resolve => setTimeout(resolve, 2000));
    const otpScreen = await send('Page.captureScreenshot', { format: 'png' });
    if (!otpScreen.data) throw new Error('Chrome did not return the OTP screenshot.');
    fs.writeFileSync(path.join(os.tmpdir(), 'step1_otp_screen.png'), Buffer.from(otpScreen.data, 'base64'));

    const otpPopulated = await send('Runtime.evaluate', {
      expression: `Boolean(document.querySelector('input[inputmode="numeric"], input[name="otp"], input[placeholder*="OTP"], input[maxlength="6"]')?.value)`,
      returnByValue: true,
    });
    console.log('OTP field populated:', otpPopulated.result?.value === true);

    const verified = await send('Runtime.evaluate', {
      expression: `(() => {
        const submit = document.querySelector('button[type="submit"]');
        if (!submit) return false;
        submit.click();
        return true;
      })()`,
      returnByValue: true,
    });
    if (verified.result?.value !== true) throw new Error('Could not submit the OTP form.');

    await new Promise(resolve => setTimeout(resolve, 3000));
    const finalScreenshot = await send('Page.captureScreenshot', { format: 'png' });
    if (!finalScreenshot.data) throw new Error('Chrome did not return the post-login screenshot.');
    const screenshotPath = path.join(os.tmpdir(), 'login_successful_verified.png');
    fs.writeFileSync(screenshotPath, Buffer.from(finalScreenshot.data, 'base64'));
    console.log(`Saved screenshot: ${screenshotPath}`);
  } finally {
    ws?.close();
    chrome.kill();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
