import { spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import crypto from 'crypto';

async function main() {
  if (process.env.ALLOW_TEST_DB_WRITES !== "true") {
    throw new Error('Set ALLOW_TEST_DB_WRITES=true before submitting a registration.');
  }

  const artifactDir = os.tmpdir();
  const chrome = spawn(process.env.CHROME_PATH || 'chrome', [
    '--headless=new',
    '--remote-debugging-port=9235',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1280,950',
    'http://localhost:3000/register'
  ]);

  await new Promise(r => setTimeout(r, 2500));
  const res = await fetch('http://127.0.0.1:9235/json');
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

  // 1. Visit Register Page
  await send('Page.navigate', { url: 'http://localhost:3000/register' });
  await new Promise(r => setTimeout(r, 2000));
  await send('Runtime.evaluate', {
    expression: "document.documentElement.classList.add('dark');"
  });

  // Fill in form with real user data
  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = crypto.randomBytes(16).toString('hex');
  console.log('Testing registration with a generated example account.');

  await send('Runtime.evaluate', {
    expression: `
      function setReactValue(input, val) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(input, val);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const form = document.querySelector('main form');
      const textInput = form.querySelector('input[placeholder*="Username"]');
      const emailInput = form.querySelector('input[placeholder*="Email"]');
      const passwordInput = form.querySelector('input[type="password"]');

      setReactValue(textInput, 'Test User');
      setReactValue(emailInput, '${testEmail}');
      setReactValue(passwordInput, '${testPassword}');
    `
  });
  await new Promise(r => setTimeout(r, 1000));

  const regFormShot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/register_form_filled_dark.png`, Buffer.from(regFormShot.data, 'base64'));
  console.log('Saved register_form_filled_dark.png');

  // Click the form submit button
  await send('Runtime.evaluate', {
    expression: "document.querySelector('main form button[type=\"submit\"]').click();"
  });

  // Wait for registration API call, user creation, OTP dispatch, and redirect
  await new Promise(r => setTimeout(r, 6000));

  const loginRedirectShot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/login_otp_received_dark.png`, Buffer.from(loginRedirectShot.data, 'base64'));
  console.log('Saved login_otp_received_dark.png');

  ws.close();
  chrome.kill();
  console.log('Verification finished successfully!');
}

main().catch(console.error);
