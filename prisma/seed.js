/**
 * Database seed script
 * Creates initial admin user + sample financial records
 *
 * Run: node prisma/seed.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10;

async function main() {
  console.log('🌱 Seeding database...');

  // ─── Users ────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', SALT_ROUNDS);
  const analystPassword = await bcrypt.hash('analyst123', SALT_ROUNDS);
  const viewerPassword = await bcrypt.hash('viewer123', SALT_ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@finance.com' },
    update: {},
    create: {
      name: 'System Admin',
      email: 'admin@finance.com',
      password: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const analyst = await prisma.user.upsert({
    where: { email: 'analyst@finance.com' },
    update: {},
    create: {
      name: 'Finance Analyst',
      email: 'analyst@finance.com',
      password: analystPassword,
      role: 'ANALYST',
      status: 'ACTIVE',
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@finance.com' },
    update: {},
    create: {
      name: 'Report Viewer',
      email: 'viewer@finance.com',
      password: viewerPassword,
      role: 'VIEWER',
      status: 'ACTIVE',
    },
  });

  console.log(`✓ Users created: ${admin.email}, ${analyst.email}, ${viewer.email}`);

  // ─── Financial Records ────────────────────────────────────────────────────
  const records = [
    { amount: 5000.00, type: 'INCOME',  category: 'Salary',      date: new Date('2024-01-15'), notes: 'January salary' },
    { amount: 1200.00, type: 'EXPENSE', category: 'Rent',         date: new Date('2024-01-05'), notes: 'Monthly rent' },
    { amount: 350.50,  type: 'EXPENSE', category: 'Utilities',    date: new Date('2024-01-10'), notes: 'Electricity & water' },
    { amount: 800.00,  type: 'INCOME',  category: 'Freelance',    date: new Date('2024-01-20'), notes: 'Web design project' },
    { amount: 200.00,  type: 'EXPENSE', category: 'Groceries',    date: new Date('2024-01-22'), notes: 'Weekly groceries' },
    { amount: 5000.00, type: 'INCOME',  category: 'Salary',       date: new Date('2024-02-15'), notes: 'February salary' },
    { amount: 1200.00, type: 'EXPENSE', category: 'Rent',         date: new Date('2024-02-05'), notes: 'Monthly rent' },
    { amount: 450.00,  type: 'INCOME',  category: 'Freelance',    date: new Date('2024-02-18'), notes: 'Logo design' },
    { amount: 120.00,  type: 'EXPENSE', category: 'Transport',    date: new Date('2024-02-20'), notes: 'Monthly commute' },
    { amount: 5000.00, type: 'INCOME',  category: 'Salary',       date: new Date('2024-03-15'), notes: 'March salary' },
    { amount: 1200.00, type: 'EXPENSE', category: 'Rent',         date: new Date('2024-03-05'), notes: 'Monthly rent' },
    { amount: 600.00,  type: 'EXPENSE', category: 'Healthcare',   date: new Date('2024-03-08'), notes: 'Medical checkup' },
    { amount: 1500.00, type: 'INCOME',  category: 'Investment',   date: new Date('2024-03-25'), notes: 'Dividend payout' },
    { amount: 90.00,   type: 'EXPENSE', category: 'Subscriptions',date: new Date('2024-03-12'), notes: 'Software subscriptions' },
    { amount: 5000.00, type: 'INCOME',  category: 'Salary',       date: new Date('2024-04-15'), notes: 'April salary' },
  ];

  await prisma.record.createMany({ data: records });
  console.log(`✓ ${records.length} financial records seeded.`);

  console.log('\n📋 Seed credentials:');
  console.log('  Admin:   admin@finance.com   / admin123');
  console.log('  Analyst: analyst@finance.com / analyst123');
  console.log('  Viewer:  viewer@finance.com  / viewer123');
}

main()
  .catch((err) => {
    console.error('✗ Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
