import { PrismaClient } from "@prisma/client";

async function fixIndex() {
  if (process.env.ALLOW_PHONE_INDEX_REBUILD !== "yes") {
    throw new Error("Set ALLOW_PHONE_INDEX_REBUILD=yes to confirm the User phone index rebuild.");
  }

  const p = new PrismaClient();
  try {
    const indexes = await p.$runCommandRaw({
      listIndexes: "User"
    });
    console.log("Current indexes on User:", JSON.stringify(indexes, null, 2));

    // Drop the non-sparse User_phone_key index if it exists
    try {
      const dropRes = await p.$runCommandRaw({
        dropIndexes: "User",
        index: "User_phone_key"
      });
      console.log("Dropped User_phone_key index:", dropRes);
    } catch (e) {
      console.log("Drop index error:", e instanceof Error ? e.message : String(e));
    }

    // Create a sparse unique index on phone
    const createRes = await p.$runCommandRaw({
      createIndexes: "User",
      indexes: [
        {
          key: { phone: 1 },
          name: "User_phone_key",
          unique: true,
          sparse: true
        }
      ]
    });
    console.log("Created sparse User_phone_key index:", createRes);

  } catch (e) {
    console.error("Error:", e instanceof Error ? e.message : String(e));
  } finally {
    await p.$disconnect();
  }
}

fixIndex();
