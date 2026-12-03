import { PrismaClient } from "@prisma/client";

async function main() {
  if (process.env.ALLOW_TEST_DB_WRITES !== "true") {
    throw new Error("Set ALLOW_TEST_DB_WRITES=true to create and delete a test user.");
  }

  const p = new PrismaClient();
  try {
    const testEmail = "test_nophone_" + Date.now() + "@example.com";
    const user = await p.user.create({
      data: {
        email: testEmail,
        name: "Test User No Phone",
        role: "Customer",
        isActive: true
      }
    });
    console.log("SUCCESS! Created user without phone:", user.id, user.email, user.phone);

    const found = await p.user.findUnique({ where: { email: testEmail } });
    if (!found) throw new Error("Created test user could not be found.");
    console.log("SUCCESS! Found user:", found.id, found.email);

    await p.user.delete({ where: { id: user.id } });
    console.log("SUCCESS! Cleaned up.");
  } catch (e) {
    console.error("Error:", e instanceof Error ? e.message : String(e));
  } finally {
    await p.$disconnect();
  }
}

main();
