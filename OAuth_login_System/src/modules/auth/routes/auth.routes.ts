import { FastifyInstance } from 'fastify';
import { AuthController } from '../controllers/auth.controller';
import { AuthService } from '../services/auth.service';
import { UserRepository } from '../repositories/user.repository';
import { authenticate, attachUser } from '../middleware/auth.middleware';

/**
 * Authentication routes
 * Follows Dependency Injection pattern
 */
export async function authRoutes(fastify: FastifyInstance): Promise<void> {
  // Initialize dependencies (in production, use a DI container)
  const userRepository = new UserRepository();
  const authService = new AuthService(userRepository);
  const authController = new AuthController(authService);

  // OAuth routes
  fastify.get('/auth/oauth', async (request, reply) => {
    await authController.initiateOAuth(request, reply);
  });

  fastify.get('/auth/oauth/callback', async (request: any, reply) => {
    await authController.oauthCallback(request, reply);
  });

  // SAML routes
  fastify.get('/auth/saml', async (request, reply) => {
    await authController.initiateSAML(request, reply);
  });

  fastify.post('/auth/saml/callback', async (request: any, reply) => {
    await authController.samlCallback(request, reply);
  });

  // Get current user (protected route)
  fastify.get('/auth/me', {
    preHandler: [authenticate],
  }, async (request, reply) => {
    await authController.getCurrentUser(request, reply);
  });
}
