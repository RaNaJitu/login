import { AuthProvider, UserProfile } from './auth-provider.interface';

interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  authorizationUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
  callbackUrl: string;
}

/**
 * OAuth 2.0 authentication provider implementation
 * Follows Single Responsibility Principle - only handles OAuth flow
 */
export class OAuthAuthProvider implements AuthProvider {
  private readonly config: OAuthConfig;

  constructor(config: OAuthConfig) {
    this.config = config;
  }

  getName(): 'oauth' {
    return 'oauth';
  }

  getAuthUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.callbackUrl,
      response_type: 'code',
      scope: 'openid profile email',
      ...(state && { state }),
    });

    return `${this.config.authorizationUrl}?${params.toString()}`;
  }

  async authenticate(code: string, state?: string): Promise<UserProfile> {
    try {
      // Exchange authorization code for access token
      const tokenResponse = await fetch(this.config.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: this.config.callbackUrl,
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
        }),
      });

      if (!tokenResponse.ok) {
        throw new Error(`Token exchange failed: ${tokenResponse.statusText}`);
      }

      const tokenData = await tokenResponse.json() as { access_token: string };
      const accessToken = tokenData.access_token;

      // Fetch user profile using access token
      const userInfoResponse = await fetch(this.config.userInfoUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!userInfoResponse.ok) {
        throw new Error(`User info fetch failed: ${userInfoResponse.statusText}`);
      }

      const userInfo = await userInfoResponse.json() as {
        email?: string;
        sub?: string;
        given_name?: string;
        first_name?: string;
        family_name?: string;
        last_name?: string;
        name?: string;
        id?: string;
      };

      // Normalize user profile (OpenID Connect standard fields)
      return {
        email: userInfo.email || userInfo.sub || '',
        firstName: userInfo.given_name || userInfo.first_name || userInfo.name?.split(' ')[0],
        lastName: userInfo.family_name || userInfo.last_name || userInfo.name?.split(' ').slice(1).join(' '),
        externalId: userInfo.sub || userInfo.id || userInfo.email || '',
        provider: 'oauth',
      };
    } catch (error) {
      throw new Error(`OAuth authentication failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
