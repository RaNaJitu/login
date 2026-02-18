import { PageRepository } from '../repositories/page.repository';
import { NotFoundError, ConflictError, ForbiddenError } from '@/shared/errors/app-error';
import { PaginationParams } from '@/shared/utils/pagination';
import { RoleType } from '@prisma/client';

/**
 * Page service
 * Follows Single Responsibility Principle - handles page business logic
 */
export class PageService {
  constructor(private readonly pageRepository: PageRepository) {}

  async findById(id: string) {
    const page = await this.pageRepository.findById(id);
    if (!page) {
      throw new NotFoundError(`Page with id ${id} not found`);
    }
    return page;
  }

  async findBySlug(slug: string) {
    const page = await this.pageRepository.findBySlug(slug);
    if (!page) {
      throw new NotFoundError(`Page with slug ${slug} not found`);
    }
    return page;
  }

  async findAll(params: PaginationParams & { published?: boolean; search?: string }) {
    return this.pageRepository.findAll(params);
  }

  async create(data: {
    title: string;
    slug: string;
    content: string;
    authorId: string;
    published?: boolean;
  }, userRole: RoleType) {
    // Only editors and admins can create pages
    if (userRole !== RoleType.ADMIN && userRole !== RoleType.EDITOR) {
      throw new ForbiddenError('Only editors and admins can create pages');
    }

    // Check if slug already exists
    const existing = await this.pageRepository.findBySlug(data.slug);
    if (existing) {
      throw new ConflictError(`Page with slug ${data.slug} already exists`);
    }

    return this.pageRepository.create({
      ...data,
      authorId: data.authorId,
    });
  }

  async update(
    id: string,
    data: {
      title?: string;
      slug?: string;
      content?: string;
      published?: boolean;
    },
    userId: string,
    userRole: RoleType
  ) {
    const page = await this.findById(id);

    // Only admins or the author can update
    if (userRole !== RoleType.ADMIN && page.authorId !== userId) {
      throw new ForbiddenError('You can only update your own pages');
    }

    // Check slug uniqueness if changing slug
    if (data.slug && data.slug !== page.slug) {
      const existing = await this.pageRepository.findBySlug(data.slug);
      if (existing) {
        throw new ConflictError(`Page with slug ${data.slug} already exists`);
      }
    }

    return this.pageRepository.update(id, data);
  }

  async delete(id: string, userId: string, userRole: RoleType) {
    const page = await this.findById(id);

    // Only admins or the author can delete
    if (userRole !== RoleType.ADMIN && page.authorId !== userId) {
      throw new ForbiddenError('You can only delete your own pages');
    }

    await this.pageRepository.softDelete(id);
  }
}
