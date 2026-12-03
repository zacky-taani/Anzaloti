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
    const config = {
      _id: "rs0",
      members: [{ _id: 0, host: "127.0.0.1:27018" }],
    };
    const res = await prisma.$runCommandRaw({ replSetInitiate: config });
    console.log("Replica set initiated successfully:", res);
  } catch (err) {
    console.error("Init error:", err instanceof Error ? err.message : String(err));
  } finally {
    await prisma.$disconnect();
  }
}

main();
