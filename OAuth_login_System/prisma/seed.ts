import { PrismaClient, RoleType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: RoleType.ADMIN },
    update: {},
    create: {
      name: RoleType.ADMIN,
      description: 'Administrator with full access',
    },
  });

  const editorRole = await prisma.role.upsert({
    where: { name: RoleType.EDITOR },
    update: {},
    create: {
      name: RoleType.EDITOR,
      description: 'Editor with content creation and editing permissions',
    },
  });

  const viewerRole = await prisma.role.upsert({
    where: { name: RoleType.VIEWER },
    update: {},
    create: {
      name: RoleType.VIEWER,
      description: 'Viewer with read-only access',
    },
  });

  console.log('Created roles:', { adminRole, editorRole, viewerRole });
  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
