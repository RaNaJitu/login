import { ArticleRepository } from '../repositories/article.repository';
import { NotFoundError, ConflictError, ForbiddenError } from '@/shared/errors/app-error';
import { PaginationParams } from '@/shared/utils/pagination';
import { RoleType } from '@prisma/client';

/**
 * Article service
 * Follows Single Responsibility Principle - handles article business logic
 */
export class ArticleService {
  constructor(private readonly articleRepository: ArticleRepository) {}

  async findById(id: string) {
    const article = await this.articleRepository.findById(id);
    if (!article) {
      throw new NotFoundError(`Article with id ${id} not found`);
    }
    return article;
  }

  async findBySlug(slug: string) {
    const article = await this.articleRepository.findBySlug(slug);
    if (!article) {
      throw new NotFoundError(`Article with slug ${slug} not found`);
    }
    return article;
  }

  async findAll(params: PaginationParams & { 
    published?: boolean; 
    categoryId?: string;
    authorId?: string;
    search?: string;
  }) {
    return this.articleRepository.findAll(params);
  }

  async create(data: {
    title: string;
    slug: string;
    content: string;
    excerpt?: string;
    authorId: string;
    categoryId?: string;
    published?: boolean;
  }, userRole: RoleType) {
    // Only editors and admins can create articles
    if (userRole !== RoleType.ADMIN && userRole !== RoleType.EDITOR) {
      throw new ForbiddenError('Only editors and admins can create articles');
    }

    // Check if slug already exists
    const existing = await this.articleRepository.findBySlug(data.slug);
    if (existing) {
      throw new ConflictError(`Article with slug ${data.slug} already exists`);
    }

    return this.articleRepository.create(data);
  }

  async update(
    id: string,
    data: {
      title?: string;
      slug?: string;
      content?: string;
      excerpt?: string;
      categoryId?: string;
      published?: boolean;
    },
    userId: string,
    userRole: RoleType
  ) {
    const article = await this.findById(id);

    // Only admins or the author can update
    if (userRole !== RoleType.ADMIN && article.authorId !== userId) {
      throw new ForbiddenError('You can only update your own articles');
    }

    // Check slug uniqueness if changing slug
    if (data.slug && data.slug !== article.slug) {
      const existing = await this.articleRepository.findBySlug(data.slug);
      if (existing) {
        throw new ConflictError(`Article with slug ${data.slug} already exists`);
      }
    }

    return this.articleRepository.update(id, data);
  }

  async delete(id: string, userId: string, userRole: RoleType) {
    const article = await this.findById(id);

    // Only admins or the author can delete
    if (userRole !== RoleType.ADMIN && article.authorId !== userId) {
      throw new ForbiddenError('You can only delete your own articles');
    }

    await this.articleRepository.softDelete(id);
  }
}
