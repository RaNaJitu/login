import { FastifyRequest, FastifyReply } from 'fastify';
import { PageService } from '../services/page.service';
import { AuthenticatedRequest, attachUser } from '@/modules/auth/middleware/auth.middleware';
import { ValidationError } from '@/shared/errors/app-error';

interface GetPageParams {
  id: string;
}

interface GetPageBySlugParams {
  slug: string;
}

interface GetPagesQuery {
  page?: string;
  limit?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  published?: string;
  search?: string;
}

interface CreatePageBody {
  title: string;
  slug: string;
  content: string;
  published?: boolean;
}

interface UpdatePageParams {
  id: string;
}

interface UpdatePageBody {
  title?: string;
  slug?: string;
  content?: string;
  published?: boolean;
}

interface DeletePageParams {
  id: string;
}

/**
 * Page controller
 * Follows Single Responsibility Principle - handles HTTP concerns only
 */
export class PageController {
  constructor(private readonly pageService: PageService) {}

  async getPage(request: FastifyRequest<{ Params: GetPageParams }>, reply: FastifyReply): Promise<void> {
    const { id } = request.params;
    const page = await this.pageService.findById(id);
    reply.send(page);
  }

  async getPageBySlug(request: FastifyRequest<{ Params: GetPageBySlugParams }>, reply: FastifyReply): Promise<void> {
    const { slug } = request.params;
    const page = await this.pageService.findBySlug(slug);
    reply.send(page);
  }

  async getPages(request: FastifyRequest<{ Querystring: GetPagesQuery }>, reply: FastifyReply): Promise<void> {
    const query = request.query;
    const result = await this.pageService.findAll({
      page: query.page ? parseInt(query.page, 10) : undefined,
      limit: query.limit ? parseInt(query.limit, 10) : undefined,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
      published: query.published === 'true' ? true : query.published === 'false' ? false : undefined,
      search: query.search,
    });
    reply.send(result);
  }

  async createPage(
    request: FastifyRequest<{ Body: CreatePageBody }>,
    reply: FastifyReply
  ): Promise<void> {
    const req = attachUser(request);
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    const { title, slug, content, published } = request.body;

    if (!title || !slug || !content) {
      throw new ValidationError('Title, slug, and content are required');
    }

    const page = await this.pageService.create(
      {
        title,
        slug,
        content,
        authorId: req.user.userId,
        published,
      },
      req.user.role as any
    );
    reply.status(201).send(page);
  }

  async updatePage(
    request: FastifyRequest<{ Params: UpdatePageParams; Body: UpdatePageBody }>,
    reply: FastifyReply
  ): Promise<void> {
    const req = attachUser(request);
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    const { id } = request.params;
    const page = await this.pageService.update(id, request.body, req.user.userId, req.user.role as any);
    reply.send(page);
  }

  async deletePage(
    request: FastifyRequest<{ Params: DeletePageParams }>,
    reply: FastifyReply
  ): Promise<void> {
    const req = attachUser(request);
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    const { id } = request.params;
    await this.pageService.delete(id, req.user.userId, req.user.role as any);
    reply.status(204).send();
  }
}
