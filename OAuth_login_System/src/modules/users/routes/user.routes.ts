import { FastifyInstance } from 'fastify';
import { UserController } from '../controllers/user.controller';
import { UserService } from '../services/user.service';
import { UserRepository } from '../repositories/user.repository';
import { authenticate, attachUser } from '@/modules/auth/middleware/auth.middleware';
import { requireViewer } from '@/modules/auth/middleware/rbac.middleware';

/**
 * User routes (read-only)
 */
export async function userRoutes(fastify: FastifyInstance): Promise<void> {
  const userRepository = new UserRepository();
  const userService = new UserService(userRepository);
  const userController = new UserController(userService);

  fastify.get('/users', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await userController.getUsers(request, reply);
  });

  fastify.get('/users/:id', {
    preHandler: [authenticate, requireViewer],
  }, async (request: any, reply) => {
    await userController.getUser(request, reply);
  });
}
