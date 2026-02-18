import { PrismaClient, RoleType } from '@prisma/client';

/**
 * Shared Prisma client for tests.
 * Uses DATABASE_URL, which is pointed at TEST_DATABASE_URL in global-setup.
 */
export const prisma = new PrismaClient();

/**
 * Reset database state between tests.
 * - Clears all business tables
 * - Reseeds core reference data (roles)
 */
export async function resetDatabase(): Promise<void> {
  // Order matters because of FK constraints
  await prisma.article.deleteMany({});
  await prisma.page.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.role.deleteMany({});

  await prisma.role.createMany({
    data: [
      {
        id: crypto.randomUUID(),
        name: RoleType.ADMIN,
        description: 'Administrator with full access',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: crypto.randomUUID(),
        name: RoleType.EDITOR,
        description: 'Editor with content creation and editing permissions',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: crypto.randomUUID(),
        name: RoleType.VIEWER,
        description: 'Viewer with read-only access',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
    skipDuplicates: true,
  });
}

