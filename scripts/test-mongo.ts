import { PrismaClient } from "@prisma/client";

async function testUri(name: string, url: string): Promise<boolean> {
  console.log(`\n--- Testing ${name} ---`);
  const p = new PrismaClient({
    datasources: { db: { url } },
  });
  try {
    const res = await p.user.findFirst({ select: { id: true } });
    console.log(`[${name}] SUCCESS! User found:`, Boolean(res));
    return true;
  } catch {
    console.log(`[${name}] FAILED`);
    return false;
  } finally {
    await p.$disconnect();
  }
}

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Set MONGODB_URI to the database connection string to test.");
  await testUri("Configured MongoDB", uri);
}

run();
