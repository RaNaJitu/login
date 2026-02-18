import { FastifyRequest, FastifyReply } from 'fastify';
import { ArticleService } from '../services/article.service';
import { AuthenticatedRequest, attachUser } from '@/modules/auth/middleware/auth.middleware';
import { ValidationError } from '@/shared/errors/app-error';

interface GetArticleParams {
  id: string;
}

interface GetArticleBySlugParams {
  slug: string;
}

interface GetArticlesQuery {
  page?: string;
  limit?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  published?: string;
  categoryId?: string;
  authorId?: string;
  search?: string;
}

interface CreateArticleBody {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  categoryId?: string;
  published?: boolean;
}

interface UpdateArticleParams {
  id: string;
}

interface UpdateArticleBody {
  title?: string;
  slug?: string;
  content?: string;
  excerpt?: string;
  categoryId?: string;
  published?: boolean;
}

interface DeleteArticleParams {
  id: string;
}

/**
 * Article controller
 * Follows Single Responsibility Principle - handles HTTP concerns only
 */
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  async getArticle(request: FastifyRequest<{ Params: GetArticleParams }>, reply: FastifyReply): Promise<void> {
    const { id } = request.params;
    const article = await this.articleService.findById(id);
    reply.send(article);
  }

  async getArticleBySlug(
    request: FastifyRequest<{ Params: GetArticleBySlugParams }>,
    reply: FastifyReply
  ): Promise<void> {
    const { slug } = request.params;
    const article = await this.articleService.findBySlug(slug);
    reply.send(article);
  }

  async getArticles(request: FastifyRequest<{ Querystring: GetArticlesQuery }>, reply: FastifyReply): Promise<void> {
    const query = request.query;
    const result = await this.articleService.findAll({
      page: query.page ? parseInt(query.page, 10) : undefined,
      limit: query.limit ? parseInt(query.limit, 10) : undefined,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
      published: query.published === 'true' ? true : query.published === 'false' ? false : undefined,
      categoryId: query.categoryId,
      authorId: query.authorId,
      search: query.search,
    });
    reply.send(result);
  }

  async createArticle(
    request: FastifyRequest<{ Body: CreateArticleBody }>,
    reply: FastifyReply
  ): Promise<void> {
    const req = attachUser(request);
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    const { title, slug, content, excerpt, categoryId, published } = request.body;

    if (!title || !slug || !content) {
      throw new ValidationError('Title, slug, and content are required');
    }

    const article = await this.articleService.create(
      {
        title,
        slug,
        content,
        excerpt,
        authorId: req.user.userId,
        categoryId,
        published,
      },
      req.user.role as any
    );
    reply.status(201).send(article);
  }

  async updateArticle(
    request: FastifyRequest<{ Params: UpdateArticleParams; Body: UpdateArticleBody }>,
    reply: FastifyReply
  ): Promise<void> {
    const req = attachUser(request);
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    const { id } = request.params;
    const article = await this.articleService.update(id, request.body, req.user.userId, req.user.role as any);
    reply.send(article);
  }

  async deleteArticle(
    request: FastifyRequest<{ Params: DeleteArticleParams }>,
    reply: FastifyReply
  ): Promise<void> {
    const req = attachUser(request);
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    const { id } = request.params;
    await this.articleService.delete(id, req.user.userId, req.user.role as any);
    reply.status(204).send();
  }
}
