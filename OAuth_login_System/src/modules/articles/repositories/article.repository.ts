import prisma from '@/shared/database/prisma';
import { Article, User, Category } from '@prisma/client';
import { PaginationParams, normalizePagination, createPaginatedResult } from '@/shared/utils/pagination';

export interface ArticleWithRelations extends Article {
  author: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
  category: Category | null;
}

/**
 * Article repository
 * Follows Repository Pattern
 */
export class ArticleRepository {
  async findById(id: string): Promise<ArticleWithRelations | null> {
    return prisma.article.findFirst({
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
        category: true,
      },
    });
  }

  async findBySlug(slug: string): Promise<ArticleWithRelations | null> {
    return prisma.article.findFirst({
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
        category: true,
      },
    });
  }

  async findAll(params: PaginationParams & { 
    published?: boolean; 
    categoryId?: string;
    authorId?: string;
    search?: string;
  }): Promise<{
    data: ArticleWithRelations[];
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

    if (params.categoryId) {
      where.categoryId = params.categoryId;
    }

    if (params.authorId) {
      where.authorId = params.authorId;
    }

    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { content: { contains: params.search, mode: 'insensitive' } },
        { excerpt: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.article.findMany({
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
          category: true,
        },
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      prisma.article.count({ where }),
    ]);

    return createPaginatedResult(data, total, page, limit);
  }

  async create(data: {
    title: string;
    slug: string;
    content: string;
    excerpt?: string;
    authorId: string;
    categoryId?: string;
    published?: boolean;
  }): Promise<ArticleWithRelations> {
    return prisma.article.create({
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
        category: true,
      },
    });
  }

  async update(id: string, data: {
    title?: string;
    slug?: string;
    content?: string;
    excerpt?: string;
    categoryId?: string;
    published?: boolean;
  }): Promise<ArticleWithRelations> {
    const updateData: any = { ...data };
    
    if (data.published !== undefined) {
      updateData.publishedAt = data.published ? new Date() : null;
    }

    return prisma.article.update({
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
        category: true,
      },
    });
  }

  async softDelete(id: string): Promise<void> {
    await prisma.article.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
