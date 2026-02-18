import { FastifyInstance } from 'fastify';
import { PageController } from '../controllers/page.controller';
import { PageService } from '../services/page.service';
import { PageRepository } from '../repositories/page.repository';
import { authenticate } from '@/modules/auth/middleware/auth.middleware';
import { requireViewer, requireEditor } from '@/modules/auth/middleware/rbac.middleware';

/**
 * Page routes
 */
export async function pageRoutes(fastify: FastifyInstance): Promise<void> {
  const pageRepository = new PageRepository();
  const pageService = new PageService(pageRepository);
  const pageController = new PageController(pageService);

  fastify.get('/pages', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await pageController.getPages(request, reply);
  });

  fastify.get('/pages/:id', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await pageController.getPage(request, reply);
  });

  fastify.get('/pages/slug/:slug', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await pageController.getPageBySlug(request, reply);
  });

  fastify.post('/pages', {
    preHandler: [authenticate, requireEditor],
  }, async (request: any, reply) => {
    await pageController.createPage(request, reply);
  });

  fastify.put('/pages/:id', {
    preHandler: [authenticate, requireEditor],
  }, async (request: any, reply) => {
    await pageController.updatePage(request, reply);
  });

  fastify.delete('/pages/:id', {
    preHandler: [authenticate, requireEditor],
  }, async (request: any, reply) => {
    await pageController.deletePage(request, reply);
  });
}
