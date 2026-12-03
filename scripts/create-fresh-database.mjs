import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const newDbUrl = process.env.MONGODB_URL || 'mongodb://127.0.0.1:27018/anzaloti_clean?replicaSet=rs0&directConnection=true';

const prisma = new PrismaClient({
  datasources: {
    db: { url: newDbUrl }
  }
});

async function createFreshDb() {
  if (process.env.CONFIRM_FRESH_DB_SEED !== 'yes') {
    throw new Error('Set CONFIRM_FRESH_DB_SEED=yes to seed the configured fresh database.');
  }

  console.log('🚀 Creating brand new MongoDB database: anzaloti_clean...');

  // 1. Create Default Admin with Password
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!adminPassword) throw new Error('Set ADMIN_SEED_PASSWORD before creating the seed admin.');
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.create({
    data: {
      email: adminEmail,
      name: 'System Admin',
      ...(process.env.ADMIN_PHONE ? { phone: process.env.ADMIN_PHONE } : {}),
      role: 'SystemAdmin',
      passwordHash: adminPasswordHash,
      isActive: true,
    }
  });
  console.log('✓ Created Admin user:', admin.email);

  // 2. Fix sparse unique index on phone
  try {
    await prisma.$runCommandRaw({
      dropIndexes: "User",
      index: "User_phone_key"
    });
  } catch (e) {
    // Index might not exist yet
  }
  await prisma.$runCommandRaw({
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
  console.log('✓ Sparse index on phone configured successfully');

  // 3. Create Sample Verified Somali Shops
  const bakaaraShop = await prisma.shop.create({
    data: {
      name: 'Bakaara Fresh Supermarket',
      slug: 'bakaara-fresh-supermarket',
      description: 'Official Somali supermarket in Bakaara Market Mogadishu',
      ownerId: admin.id,
      phone: '+10000000000',
      email: 'shop@example.com',
      status: 'Approved',
      plan: 'Premium',
    }
  });
  console.log('✓ Created Shop:', bakaaraShop.name);

  const countUsers = await prisma.user.count();
  const countShops = await prisma.shop.count();
  console.log(`\n🎉 New Database 'anzaloti_clean' successfully created and seeded!`);
  console.log(`- Users: ${countUsers}`);
  console.log(`- Shops: ${countShops}`);

  await prisma.$disconnect();
}

createFreshDb().catch(err => {
  console.error('Error creating fresh database:', err);
  process.exit(1);
});
