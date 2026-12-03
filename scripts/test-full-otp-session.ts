// Test full OTP login and session creation
async function testFullAuth() {
  if (process.env.ALLOW_TEST_DB_WRITES !== "true") {
    throw new Error("Set ALLOW_TEST_DB_WRITES=true before requesting a test OTP.");
  }

  const baseUrl = 'http://localhost:3000';
  const email = process.env.TEST_USER_EMAIL;
  if (!email) throw new Error('Set TEST_USER_EMAIL to the account to test.');

  console.log('1. Requesting OTP for the configured test account...');
  const otpRes = await fetch(`${baseUrl}/api/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const otpData = await otpRes.json();
  const otpCode = otpData.devOtp;
  if (!otpCode) {
    throw new Error('No devOtp received');
  }

  console.log('\n2. Fetching CSRF Token...');
  const csrfRes = await fetch(`${baseUrl}/api/auth/csrf`);
  const csrfCookies = csrfRes.headers.get('set-cookie') || '';
  const csrfData = await csrfRes.json();
  console.log('\n3. Logging in with NextAuth email-otp provider...');
  const params = new URLSearchParams();
  params.append('email', email);
  params.append('otp', otpCode);
  params.append('csrfToken', csrfData.csrfToken);
  params.append('callbackUrl', `${baseUrl}/`);
  params.append('json', 'true');

  // Extract csrf cookie
  const cookieHeader = csrfCookies.split(';')[0];

  const signInRes = await fetch(`${baseUrl}/api/auth/callback/email-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': cookieHeader
    },
    body: params.toString(),
    redirect: 'manual'
  });

  const signInCookies = signInRes.headers.get('set-cookie') || '';
  console.log('SignIn Response Status:', signInRes.status);
  console.log('\n4. Verifying Session with Session Cookie...');
  // Combine cookies
  const allCookies = [cookieHeader, signInCookies.split(';')[0]].filter(Boolean).join('; ');
  const sessionRes = await fetch(`${baseUrl}/api/auth/session`, {
    headers: {
      'Cookie': allCookies
    }
  });
  const sessionData = await sessionRes.json();
  if (sessionData?.user?.email === email) {
    console.log('\nSUCCESS! User is officially authenticated and session is active!');
  } else {
    console.log('\nSession verification failed.');
  }
}

testFullAuth().catch(err => {
  console.error('Error during test:', err);
  process.exit(1);
});
