import prisma from '@/shared/database/prisma';
import { Category } from '@prisma/client';
import { PaginationParams, normalizePagination, createPaginatedResult } from '@/shared/utils/pagination';

/**
 * Category repository
 * Follows Repository Pattern
 */
export class CategoryRepository {
  async findById(id: string): Promise<Category | null> {
    return prisma.category.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });
  }

  async findBySlug(slug: string): Promise<Category | null> {
    return prisma.category.findFirst({
      where: {
        slug,
        deletedAt: null,
      },
    });
  }

  async findAll(params: PaginationParams & { search?: string }): Promise<{
    data: Category[];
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

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.category.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.category.count({ where }),
    ]);

    return createPaginatedResult(data, total, page, limit);
  }

  async create(data: {
    name: string;
    slug: string;
    description?: string;
  }): Promise<Category> {
    return prisma.category.create({
      data,
    });
  }

  async update(id: string, data: {
    name?: string;
    slug?: string;
    description?: string;
  }): Promise<Category> {
    return prisma.category.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: string): Promise<void> {
    await prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
