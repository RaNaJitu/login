import { FastifyRequest, FastifyReply } from 'fastify';
import { UnauthorizedError } from '@/shared/errors/app-error';

export interface AuthenticatedRequest extends Omit<FastifyRequest, 'user'> {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}

/**
 * JWT authentication middleware
 * Extracts and validates JWT token from request
 */
export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    await request.jwtVerify();
    // User info is now available in request.user (from @fastify/jwt)
  } catch (error) {
    throw new UnauthorizedError('Invalid or expired token');
  }
}

/**
 * Decorator to add user info to request
 */
export function attachUser(request: FastifyRequest): AuthenticatedRequest {
  const req = request as AuthenticatedRequest;
  if (request.user) {
    req.user = {
      userId: (request.user as any).userId,
      email: (request.user as any).email,
      role: (request.user as any).role,
    };
  }
  return req;
}
