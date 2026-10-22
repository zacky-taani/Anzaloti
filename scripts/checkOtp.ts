import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "diag@test.com".toLowerCase();
  // Clean up any existing data for repeatability
  await prisma.otpToken.deleteMany({ where: { user: { email } } }).catch(()=>{});
  await prisma.user.deleteMany({ where: { email } }).catch(()=>{});

  // Create user
  const user = await prisma.user.create({
    data: { email, name: "Diag User", role: "Customer", isActive: true },
  });

  // Generate OTP
  const otpCode = "123456"; // deterministic for test
  const tokenHash = await bcrypt.hash(otpCode, 10);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.otpToken.create({
    data: { userId: user.id, tokenHash, expiresAt, used: false },
  });

  console.log("OTP record created for user", email);

  // Simulate verification logic from API
  const otpRecord = await prisma.otpToken.findFirst({
    where: { userId: user.id, used: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });

  if (!otpRecord) {
    console.log("No OTP record found or expired");
    return;
  }
  const isValid = await bcrypt.compare(otpCode, otpRecord.tokenHash);
  console.log("Verification result:", isValid ? "valid" : "invalid");
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
