import { PageService } from '@/modules/pages/services/page.service';
import { PageRepository } from '@/modules/pages/repositories/page.repository';
import { ConflictError, ForbiddenError, NotFoundError } from '@/shared/errors/app-error';
import { RoleType } from '@prisma/client';

describe('PageService (unit)', () => {
  function createRepositoryMock() {
    return {
      findById: jest.fn(),
      findBySlug: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
    } as unknown as jest.Mocked<PageRepository>;
  }

  it('allows ADMIN / EDITOR to create pages and enforces unique slugs', async () => {
    const repo = createRepositoryMock();
    repo.findBySlug.mockResolvedValueOnce(null);
    repo.create.mockResolvedValueOnce({ id: 'page-id', slug: 'unique-slug' } as any);

    const service = new PageService(repo);

    const result = await service.create(
      {
        title: 'Test',
        slug: 'unique-slug',
        content: 'content',
        authorId: 'author-id',
        published: true,
      },
      RoleType.EDITOR,
    );

    expect(repo.findBySlug).toHaveBeenCalledWith('unique-slug');
    expect(repo.create).toHaveBeenCalled();
    expect(result).toEqual(expect.objectContaining({ id: 'page-id' }));

    // slug conflict
    repo.findBySlug.mockResolvedValueOnce({ id: 'existing-id', slug: 'unique-slug' } as any);
    await expect(
      service.create(
        { title: 'Other', slug: 'unique-slug', content: 'c', authorId: 'a' },
        RoleType.ADMIN,
      ),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it('blocks VIEWER from creating pages', async () => {
    const repo = createRepositoryMock();
    const service = new PageService(repo);

    await expect(
      service.create(
        { title: 'Test', slug: 'slug', content: 'c', authorId: 'a' },
        RoleType.VIEWER,
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('enforces ownership rules on update and delete', async () => {
    const repo = createRepositoryMock();
    const service = new PageService(repo);

    repo.findById.mockResolvedValue({
      id: 'page-id',
      slug: 'slug',
      authorId: 'author-id',
    } as any);

    // Non-admin, non-owner cannot update
    await expect(
      service.update('page-id', { title: 'x' }, 'other-user', RoleType.EDITOR),
    ).rejects.toBeInstanceOf(ForbiddenError);

    // Owner can update
    repo.update.mockResolvedValueOnce({ id: 'page-id', title: 'x' } as any);
    const updated = await service.update('page-id', { title: 'x' }, 'author-id', RoleType.EDITOR);
    expect(updated).toEqual(expect.objectContaining({ id: 'page-id' }));

    // Admin can delete any page
    await service.delete('page-id', 'admin-id', RoleType.ADMIN);
    expect(repo.softDelete).toHaveBeenCalledWith('page-id');

    // Not found case
    repo.findById.mockResolvedValueOnce(null);
    await expect(service.findById('missing')).rejects.toBeInstanceOf(NotFoundError);
  });
});

