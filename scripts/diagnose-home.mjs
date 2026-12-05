import { spawn } from 'child_process';
import fs from 'fs';

async function main() {
  const artifactDir = 'C:/Users/mrzaa/.gemini/antigravity/brain/fc719b57-5d70-4884-9069-3954a047d2fd';
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9249',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900',
    'http://localhost:3000/'
  ]);

  await new Promise(r => setTimeout(r, 3500));
  const res = await fetch('http://127.0.0.1:9249/json');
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

  const logs = [];
  ws.addEventListener('message', (e) => {
    const d = JSON.parse(e.data);
    if (d.method === 'Runtime.consoleAPICalled') {
      logs.push({ type: d.params.type, args: d.params.args?.map(a => a.value || a.description) });
    }
    if (d.method === 'Runtime.exceptionThrown') {
      logs.push({ type: 'EXCEPTION', details: d.params.exceptionDetails });
    }
  });

  await new Promise(r => ws.onopen = r);
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.navigate', { url: 'http://localhost:3000/' });
  await new Promise(r => setTimeout(r, 4000));

  const domInfo = await send('Runtime.evaluate', {
    expression: `JSON.stringify({
      title: document.title,
      url: location.href,
      bodyTextLen: document.body?.innerText?.length || 0,
      bodyPreview: (document.body?.innerText || '').slice(0, 500),
      nextjsPortal: !!document.querySelector('nextjs-portal')
    })`,
    returnByValue: true
  });

  console.log('DOM Info:', domInfo?.result?.value);
  console.log('Console/Exception Logs:', JSON.stringify(logs, null, 2));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${artifactDir}/diagnose_home.png`, Buffer.from(shot.data, 'base64'));
  console.log('Saved diagnose_home.png');

  ws.close();
  chrome.kill();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
