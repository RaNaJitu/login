import { AuthProvider } from './auth-provider.interface';
import { OAuthAuthProvider } from './oauth-auth-provider';
import { SAMLAuthProvider } from './saml-auth-provider';

/**
 * Factory for creating authentication providers
 * Follows Factory Pattern and Dependency Inversion Principle
 */
export class AuthProviderFactory {
  static createOAuthProvider(): AuthProvider {
    return new OAuthAuthProvider({
      clientId: process.env.OAUTH_CLIENT_ID || '',
      clientSecret: process.env.OAUTH_CLIENT_SECRET || '',
      authorizationUrl: process.env.OAUTH_AUTHORIZATION_URL || '',
      tokenUrl: process.env.OAUTH_TOKEN_URL || '',
      userInfoUrl: process.env.OAUTH_USERINFO_URL || '',
      callbackUrl: process.env.OAUTH_CALLBACK_URL || '',
    });
  }

  static createSAMLProvider(): AuthProvider {
    return new SAMLAuthProvider({
      entryPoint: process.env.SAML_ENTRY_POINT || '',
      issuer: process.env.SAML_ISSUER || 'cms-backend',
      callbackUrl: process.env.SAML_CALLBACK_URL || '',
      cert: process.env.SAML_CERT || '',
    });
  }

  static createProvider(type: 'oauth' | 'saml'): AuthProvider {
    switch (type) {
      case 'oauth':
        return this.createOAuthProvider();
      case 'saml':
        return this.createSAMLProvider();
      default:
        throw new Error(`Unsupported auth provider type: ${type}`);
    }
  }
}
