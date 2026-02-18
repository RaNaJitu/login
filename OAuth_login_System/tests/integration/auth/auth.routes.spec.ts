import type { FastifyInstance } from 'fastify';
import { getTestApp, closeTestApp } from '../../helpers/app';
import { resetDatabase, prisma } from '../../helpers/test-db';
import { RoleType } from '@prisma/client';

describe('Auth & RBAC routes (integration)', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await getTestApp();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await closeTestApp();
    await prisma.$disconnect();
  });

  async function createUserWithRole(role: RoleType) {
    const dbRole = await prisma.role.findFirstOrThrow({ where: { name: role } });
    return prisma.user.create({
      data: {
        email: `${role.toLowerCase()}@example.com`,
        firstName: role.toLowerCase(),
        lastName: 'User',
        roleId: dbRole.id,
      },
    });
  }

  it('rejects unauthenticated requests with 401', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/pages',
    });

    expect(response.statusCode).toBe(401);
    const body = response.json();
    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  it('enforces RBAC for viewers vs editors/admins', async () => {
    const viewer = await createUserWithRole(RoleType.VIEWER);
    const editor = await createUserWithRole(RoleType.EDITOR);

    const viewerToken = app.jwt.sign({
      userId: viewer.id,
      email: viewer.email,
      role: RoleType.VIEWER,
    });
    const editorToken = app.jwt.sign({
      userId: editor.id,
      email: editor.email,
      role: RoleType.EDITOR,
    });

    // Viewer cannot create a page
    const viewerCreate = await app.inject({
      method: 'POST',
      url: '/pages',
      headers: { authorization: `Bearer ${viewerToken}` },
      payload: {
        title: 'Test',
        slug: 'test-page',
        content: 'content',
        published: false,
      },
    });
    expect(viewerCreate.statusCode).toBe(403);
    expect(viewerCreate.json().error.code).toBe('FORBIDDEN');

    // Editor can create a page
    const editorCreate = await app.inject({
      method: 'POST',
      url: '/pages',
      headers: { authorization: `Bearer ${editorToken}` },
      payload: {
        title: 'Test',
        slug: 'test-page',
        content: 'content',
        published: false,
      },
    });
    expect(editorCreate.statusCode).toBe(201);
    const page = editorCreate.json();
    expect(page.slug).toBe('test-page');

    // Viewer can list pages
    const viewerList = await app.inject({
      method: 'GET',
      url: '/pages',
      headers: { authorization: `Bearer ${viewerToken}` },
    });
    expect(viewerList.statusCode).toBe(200);
  });

  it('returns current user from /auth/me with valid token', async () => {
    const admin = await createUserWithRole(RoleType.ADMIN);
    const token = app.jwt.sign({
      userId: admin.id,
      email: admin.email,
      role: RoleType.ADMIN,
    });

    const response = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.email).toBe(admin.email);
    expect(body.role).toBe(RoleType.ADMIN);
  });
});

