import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "mongodb://127.0.0.1:27018/admin?directConnection=true",
    },
  },
});

async function main() {
  try {
    const status = await prisma.$runCommandRaw({ replSetGetStatus: {} });
    console.log('Replica Set Status:', JSON.stringify(status, null, 2));
  } catch (e) {
    console.error('Error getting rs status:', e instanceof Error ? e.message : String(e));
  } finally {
    await prisma.$disconnect();
  }
}

main();

