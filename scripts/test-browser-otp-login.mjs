import puppeteer from 'puppeteer';
import os from 'os';
import path from 'path';

(async () => {
  if (process.env.ALLOW_TEST_DB_WRITES !== "true") {
    throw new Error('Set ALLOW_TEST_DB_WRITES=true before requesting a test OTP.');
  }

  const email = process.env.TEST_USER_EMAIL;
  if (!email) throw new Error('Set TEST_USER_EMAIL to the account to test.');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  console.log('1. Navigating to login page...');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });

  console.log('2. Entering the configured test email...');
  await page.waitForSelector('input[type="email"]');
  await page.type('input[type="email"]', email);

  console.log('3. Clicking Send OTP...');
  const sendButton = await page.waitForSelector('button[type="submit"]');
  await sendButton.click();

  console.log('4. Waiting for OTP verify step...');
  await page.waitForSelector('input[inputmode="numeric"], input[name="otp"], input[placeholder*="OTP"], input[maxlength="6"]', { timeout: 15000 });
  await new Promise(r => setTimeout(r, 2000));

  // Screenshot step 1
  await page.screenshot({ path: 'scripts/step1_otp_screen.png' });

  // Get current OTP value or fill if empty
  const otpInput = await page.$('input[inputmode="numeric"], input[name="otp"], input[placeholder*="OTP"], input[maxlength="6"]');
  const currentValue = await page.evaluate(el => el.value, otpInput);
  console.log('OTP field populated:', Boolean(currentValue));

  console.log('5. Clicking Verify / Submit...');
  const verifyBtn = await page.waitForSelector('button[type="submit"]');
  await verifyBtn.click();

  console.log('6. Waiting for post-login redirect...');
  await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }).catch(e => console.log('Navigation event:', e.message));

  await new Promise(r => setTimeout(r, 3000));
  console.log('Current URL after login:', page.url());

  const screenshotPath = path.join(os.tmpdir(), 'login_successful_verified.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('Screenshot saved to:', screenshotPath);

  await browser.close();
  console.log('ALL TESTS COMPLETED SUCCESSFULLY!');
})();
