/**
 * Normalized user profile returned by all authentication providers
 */
export interface UserProfile {
  email: string;
  firstName?: string;
  lastName?: string;
  externalId: string; // Unique ID from the IdP
  provider: 'oauth' | 'saml';
}

/**
 * Abstract interface for authentication providers
 * Follows Interface Segregation and Dependency Inversion principles
 */
export interface AuthProvider {
  /**
   * Get the authentication URL for redirecting the user
   */
  getAuthUrl(state?: string): string;

  /**
   * Exchange authorization code/token for user profile
   */
  authenticate(codeOrToken: string, state?: string): Promise<UserProfile>;

  /**
   * Get the provider name
   */
  getName(): 'oauth' | 'saml';
}
