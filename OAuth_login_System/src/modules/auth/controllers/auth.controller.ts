import { FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from '../services/auth.service';
import { AuthProviderFactory } from '@/shared/security/auth-provider-factory';
import { ValidationError } from '@/shared/errors/app-error';
import { AuthenticatedRequest, attachUser } from '../middleware/auth.middleware';

interface OAuthCallbackQuery {
  code: string;
  state?: string;
}

interface SAMLCallbackBody {
  SAMLResponse: string;
  RelayState?: string;
}

/**
 * Authentication controller
 * Follows Single Responsibility Principle - handles HTTP concerns only
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Initiate OAuth authentication flow
   */
  async initiateOAuth(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const provider = AuthProviderFactory.createOAuthProvider();
    const state = request.query && typeof request.query === 'object' && 'state' in request.query
      ? String(request.query.state)
      : undefined;
    
    const authUrl = this.authService.getAuthUrl(provider, state);
    reply.redirect(authUrl);
  }

  /**
   * Handle OAuth callback
   */
  async oauthCallback(request: FastifyRequest<{ Querystring: OAuthCallbackQuery }>, reply: FastifyReply): Promise<void> {
    const { code, state } = request.query;

    if (!code) {
      throw new ValidationError('Authorization code is required');
    }

    const provider = AuthProviderFactory.createOAuthProvider();
    const result = await this.authService.authenticate(provider, code, state);

    // Sign JWT token
    const token = request.server.jwt.sign({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role,
    });

    reply.send({
      token,
      user: result.user,
    });
  }

  /**
   * Initiate SAML authentication flow
   */
  async initiateSAML(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const provider = AuthProviderFactory.createSAMLProvider();
    const state = request.query && typeof request.query === 'object' && 'state' in request.query
      ? String(request.query.state)
      : undefined;
    
    const authUrl = this.authService.getAuthUrl(provider, state);
    reply.redirect(authUrl);
  }

  /**
   * Handle SAML callback
   */
  async samlCallback(request: FastifyRequest<{ Body: SAMLCallbackBody }>, reply: FastifyReply): Promise<void> {
    const { SAMLResponse, RelayState } = request.body;

    if (!SAMLResponse) {
      throw new ValidationError('SAML response is required');
    }

    const provider = AuthProviderFactory.createSAMLProvider();
    const result = await this.authService.authenticate(provider, SAMLResponse, RelayState);

    // Sign JWT token
    const token = request.server.jwt.sign({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role,
    });

    reply.send({
      token,
      user: result.user,
    });
  }

  /**
   * Get current authenticated user
   */
  async getCurrentUser(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const req = attachUser(request);
    
    if (!req.user) {
      throw new ValidationError('User not authenticated');
    }

    reply.send({
      userId: req.user.userId,
      email: req.user.email,
      role: req.user.role,
    });
  }
}
