const app = require('./src/app');
const { PORT } = require('./src/config/env');
const prisma = require('./src/config/database');

const start = async () => {
  try {
    // Verify the DB connection before accepting traffic
    await prisma.$connect();
    console.log('✓ Database connected.');

    app.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ Swagger docs at http://localhost:${PORT}/api-docs`);
    });
  } catch (err) {
    console.error('✗ Failed to start server:', err.message);
    process.exit(1);
  }
};

start();
