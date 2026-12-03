import { PrismaClient } from "@prisma/client";

async function testCreate() {
  if (process.env.ALLOW_TEST_DB_WRITES !== "true") {
    throw new Error("Set ALLOW_TEST_DB_WRITES=true to create and delete a test user.");
  }

  const p = new PrismaClient({
    datasources: { db: { url: "mongodb://127.0.0.1:27017/anzaloti?directConnection=true" } }
  });
  try {
    const testEmail = "test_" + Date.now() + "@example.com";
    const user = await p.user.create({
      data: {
        email: testEmail,
        name: "Test User",
        role: "Customer",
        isActive: true
      }
    });
    console.log("SUCCESS! User created:", user.id, user.email);

    const found = await p.user.findUnique({ where: { email: testEmail } });
    if (!found) throw new Error("Created test user could not be found.");
    console.log("SUCCESS! User findUnique found:", found.id, found.email);

    await p.user.delete({ where: { id: user.id } });
    console.log("SUCCESS! Test user deleted cleanly.");
  } catch (e) {
    console.error("Operation error:", e instanceof Error ? e.message : String(e));
  } finally {
    await p.$disconnect();
  }
}
testCreate();
