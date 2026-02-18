import { FastifyRequest, FastifyReply } from 'fastify';
import { CategoryService } from '../services/category.service';
import { AuthenticatedRequest, attachUser } from '@/modules/auth/middleware/auth.middleware';
import { ValidationError } from '@/shared/errors/app-error';

interface GetCategoryParams {
  id: string;
}

interface GetCategoryBySlugParams {
  slug: string;
}

interface GetCategoriesQuery {
  page?: string;
  limit?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

interface CreateCategoryBody {
  name: string;
  slug: string;
  description?: string;
}

interface UpdateCategoryParams {
  id: string;
}

interface UpdateCategoryBody {
  name?: string;
  slug?: string;
  description?: string;
}

interface DeleteCategoryParams {
  id: string;
}

/**
 * Category controller
 * Follows Single Responsibility Principle - handles HTTP concerns only
 */
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  async getCategory(request: FastifyRequest<{ Params: GetCategoryParams }>, reply: FastifyReply): Promise<void> {
    const { id } = request.params;
    const category = await this.categoryService.findById(id);
    reply.send(category);
  }

  async getCategoryBySlug(
    request: FastifyRequest<{ Params: GetCategoryBySlugParams }>,
    reply: FastifyReply
  ): Promise<void> {
    const { slug } = request.params;
    const category = await this.categoryService.findBySlug(slug);
    reply.send(category);
  }

  async getCategories(
    request: FastifyRequest<{ Querystring: GetCategoriesQuery }>,
    reply: FastifyReply
  ): Promise<void> {
    const query = request.query;
    const result = await this.categoryService.findAll({
      page: query.page ? parseInt(query.page, 10) : undefined,
      limit: query.limit ? parseInt(query.limit, 10) : undefined,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
      search: query.search,
    });
    reply.send(result);
  }

  async createCategory(
    request: FastifyRequest<{ Body: CreateCategoryBody }>,
    reply: FastifyReply
  ): Promise<void> {
    const req = attachUser(request);
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    const { name, slug, description } = request.body;

    if (!name || !slug) {
      throw new ValidationError('Name and slug are required');
    }

    const category = await this.categoryService.create(
      {
        name,
        slug,
        description,
      },
      req.user.role as any
    );
    reply.status(201).send(category);
  }

  async updateCategory(
    request: FastifyRequest<{ Params: UpdateCategoryParams; Body: UpdateCategoryBody }>,
    reply: FastifyReply
  ): Promise<void> {
    const req = attachUser(request);
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    const { id } = request.params;
    const category = await this.categoryService.update(id, request.body, req.user.role as any);
    reply.send(category);
  }

  async deleteCategory(
    request: FastifyRequest<{ Params: DeleteCategoryParams }>,
    reply: FastifyReply
  ): Promise<void> {
    const req = attachUser(request);
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    const { id } = request.params;
    await this.categoryService.delete(id, req.user.role as any);
    reply.status(204).send();
  }
}
