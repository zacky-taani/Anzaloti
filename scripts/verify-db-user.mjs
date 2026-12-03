import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();

async function main() {
  const email = process.env.TEST_USER_EMAIL;
  if (!email) throw new Error("Set TEST_USER_EMAIL to the account to inspect.");
  try {
    const user = await p.user.findUnique({
      where: { email },
      select: { id: true, role: true, isActive: true },
    });
    console.log("User:", user);
  } finally {
    await p.$disconnect();
  }
}

main().catch(console.error);
