import { UserRepository } from '../repositories/user.repository';
import { NotFoundError } from '@/shared/errors/app-error';
import { PaginationParams } from '@/shared/utils/pagination';

/**
 * User service
 * Follows Single Responsibility Principle - handles user business logic
 */
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async findById(id: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError(`User with id ${id} not found`);
    }
    return user;
  }

  async findAll(params: PaginationParams & { role?: string; search?: string }) {
    return this.userRepository.findAll(params);
  }
}
