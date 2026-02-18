import prisma from '@/shared/database/prisma';
import { User, Role, RoleType } from '@prisma/client';

export interface UserWithRole extends User {
  role: Role;
}

/**
 * Repository for user data access
 * Follows Repository Pattern and Single Responsibility Principle
 */
export class UserRepository {
  async findByEmail(email: string): Promise<UserWithRole | null> {
    return prisma.user.findFirst({
      where: {
        email,
        deletedAt: null,
      },
      include: {
        role: true,
      },
    });
  }

  async findByExternalId(externalId: string, provider: 'oauth' | 'saml'): Promise<UserWithRole | null> {
    // In a real implementation, you might store externalId separately
    // For this example, we'll use email as the lookup
    return prisma.user.findFirst({
      where: {
        email: externalId,
        deletedAt: null,
      },
      include: {
        role: true,
      },
    });
  }

  async create(data: {
    email: string;
    firstName?: string;
    lastName?: string;
    roleId: string;
  }): Promise<UserWithRole> {
    return prisma.user.create({
      data,
      include: {
        role: true,
      },
    });
  }

  async findOrCreate(data: {
    email: string;
    firstName?: string;
    lastName?: string;
    roleId: string;
  }): Promise<UserWithRole> {
    const existing = await this.findByEmail(data.email);
    if (existing) {
      return existing;
    }

    return this.create(data);
  }

  async getDefaultRole(): Promise<Role | null> {
    return prisma.role.findFirst({
      where: {
        name: RoleType.VIEWER,
      },
    });
  }
}
