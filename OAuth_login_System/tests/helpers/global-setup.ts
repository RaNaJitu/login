import type { Config } from 'jest';
import { PrismaClient } from '@prisma/client';

/**
 * Jest global setup.
 * - Ensures NODE_ENV is 'test'
 * - Points Prisma at TEST_DATABASE_URL when provided
 * - Verifies DB connectivity before tests run
 */
async function globalSetup(globalConfig: Config.GlobalConfig): Promise<void> {
  process.env.NODE_ENV = 'test';

  if (process.env.TEST_DATABASE_URL) {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  }

  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
  } finally {
    await prisma.$disconnect();
  }
}

export default globalSetup;

