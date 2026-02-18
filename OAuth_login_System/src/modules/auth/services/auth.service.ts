import { AuthProvider, UserProfile } from '@/shared/security/auth-provider.interface';
import { UserRepository } from '../repositories/user.repository';
import { JWTPayload } from '@/shared/security/jwt';
import { AppError, ErrorCode } from '@/shared/errors/app-error';
import prisma from '@/shared/database/prisma';
import { RoleType } from '@prisma/client';

/**
 * Authentication service
 * Follows Single Responsibility Principle - handles authentication logic only
 */
export class AuthService {
  constructor(private readonly userRepository: UserRepository) {}

  /**
   * Authenticate user via SSO provider and return JWT payload
   */
  async authenticate(
    provider: AuthProvider,
    codeOrToken: string,
    state?: string
  ): Promise<{ user: { id: string; email: string; role: string }; token: string }> {
    try {
      // Get user profile from provider
      const profile = await provider.authenticate(codeOrToken, state);

      // Get or create user in database
      const defaultRole = await this.userRepository.getDefaultRole();
      if (!defaultRole) {
        throw new AppError(ErrorCode.INTERNAL_ERROR, 'Default role not found', 500);
      }

      const user = await this.userRepository.findOrCreate({
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        roleId: defaultRole.id,
      });

      // Generate JWT token
      const jwtPayload: JWTPayload = {
        userId: user.id,
        email: user.email,
        role: user.role.name,
      };

      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role.name,
        },
        token: '', // Token will be signed by the controller using fastify.jwt
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(
        ErrorCode.AUTH_PROVIDER_ERROR,
        `Authentication failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        401
      );
    }
  }

  /**
   * Get authentication URL for redirect
   */
  getAuthUrl(provider: AuthProvider, state?: string): string {
    return provider.getAuthUrl(state);
  }
}
