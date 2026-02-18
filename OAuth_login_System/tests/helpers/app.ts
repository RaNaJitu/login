import type { FastifyInstance } from 'fastify';
import { buildApp } from '@/app';

let app: FastifyInstance | null = null;

/**
 * Get (or lazily create) a Fastify instance for tests.
 * Reuses the same instance per Jest worker to avoid repeated startup cost.
 */
export async function getTestApp(): Promise<FastifyInstance> {
  if (!app) {
    app = await buildApp();
  }
  return app;
}

/**
 * Close the shared Fastify instance.
 */
export async function closeTestApp(): Promise<void> {
  if (app) {
    await app.close();
    app = null;
  }
}

