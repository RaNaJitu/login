import { FastifyInstance } from 'fastify';
import { ArticleController } from '../controllers/article.controller';
import { ArticleService } from '../services/article.service';
import { ArticleRepository } from '../repositories/article.repository';
import { authenticate } from '@/modules/auth/middleware/auth.middleware';
import { requireViewer, requireEditor } from '@/modules/auth/middleware/rbac.middleware';

/**
 * Article routes
 */
export async function articleRoutes(fastify: FastifyInstance): Promise<void> {
  const articleRepository = new ArticleRepository();
  const articleService = new ArticleService(articleRepository);
  const articleController = new ArticleController(articleService);

  fastify.get('/articles', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await articleController.getArticles(request, reply);
  });

  fastify.get('/articles/:id', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await articleController.getArticle(request, reply);
  });

  fastify.get('/articles/slug/:slug', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await articleController.getArticleBySlug(request, reply);
  });

  fastify.post('/articles', {
    preHandler: [authenticate, requireEditor],
  }, async (request: any, reply) => {
    await articleController.createArticle(request, reply);
  });

  fastify.put('/articles/:id', {
    preHandler: [authenticate, requireEditor],
  }, async (request: any, reply) => {
    await articleController.updateArticle(request, reply);
  });

  fastify.delete('/articles/:id', {
    preHandler: [authenticate, requireEditor],
  }, async (request: any, reply) => {
    await articleController.deleteArticle(request, reply);
  });
}
