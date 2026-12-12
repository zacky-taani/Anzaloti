import prisma from "../lib/prisma";

async function checkOtpState() {
  const email = process.env.TEST_USER_EMAIL?.trim().toLowerCase();
  if (!email) throw new Error("Set TEST_USER_EMAIL to an authorized development account.");
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) throw new Error("Test account not found.");
  const active = await prisma.otpToken.count({
    where: { userId: user.id, expiresAt: { gt: new Date() }, used: false, deliveredAt: { not: null, isSet: true } },
  });
  console.log("Active delivered verification challenges:", active);
}

checkOtpState().catch(() => {
  console.error("OTP state check failed.");
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
