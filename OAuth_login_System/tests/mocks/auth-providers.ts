import type { AuthProvider, UserProfile } from '@/shared/security/auth-provider.interface';

/**
 * Mock OAuth provider for tests.
 */
export class MockOAuthProvider implements AuthProvider {
  getName(): 'oauth' {
    return 'oauth';
  }

  getAuthUrl(state?: string): string {
    return `https://mock-oauth.example.com/auth${state ? `?state=${state}` : ''}`;
  }

  async authenticate(codeOrToken: string): Promise<UserProfile> {
    if (codeOrToken === 'invalid-code') {
      throw new Error('Invalid authorization code');
    }
    if (codeOrToken === 'expired-code') {
      const error: any = new Error('Token expired');
      error.code = 'TOKEN_EXPIRED';
      throw error;
    }

    return {
      email: 'oauth-user@example.com',
      firstName: 'OAuth',
      lastName: 'User',
      externalId: 'oauth-user-id',
      provider: 'oauth',
    };
  }
}

/**
 * Mock SAML provider for tests.
 */
export class MockSAMLProvider implements AuthProvider {
  getName(): 'saml' {
    return 'saml';
  }

  getAuthUrl(state?: string): string {
    return `https://mock-saml-idp.example.com/sso${state ? `?RelayState=${state}` : ''}`;
  }

  async authenticate(samlResponse: string): Promise<UserProfile> {
    if (samlResponse === 'invalid-assertion') {
      throw new Error('Invalid SAML assertion');
    }
    if (samlResponse === 'expired-assertion') {
      const error: any = new Error('SAML assertion expired');
      error.code = 'ASSERTION_EXPIRED';
      throw error;
    }

    return {
      email: 'saml-user@example.com',
      firstName: 'SAML',
      lastName: 'User',
      externalId: 'saml-user-id',
      provider: 'saml',
    };
  }
}

