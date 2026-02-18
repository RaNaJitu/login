import type { FastifyInstance } from 'fastify';
import { getTestApp, closeTestApp } from '../../helpers/app';
import { resetDatabase, prisma } from '../../helpers/test-db';
import { RoleType } from '@prisma/client';

describe('Page routes (integration)', () => {
  let app: FastifyInstance;
  let editorToken: string;

  beforeAll(async () => {
    app = await getTestApp();
  });

  beforeEach(async () => {
    await resetDatabase();
    const role = await prisma.role.findFirstOrThrow({ where: { name: RoleType.EDITOR } });
    const user = await prisma.user.create({
      data: {
        email: 'editor@example.com',
        firstName: 'Editor',
        lastName: 'User',
        roleId: role.id,
      },
    });
    editorToken = app.jwt.sign({
      userId: user.id,
      email: user.email,
      role: RoleType.EDITOR,
    });
  });

  afterAll(async () => {
    await closeTestApp();
    await prisma.$disconnect();
  });

  it('supports full CRUD with soft delete, pagination and filtering', async () => {
    // Create page
    const createRes = await app.inject({
      method: 'POST',
      url: '/pages',
      headers: { authorization: `Bearer ${editorToken}` },
      payload: {
        title: 'Page 1',
        slug: 'page-1',
        content: 'Content 1',
        published: true,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = createRes.json();

    // Read single
    const getRes = await app.inject({
      method: 'GET',
      url: `/pages/${created.id}`,
      headers: { authorization: `Bearer ${editorToken}` },
    });
    expect(getRes.statusCode).toBe(200);
    expect(getRes.json().id).toBe(created.id);

    // List with pagination & filtering
    const listRes = await app.inject({
      method: 'GET',
      url: '/pages?page=1&limit=10&published=true&search=Page',
      headers: { authorization: `Bearer ${editorToken}` },
    });
    expect(listRes.statusCode).toBe(200);
    const listBody = listRes.json();
    expect(listBody.data.length).toBeGreaterThanOrEqual(1);
    expect(listBody.pagination.page).toBe(1);

    // Update
    const updateRes = await app.inject({
      method: 'PUT',
      url: `/pages/${created.id}`,
      headers: { authorization: `Bearer ${editorToken}` },
      payload: { title: 'Updated Page 1' },
    });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.json().title).toBe('Updated Page 1');

    // Soft delete
    const deleteRes = await app.inject({
      method: 'DELETE',
      url: `/pages/${created.id}`,
      headers: { authorization: `Bearer ${editorToken}` },
    });
    expect(deleteRes.statusCode).toBe(204);

    // Ensure soft delete flag in DB and excluded from default queries
    const dbPage = await prisma.page.findFirst({ where: { id: created.id } });
    expect(dbPage).not.toBeNull();
    expect(dbPage?.deletedAt).not.toBeNull();

    const listAfterDelete = await app.inject({
      method: 'GET',
      url: '/pages',
      headers: { authorization: `Bearer ${editorToken}` },
    });
    expect(listAfterDelete.statusCode).toBe(200);
    const afterBody = listAfterDelete.json();
    expect(afterBody.data.find((p: any) => p.id === created.id)).toBeUndefined();
  });
});

