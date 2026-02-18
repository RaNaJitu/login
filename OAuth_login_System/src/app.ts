import Fastify, { FastifyInstance } from 'fastify';
import { errorHandler } from './shared/errors/error-handler';
import jwtPlugin from './shared/security/jwt';
import corsPlugin from './plugins/cors';
import helmetPlugin from './plugins/helmet';
import rateLimitPlugin from './plugins/rate-limit';
import { authRoutes } from './modules/auth/routes/auth.routes';
import { userRoutes } from './modules/users/routes/user.routes';
import { pageRoutes } from './modules/pages/routes/page.routes';
import { articleRoutes } from './modules/articles/routes/article.routes';
import { categoryRoutes } from './modules/categories/routes/category.routes';

/**
 * Application factory
 * Follows Dependency Injection and Separation of Concerns
 */
export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
    },
  });

  // Register plugins
  await app.register(corsPlugin);
  await app.register(helmetPlugin);
  await app.register(rateLimitPlugin);
  await app.register(jwtPlugin);

  // Register routes
  await app.register(authRoutes);
  await app.register(userRoutes);
  await app.register(pageRoutes);
  await app.register(articleRoutes);
  await app.register(categoryRoutes);

  // Health check endpoint
  app.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Set error handler
  app.setErrorHandler(errorHandler);

  return app;
}
