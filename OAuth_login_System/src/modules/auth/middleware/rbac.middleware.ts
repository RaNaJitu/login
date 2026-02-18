import { FastifyRequest, FastifyReply } from 'fastify';
import { ForbiddenError } from '@/shared/errors/app-error';
import { RoleType } from '@prisma/client';

export interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}

/**
 * Role-based access control middleware
 * Follows Open/Closed Principle - can be extended with new roles
 */
export function requireRole(...allowedRoles: RoleType[]) {
  return async (request: AuthenticatedRequest, reply: FastifyReply) => {
    const user = request.user;

    if (!user) {
      throw new ForbiddenError('Authentication required');
    }

    const userRole = user.role as RoleType;
    if (!allowedRoles.includes(userRole)) {
      throw new ForbiddenError(`Access denied. Required roles: ${allowedRoles.join(', ')}`);
    }
  };
}

export const requireAdmin = requireRole(RoleType.ADMIN);
export const requireEditor = requireRole(RoleType.ADMIN, RoleType.EDITOR);
export const requireViewer = requireRole(RoleType.ADMIN, RoleType.EDITOR, RoleType.VIEWER);
