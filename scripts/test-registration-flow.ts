import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const email = `registration_${Date.now()}@example.com`;

async function testRegistration() {
  if (process.env.ALLOW_TEST_DB_WRITES !== "true") {
    throw new Error("Set ALLOW_TEST_DB_WRITES=true before running the registration flow.");
  }

  console.log("--- 1. Testing /api/auth/register ---");
  const regRes = await fetch("http://localhost:3000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test User",
      email,
      role: "Customer"
    })
  });
  const regData = await regRes.json();
  console.log("Register HTTP Status:", regRes.status);
  console.log("Register succeeded:", regData.success === true);

  console.log("\n--- 2. Testing /api/auth/send-otp ---");
  const otpRes = await fetch("http://localhost:3000/api/auth/send-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email
    })
  });
  const otpData = await otpRes.json();
  console.log("Send OTP HTTP Status:", otpRes.status);
  console.log("OTP request succeeded:", otpData.success === true);

  console.log("\n--- 3. Checking Database Records ---");
  const user = await prisma.user.findUnique({
    where: { email }
  });
  console.log("User record created:", Boolean(user));

  const otpTokens = await prisma.otpToken.findMany({
    where: { userId: user ? user.id : "" },
    orderBy: { createdAt: "desc" },
    take: 3
  });
  console.log("OTP token records:", otpTokens.length);

  const emailLogs = await prisma.emailLog.findMany({
    where: { to: email },
    orderBy: { createdAt: "desc" },
    take: 3
  });
  console.log("Email log records:", emailLogs.length);

  await prisma.$disconnect();
}

testRegistration().catch(console.error);
