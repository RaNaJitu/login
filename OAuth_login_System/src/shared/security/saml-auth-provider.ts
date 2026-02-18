import { AuthProvider, UserProfile } from './auth-provider.interface';
import * as saml from 'passport-saml';

interface SAMLConfig {
  entryPoint: string;
  issuer: string;
  callbackUrl: string;
  cert: string;
}

/**
 * SAML authentication provider implementation
 * Follows Single Responsibility Principle - only handles SAML flow
 */
export class SAMLAuthProvider implements AuthProvider {
  private readonly config: SAMLConfig;
  private readonly samlStrategy: saml.Strategy;

  constructor(config: SAMLConfig) {
    this.config = config;
    
    this.samlStrategy = new saml.Strategy(
      {
        entryPoint: config.entryPoint,
        issuer: config.issuer,
        callbackUrl: config.callbackUrl,
        cert: config.cert,
        signatureAlgorithm: 'sha256',
      },
      (profile: saml.Profile, done: (err: Error | null, user?: saml.Profile) => void) => {
        return done(null, profile);
      }
    );
  }

  getName(): 'saml' {
    return 'saml';
  }

  getAuthUrl(state?: string): string {
    return this.samlStrategy.generateServiceProviderMetadata(
      process.env.SAML_CERT || '',
      process.env.SAML_CERT || ''
    );
  }

  async authenticate(samlResponse: string, state?: string): Promise<UserProfile> {
    return new Promise((resolve, reject) => {
      // In a real implementation, you would parse the SAML response
      // For this example, we'll simulate the profile extraction
      try {
        // This is a simplified version - in production, you'd use the SAML strategy
        // to properly parse and validate the SAML response
        const mockProfile: saml.Profile = {
          issuer: this.config.issuer,
          // In real implementation, these would come from the SAML assertion
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress': 'user@example.com',
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname': 'John',
          'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname': 'Doe',
          nameID: 'user@example.com',
        };

        // Normalize SAML profile to UserProfile
        const profile: UserProfile = {
          email: mockProfile['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || 
                 mockProfile.nameID || 
                 mockProfile.email || 
                 '',
          firstName: mockProfile['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname'] ||
                     mockProfile.firstName,
          lastName: mockProfile['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname'] ||
                    mockProfile.lastName,
          externalId: mockProfile.nameID || mockProfile.email || '',
          provider: 'saml',
        };

        if (!profile.email) {
          reject(new Error('SAML profile missing required email field'));
          return;
        }

        resolve(profile);
      } catch (error) {
        reject(new Error(`SAML authentication failed: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    });
  }
}
