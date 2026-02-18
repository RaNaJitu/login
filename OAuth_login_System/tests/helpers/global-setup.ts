import { PrismaClient } from '@prisma/client';

/**
 * Jest global setup.
 * - Ensures NODE_ENV is 'test'
 * - Points Prisma at TEST_DATABASE_URL when provided
 * - Verifies DB connectivity before tests run
 */
async function globalSetup(): Promise<void> {
  process.env.NODE_ENV = 'test';

  // Use TEST_DATABASE_URL if provided, otherwise use DATABASE_URL, or provide a default
  if (process.env.TEST_DATABASE_URL) {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  } else if (!process.env.DATABASE_URL) {
    // Default to a test database URL (user should set TEST_DATABASE_URL or DATABASE_URL)
    console.warn('WARNING: DATABASE_URL not set. Tests require a database connection.');
    console.warn('Please set TEST_DATABASE_URL or DATABASE_URL environment variable.');
    console.warn('Example: TEST_DATABASE_URL="postgresql://user:password@localhost:5432/cms_test"');
    // Don't fail here - let Prisma fail with a clearer error
  }

  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
    console.log('✓ Database connection successful');
  } catch (error) {
    console.error('✗ Database connection failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

export default globalSetup;

