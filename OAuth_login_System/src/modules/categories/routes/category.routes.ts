import { FastifyInstance } from 'fastify';
import { CategoryController } from '../controllers/category.controller';
import { CategoryService } from '../services/category.service';
import { CategoryRepository } from '../repositories/category.repository';
import { authenticate } from '@/modules/auth/middleware/auth.middleware';
import { requireViewer, requireEditor, requireAdmin } from '@/modules/auth/middleware/rbac.middleware';

/**
 * Category routes
 */
export async function categoryRoutes(fastify: FastifyInstance): Promise<void> {
  const categoryRepository = new CategoryRepository();
  const categoryService = new CategoryService(categoryRepository);
  const categoryController = new CategoryController(categoryService);

  fastify.get('/categories', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await categoryController.getCategories(request, reply);
  });

  fastify.get('/categories/:id', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await categoryController.getCategory(request, reply);
  });

  fastify.get('/categories/slug/:slug', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await categoryController.getCategoryBySlug(request, reply);
  });

  fastify.post('/categories', {
    preHandler: [authenticate, requireEditor],
  }, async (request: any, reply) => {
    await categoryController.createCategory(request, reply);
  });

  fastify.put('/categories/:id', {
    preHandler: [authenticate, requireEditor],
  }, async (request: any, reply) => {
    await categoryController.updateCategory(request, reply);
  });

  fastify.delete('/categories/:id', {
    preHandler: [authenticate, requireAdmin],
  }, async (request: any, reply) => {
    await categoryController.deleteCategory(request, reply);
  });
}
