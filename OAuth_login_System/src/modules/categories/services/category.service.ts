import { CategoryRepository } from '../repositories/category.repository';
import { NotFoundError, ConflictError, ForbiddenError } from '@/shared/errors/app-error';
import { PaginationParams } from '@/shared/utils/pagination';
import { RoleType } from '@prisma/client';

/**
 * Category service
 * Follows Single Responsibility Principle - handles category business logic
 */
export class CategoryService {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async findById(id: string) {
    const category = await this.categoryRepository.findById(id);
    if (!category) {
      throw new NotFoundError(`Category with id ${id} not found`);
    }
    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.categoryRepository.findBySlug(slug);
    if (!category) {
      throw new NotFoundError(`Category with slug ${slug} not found`);
    }
    return category;
  }

  async findAll(params: PaginationParams & { search?: string }) {
    return this.categoryRepository.findAll(params);
  }

  async create(data: {
    name: string;
    slug: string;
    description?: string;
  }, userRole: RoleType) {
    // Only editors and admins can create categories
    if (userRole !== RoleType.ADMIN && userRole !== RoleType.EDITOR) {
      throw new ForbiddenError('Only editors and admins can create categories');
    }

    // Check if slug already exists
    const existing = await this.categoryRepository.findBySlug(data.slug);
    if (existing) {
      throw new ConflictError(`Category with slug ${data.slug} already exists`);
    }

    // Check if name already exists
    const existingByName = await this.categoryRepository.findBySlug(data.name.toLowerCase().replace(/\s+/g, '-'));
    if (existingByName && existingByName.name.toLowerCase() === data.name.toLowerCase()) {
      throw new ConflictError(`Category with name ${data.name} already exists`);
    }

    return this.categoryRepository.create(data);
  }

  async update(
    id: string,
    data: {
      name?: string;
      slug?: string;
      description?: string;
    },
    userRole: RoleType
  ) {
    // Only editors and admins can update categories
    if (userRole !== RoleType.ADMIN && userRole !== RoleType.EDITOR) {
      throw new ForbiddenError('Only editors and admins can update categories');
    }

    const category = await this.findById(id);

    // Check slug uniqueness if changing slug
    if (data.slug && data.slug !== category.slug) {
      const existing = await this.categoryRepository.findBySlug(data.slug);
      if (existing) {
        throw new ConflictError(`Category with slug ${data.slug} already exists`);
      }
    }

    return this.categoryRepository.update(id, data);
  }

  async delete(id: string, userRole: RoleType) {
    // Only admins can delete categories
    if (userRole !== RoleType.ADMIN) {
      throw new ForbiddenError('Only admins can delete categories');
    }

    await this.categoryRepository.softDelete(id);
  }
}
