import prisma from '@/shared/database/prisma';
import { User, Role } from '@prisma/client';
import { PaginationParams, normalizePagination, createPaginatedResult } from '@/shared/utils/pagination';

export interface UserWithRole extends User {
  role: Role;
}

/**
 * User repository for read-only operations
 * Follows Repository Pattern
 */
export class UserRepository {
  async findById(id: string): Promise<UserWithRole | null> {
    return prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        role: true,
      },
    });
  }

  async findAll(params: PaginationParams & { role?: string; search?: string }): Promise<{
    data: UserWithRole[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const { page, limit, skip, sortBy, sortOrder } = normalizePagination(params);

    const where: any = {
      deletedAt: null,
    };

    if (params.role) {
      where.role = {
        name: params.role,
      };
    }

    if (params.search) {
      where.OR = [
        { email: { contains: params.search, mode: 'insensitive' } },
        { firstName: { contains: params.search, mode: 'insensitive' } },
        { lastName: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          role: true,
        },
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return createPaginatedResult(data, total, page, limit);
  }
}
