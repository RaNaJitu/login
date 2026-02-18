import type { FastifyInstance } from 'fastify';
import { getTestApp, closeTestApp } from '../helpers/app';
import { resetDatabase, prisma } from '../helpers/test-db';
import { RoleType } from '@prisma/client';

// Mock AuthProviderFactory so that OAuth/SAML flows use local test providers
jest.mock('@/shared/security/auth-provider-factory', () => {
  class TestAuthProvider {
    private readonly provider: 'oauth' | 'saml';
    constructor(provider: 'oauth' | 'saml') {
      this.provider = provider;
    }
    getName() {
      return this.provider;
    }
    getAuthUrl() {
      return `https://test-${this.provider}.example.com`;
    }
    async authenticate(codeOrToken: string) {
      if (codeOrToken === 'invalid') {
        throw new Error('Invalid token');
      }
      if (codeOrToken === 'expired') {
        const error: any = new Error('Expired token');
        error.code = 'TOKEN_EXPIRED';
        throw error;
      }
      return {
        email: `${this.provider}-user@example.com`,
        firstName: this.provider.toUpperCase(),
        lastName: 'User',
        externalId: `${this.provider}-user-id`,
        provider: this.provider,
      };
    }
  }

  return {
    AuthProviderFactory: {
      createOAuthProvider: () => new TestAuthProvider('oauth'),
      createSAMLProvider: () => new TestAuthProvider('saml'),
      createProvider: (type: 'oauth' | 'saml') => new TestAuthProvider(type),
    },
  };
});

describe('E2E: login → token → CRUD', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await getTestApp();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await closeTestApp();
    await prisma.$disconnect();
  });

  async function promoteUserTo(role: RoleType, email: string) {
    const dbUser = await prisma.user.findFirstOrThrow({ where: { email } });
    const dbRole = await prisma.role.findFirstOrThrow({ where: { name: role } });
    await prisma.user.update({
      where: { id: dbUser.id },
      data: { roleId: dbRole.id },
    });
    return { userId: dbUser.id, email: dbUser.email, role };
  }

  it('performs full OAuth flow and CRUD as EDITOR', async () => {
    // Simulate OAuth callback (IdP is mocked)
    const oauthRes = await app.inject({
      method: 'GET',
      url: '/auth/oauth/callback?code=valid-code',
    });
    expect(oauthRes.statusCode).toBe(200);
    const oauthBody = oauthRes.json();
    expect(oauthBody.user.email).toBe('oauth-user@example.com');
    expect(oauthBody.token).toBeDefined();

    // Upgrade this user to EDITOR for the test
    const promoted = await promoteUserTo(RoleType.EDITOR, oauthBody.user.email);
    const editorToken = app.jwt.sign(promoted);

    // Create page
    const createRes = await app.inject({
      method: 'POST',
      url: '/pages',
      headers: { authorization: `Bearer ${editorToken}` },
      payload: {
        title: 'E2E Page',
        slug: 'e2e-page',
        content: 'E2E content',
        published: false,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const createdPage = createRes.json();

    // Read page
    const getRes = await app.inject({
      method: 'GET',
      url: `/pages/${createdPage.id}`,
      headers: { authorization: `Bearer ${editorToken}` },
    });
    expect(getRes.statusCode).toBe(200);

    // Update page
    const updateRes = await app.inject({
      method: 'PUT',
      url: `/pages/${createdPage.id}`,
      headers: { authorization: `Bearer ${editorToken}` },
      payload: { title: 'E2E Page Updated' },
    });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.json().title).toBe('E2E Page Updated');

    // Soft delete page
    const deleteRes = await app.inject({
      method: 'DELETE',
      url: `/pages/${createdPage.id}`,
      headers: { authorization: `Bearer ${editorToken}` },
    });
    expect(deleteRes.statusCode).toBe(204);
  });

  it('handles SAML login and invalid assertions', async () => {
    // Valid SAML assertion
    const samlRes = await app.inject({
      method: 'POST',
      url: '/auth/saml/callback',
      payload: {
        SAMLResponse: 'valid-assertion',
      },
    });
    expect(samlRes.statusCode).toBe(200);
    const samlBody = samlRes.json();
    expect(samlBody.user.email).toBe('saml-user@example.com');

    // Invalid assertion
    const invalidRes = await app.inject({
      method: 'POST',
      url: '/auth/saml/callback',
      payload: {
        SAMLResponse: 'invalid',
      },
    });
    expect(invalidRes.statusCode).toBe(401);
  });
});

