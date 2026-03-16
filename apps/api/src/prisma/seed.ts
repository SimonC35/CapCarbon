/**
 * Seed script — Palier 2
 *
 * Creates a default admin user if it doesn't exist.
 * Assigns any existing Palier 1 sites (userId = null) to this user.
 *
 * Run: pnpm db:seed
 * Default credentials: demo@carbonsite.app / Demo1234!
 */

import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

const SEED_USER = {
  email: 'demo@carbonsite.app',
  password: 'Demo1234!',
  name: 'Demo User',
};

async function main(): Promise<void> {
  console.log('🌱 Starting seed...');

  // Upsert default user
  const passwordHash = await hash(SEED_USER.password, 12);
  const user = await prisma.user.upsert({
    where: { email: SEED_USER.email },
    update: {},
    create: {
      email: SEED_USER.email,
      passwordHash,
      name: SEED_USER.name,
    },
  });

  console.log(`✅ Default user: ${user.email} (id: ${user.id})`);

  // Assign legacy Palier 1 sites (no owner) to the seed user
  const updated = await prisma.site.updateMany({
    where: { userId: null },
    data: { userId: user.id },
  });

  if (updated.count > 0) {
    console.log(`✅ Assigned ${updated.count} legacy site(s) to ${user.email}`);
  }

  console.log('');
  console.log('─────────────────────────────────────────');
  console.log('  Login credentials for demo:');
  console.log(`  Email:    ${SEED_USER.email}`);
  console.log(`  Password: ${SEED_USER.password}`);
  console.log('─────────────────────────────────────────');
}

main()
  .catch((err: unknown) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
