import { FastifyRequest, FastifyReply } from 'fastify';
import { UserService } from '../services/user.service';

interface GetUserParams {
  id: string;
}

interface GetUsersQuery {
  page?: string;
  limit?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  role?: string;
  search?: string;
}

/**
 * User controller
 * Follows Single Responsibility Principle - handles HTTP concerns only
 */
export class UserController {
  constructor(private readonly userService: UserService) {}

  async getUser(request: FastifyRequest<{ Params: GetUserParams }>, reply: FastifyReply): Promise<void> {
    const { id } = request.params;
    const user = await this.userService.findById(id);
    reply.send(user);
  }

  async getUsers(request: FastifyRequest<{ Querystring: GetUsersQuery }>, reply: FastifyReply): Promise<void> {
    const query = request.query;
    const result = await this.userService.findAll({
      page: query.page ? parseInt(query.page, 10) : undefined,
      limit: query.limit ? parseInt(query.limit, 10) : undefined,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
      role: query.role,
      search: query.search,
    });
    reply.send(result);
  }
}
