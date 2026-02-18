import { AuthService } from '@/modules/auth/services/auth.service';
import { UserRepository } from '@/modules/auth/repositories/user.repository';
import type { AuthProvider, UserProfile } from '@/shared/security/auth-provider.interface';
import { AppError, ErrorCode } from '@/shared/errors/app-error';

class StubAuthProvider implements AuthProvider {
  constructor(private readonly profile: UserProfile, private readonly shouldFail = false) {}

  getName() {
    return this.profile.provider;
  }

  getAuthUrl(): string {
    return 'https://stub-idp.example.com';
  }

  async authenticate(): Promise<UserProfile> {
    if (this.shouldFail) {
      throw new Error('Auth failed');
    }
    return this.profile;
  }
}

describe('AuthService (unit)', () => {
  const baseProfile: UserProfile = {
    email: 'user@example.com',
    firstName: 'Test',
    lastName: 'User',
    externalId: 'external-id',
    provider: 'oauth',
  };

  function createUserRepositoryMock() {
    return {
      getDefaultRole: jest.fn().mockResolvedValue({ id: 'role-id', name: 'VIEWER' }),
      findOrCreate: jest.fn().mockResolvedValue({
        id: 'user-id',
        email: baseProfile.email,
        role: { id: 'role-id', name: 'VIEWER' },
      }),
    } as unknown as jest.Mocked<UserRepository>;
  }

  it('authenticates user and returns normalized data', async () => {
    const provider = new StubAuthProvider(baseProfile);
    const userRepository = createUserRepositoryMock();
    const service = new AuthService(userRepository);

    const result = await service.authenticate(provider, 'code');

    expect(userRepository.getDefaultRole).toHaveBeenCalled();
    expect(userRepository.findOrCreate).toHaveBeenCalledWith(
      expect.objectContaining({ email: baseProfile.email }),
    );
    expect(result.user).toEqual({
      id: 'user-id',
      email: baseProfile.email,
      role: 'VIEWER',
    });
    // Token is left empty for controller to sign
    expect(result.token).toBe('');
  });

  it('wraps provider failures in AppError', async () => {
    const failingProvider = new StubAuthProvider(baseProfile, true);
    const userRepository = createUserRepositoryMock();
    const service = new AuthService(userRepository);

    await expect(service.authenticate(failingProvider, 'code')).rejects.toMatchObject({
      code: ErrorCode.AUTH_PROVIDER_ERROR,
      statusCode: 401,
    } as AppError);
  });
});

