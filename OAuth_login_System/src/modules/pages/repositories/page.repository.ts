import prisma from '@/shared/database/prisma';
import { Page, User } from '@prisma/client';
import { PaginationParams, normalizePagination, createPaginatedResult } from '@/shared/utils/pagination';

export interface PageWithAuthor extends Page {
  author: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
}

/**
 * Page repository
 * Follows Repository Pattern
 */
export class PageRepository {
  async findById(id: string): Promise<PageWithAuthor | null> {
    return prisma.page.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async findBySlug(slug: string): Promise<PageWithAuthor | null> {
    return prisma.page.findFirst({
      where: {
        slug,
        deletedAt: null,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async findAll(params: PaginationParams & { published?: boolean; search?: string }): Promise<{
    data: PageWithAuthor[];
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

    if (params.published !== undefined) {
      where.published = params.published;
    }

    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { content: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.page.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.page.count({ where }),
    ]);

    return createPaginatedResult(data, total, page, limit);
  }

  async create(data: {
    title: string;
    slug: string;
    content: string;
    authorId: string;
    published?: boolean;
  }): Promise<PageWithAuthor> {
    return prisma.page.create({
      data: {
        ...data,
        publishedAt: data.published ? new Date() : null,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async update(id: string, data: {
    title?: string;
    slug?: string;
    content?: string;
    published?: boolean;
  }): Promise<PageWithAuthor> {
    const updateData: any = { ...data };
    
    if (data.published !== undefined) {
      updateData.publishedAt = data.published ? new Date() : null;
    }

    return prisma.page.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async softDelete(id: string): Promise<void> {
    await prisma.page.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
