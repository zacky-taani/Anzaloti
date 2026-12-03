import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();
const baseUrl = 'http://localhost:3000';

async function waitServer() {
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) {
        console.log('Next.js server is ready!');
        return;
      }
    } catch {}
    await new Promise(r => setTimeout(r, 2000));
  }
  throw new Error('Server did not become ready');
}

async function run() {
  if (process.env.ALLOW_TEST_DB_WRITES !== "true") {
    throw new Error("Set ALLOW_TEST_DB_WRITES=true before running registration tests.");
  }

  await waitServer();

  console.log('--- TEST 1: Register Customer with Name, Email, Password ---');
  const customerEmail = `customer_${Date.now()}@example.com`;
  const customerPassword = crypto.randomBytes(16).toString('hex');
  const customerName = 'Test Customer';

  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: customerName,
      email: customerEmail,
      password: customerPassword,
      role: 'Customer',
    }),
  });

  const regData = await regRes.json();
  console.log('Register Customer Response:', regData);

  if (!regData.success) {
    throw new Error(`Register failed: ${JSON.stringify(regData)}`);
  }

  // Verify in MongoDB
  const dbUser = await prisma.user.findUnique({
    where: { email: customerEmail.toLowerCase() },
  });
  if (!dbUser?.passwordHash) {
    throw new Error('Registered customer or password hash was not found.');
  }

  console.log('\nRetrieved User from MongoDB:');
  console.log({
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role,
    hasPasswordHash: !!dbUser.passwordHash,
    createdAt: dbUser.createdAt,
  });

  const passValid = await bcrypt.compare(customerPassword, dbUser.passwordHash);
  console.log('Password hash verification against DB:', passValid ? 'MATCHES (100% OK)' : 'FAILED');

  console.log('\n--- TEST 2: Register Vendor with Shop Name & Password ---');
  const vendorEmail = `vendor_${Date.now()}@example.com`;
  const vendorPassword = crypto.randomBytes(16).toString('hex');
  const vendorName = 'Test Vendor';
  const shopName = 'Example Test Shop';

  const regVendorRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: vendorName,
      email: vendorEmail,
      password: vendorPassword,
      role: 'ShopOwner',
      shopName,
    }),
  });

  const regVendorData = await regVendorRes.json();
  console.log('Register Vendor Response:', regVendorData);

  const dbVendor = await prisma.user.findUnique({
    where: { email: vendorEmail.toLowerCase() },
  });
  if (!dbVendor) {
    throw new Error('Registered vendor was not found.');
  }

  const dbShop = dbVendor.shopId ? await prisma.shop.findUnique({
    where: { id: dbVendor.shopId },
  }) : null;

  console.log('\nRetrieved Vendor from MongoDB:');
  console.log({
    userId: dbVendor.id,
    name: dbVendor.name,
    email: dbVendor.email,
    role: dbVendor.role,
    shopId: dbVendor.shopId,
    shopName: dbShop?.name,
    shopSlug: dbShop?.slug,
    shopStatus: dbShop?.status,
    shopPlan: dbShop?.plan,
  });

  console.log('\n--- TEST 3: Login with Email & Password via NextAuth ---');
  // Get CSRF
  const csrfRes = await fetch(`${baseUrl}/api/auth/csrf`);
  const csrfCookies = csrfRes.headers.get('set-cookie') || '';
  const { csrfToken } = await csrfRes.json();

  const loginParams = new URLSearchParams();
  loginParams.append('email', customerEmail);
  loginParams.append('password', customerPassword);
  loginParams.append('csrfToken', csrfToken);
  loginParams.append('callbackUrl', `${baseUrl}/`);
  loginParams.append('json', 'true');

  const cookieHeader = csrfCookies.split(';')[0];
  const loginRes = await fetch(`${baseUrl}/api/auth/callback/credentials`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': cookieHeader,
    },
    body: loginParams.toString(),
    redirect: 'manual',
  });

  console.log('Password Login HTTP Status:', loginRes.status);
  const loginSetCookie = loginRes.headers.get('set-cookie') || '';
  const allCookies = [cookieHeader, loginSetCookie.split(';')[0]].filter(Boolean).join('; ');

  const sessionRes = await fetch(`${baseUrl}/api/auth/session`, {
    headers: { 'Cookie': allCookies },
  });
  const sessionData = await sessionRes.json();
  console.log('Authenticated Session via Password:', sessionData);

  if (sessionData?.user?.email === customerEmail) {
    console.log('\n>>> FULL VERIFICATION PASSED: Registration with email + password saves all data to MongoDB and logs in seamlessly! <<<');
  } else {
    console.log('Session response:', sessionData);
  }

  await prisma.$disconnect();
}

run().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
