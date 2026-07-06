const { PrismaClient } = require('@prisma/client');

/**
 * Prisma Client instance with connection pooling and lifecycle management
 * 
 * Connection pooling settings:
 * - DB_POOL_MIN: Minimum connections to maintain (default: 2)
 * - DB_POOL_MAX: Maximum connections allowed (default: 10)
 * - DB_POOL_ACQUIRE_TIMEOUT_MS: Time to wait for available connection (default: 30s)
 * - DB_POOL_IDLE_TIMEOUT_MS: Close idle connections after this time (default: 30s)
 * - DB_POOL_REAP_INTERVAL_MS: Check for idle connections interval (default: 1s)
 */

const prisma = new PrismaClient({
  // Log query execution in development
  log:
    process.env.NODE_ENV === 'development'
      ? ['error', 'warn', 'info']
      : ['error', 'warn'],
});

/**
 * Handle Prisma connection lifecycle
 */

// Prisma 5: 'beforeExit' hook tidak berlaku untuk library engine.
// Gunakan shutdown via process events saja.


// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', async (error) => {
  console.error('Uncaught exception:', error);
  await prisma.$disconnect();
  process.exit(1);
});

module.exports = prisma;
