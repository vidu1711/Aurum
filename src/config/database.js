const { PrismaClient } = require('@prisma/client');
const { NODE_ENV } = require('./env');

// Singleton Prisma client — reuse across the app
const prisma = new PrismaClient({
  log: NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
});

// Graceful shutdown — close DB connection when the process exits
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

module.exports = prisma;
