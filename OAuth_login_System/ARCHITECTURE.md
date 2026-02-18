# Architecture Documentation

## Overview

This CMS backend is built following **SOLID principles** and implements a clean, layered architecture that separates concerns and enables dependency injection.

## Architecture Layers

### 1. Routes Layer
**Location**: `src/modules/*/routes/`

- Defines HTTP endpoints
- Registers middleware (authentication, RBAC)
- Delegates to controllers
- No business logic

**Example**: `src/modules/pages/routes/page.routes.ts`

### 2. Controllers Layer
**Location**: `src/modules/*/controllers/`

- Handles HTTP request/response
- Extracts and validates input
- Calls services
- Returns HTTP responses
- **No business logic** - pure HTTP concerns

**Example**: `src/modules/pages/controllers/page.controller.ts`

### 3. Services Layer
**Location**: `src/modules/*/services/`

- Contains **all business logic**
- Orchestrates repository calls
- Enforces business rules
- Handles authorization checks
- Returns domain models

**Example**: `src/modules/pages/services/page.service.ts`

### 4. Repositories Layer
**Location**: `src/modules/*/repositories/`

- Data access abstraction
- Prisma queries
- Pagination, filtering, sorting
- Returns domain models
- **No business logic** - pure data access

**Example**: `src/modules/pages/repositories/page.repository.ts`

### 5. Domain Models
**Location**: `prisma/schema.prisma`

- Database schema definitions
- Type-safe models via Prisma
- Relationships and constraints

## SOLID Principles Applied

### Single Responsibility Principle (SRP)

Each class has **one reason to change**:

- **Controllers**: Only change when HTTP interface changes
- **Services**: Only change when business rules change
- **Repositories**: Only change when data access patterns change
- **AuthProviders**: Only change when authentication flow changes

**Example**:
```typescript
// PageController - only handles HTTP
class PageController {
  async createPage(request, reply) {
    // Extract HTTP data, call service, return HTTP response
  }
}

// PageService - only handles business logic
class PageService {
  async create(data, userRole) {
    // Business rules: authorization, validation, orchestration
  }
}

// PageRepository - only handles data access
class PageRepository {
  async create(data) {
    // Prisma query - pure data access
  }
}
```

### Open/Closed Principle (OCP)

**Open for extension, closed for modification**:

- **AuthProvider Interface**: Can add new auth methods (e.g., LDAP) without modifying existing code
- **RBAC Middleware**: Can add new roles without modifying existing middleware
- **Error Handling**: Can add new error types without modifying error handler

**Example**:
```typescript
// Interface allows extension
interface AuthProvider {
  authenticate(code: string): Promise<UserProfile>;
}

// New provider doesn't require modifying existing code
class LDAPAuthProvider implements AuthProvider {
  async authenticate(code: string): Promise<UserProfile> {
    // LDAP-specific implementation
  }
}
```

### Liskov Substitution Principle (LSP)

**Subtypes must be substitutable for their base types**:

- `OAuthAuthProvider` and `SAMLAuthProvider` are interchangeable via `AuthProvider` interface
- Any repository implementing the same pattern can be swapped
- Services can work with any repository implementation

**Example**:
```typescript
// Both providers implement the same interface
const oauthProvider: AuthProvider = new OAuthAuthProvider(config);
const samlProvider: AuthProvider = new SAMLAuthProvider(config);

// Service works with either
authService.authenticate(oauthProvider, code);
authService.authenticate(samlProvider, response);
```

### Interface Segregation Principle (ISP)

**Clients shouldn't depend on methods they don't use**:

- `AuthProvider` interface is minimal - only methods needed for authentication
- No fat interfaces forcing implementations to provide unused methods
- Each interface is focused and specific

**Example**:
```typescript
// Minimal, focused interface
interface AuthProvider {
  getAuthUrl(): string;
  authenticate(code: string): Promise<UserProfile>;
  getName(): 'oauth' | 'saml';
}

// Not a bloated interface with unused methods
```

### Dependency Inversion Principle (DIP)

**High-level modules depend on abstractions, not concretions**:

- Services depend on repository abstractions (via constructor injection)
- AuthService depends on `AuthProvider` interface, not concrete implementations
- Controllers depend on service interfaces, not implementations

**Example**:
```typescript
// Service depends on abstraction (constructor injection)
class PageService {
  constructor(private readonly pageRepository: PageRepository) {}
  // Uses repository abstraction, not Prisma directly
}

// Auth service depends on AuthProvider interface
class AuthService {
  async authenticate(provider: AuthProvider, code: string) {
    // Works with any AuthProvider implementation
  }
}
```

## Dependency Injection

All dependencies are injected via constructors:

```typescript
// Repository injected into service
const pageRepository = new PageRepository();
const pageService = new PageService(pageRepository);

// Service injected into controller
const pageController = new PageController(pageService);
```

**Benefits**:
- Easy to test (mock dependencies)
- Loose coupling
- Flexible (swap implementations)

## Authentication Flow

### OAuth 2.0 Flow

1. User visits `/auth/oauth`
2. Redirected to OAuth provider
3. User authenticates with provider
4. Provider redirects to `/auth/oauth/callback?code=...`
5. Backend exchanges code for access token
6. Backend fetches user profile
7. Backend creates/finds user in database
8. Backend issues JWT token
9. Client receives JWT token

### SAML Flow

1. User visits `/auth/saml`
2. Redirected to SAML IdP
3. User authenticates with IdP
4. IdP POSTs to `/auth/saml/callback` with SAMLResponse
5. Backend validates and parses SAML response
6. Backend extracts user profile
7. Backend creates/finds user in database
8. Backend issues JWT token
9. Client receives JWT token

### AuthProvider Abstraction

Both flows normalize to the same `UserProfile` interface:

```typescript
interface UserProfile {
  email: string;
  firstName?: string;
  lastName?: string;
  externalId: string;
  provider: 'oauth' | 'saml';
}
```

This allows the CMS to work with any SSO provider without knowing the protocol details.

## Authorization (RBAC)

### Roles

- **ADMIN**: Full access to all resources
- **EDITOR**: Can create/edit/delete own content + categories
- **VIEWER**: Read-only access

### Middleware

```typescript
// Require specific roles
fastify.get('/pages', {
  preHandler: [authenticate, requireEditor],
}, handler);
```

### Service-Level Authorization

Services enforce authorization rules:

```typescript
async create(data, userRole: RoleType) {
  if (userRole !== RoleType.ADMIN && userRole !== RoleType.EDITOR) {
    throw new ForbiddenError('Only editors and admins can create pages');
  }
  // ...
}

async update(id, data, userId, userRole) {
  const page = await this.findById(id);
  if (userRole !== RoleType.ADMIN && page.authorId !== userId) {
    throw new ForbiddenError('You can only update your own pages');
  }
  // ...
}
```

## Error Handling

### Centralized Error Handler

All errors flow through `errorHandler` in `src/shared/errors/error-handler.ts`:

- Custom error classes (`AppError`, `NotFoundError`, etc.)
- Consistent error response format
- Proper HTTP status codes
- Error details in development, sanitized in production

### Error Flow

```
Controller → Service → Repository
     ↓
  Error thrown
     ↓
Error Handler → HTTP Response
```

## Data Access Pattern

### Repository Pattern

- Abstracts Prisma queries
- Consistent interface across modules
- Easy to swap implementations (e.g., for testing)
- Handles pagination, filtering, sorting

### Soft Delete

All entities support soft delete via `deletedAt`:

```typescript
where: {
  id,
  deletedAt: null, // Exclude soft-deleted records
}
```

## Request Flow Example

### Creating a Page

```
1. HTTP Request: POST /pages
   ↓
2. Route: pageRoutes → authenticate + requireEditor middleware
   ↓
3. Controller: PageController.createPage()
   - Extracts body data
   - Gets user from request
   ↓
4. Service: PageService.create()
   - Checks authorization (Editor+)
   - Validates slug uniqueness
   - Calls repository
   ↓
5. Repository: PageRepository.create()
   - Prisma query to database
   ↓
6. Response flows back up
   Controller → HTTP Response (201 Created)
```

## Testing Strategy

With this architecture, testing is straightforward:

- **Unit Tests**: Mock repositories, test services
- **Integration Tests**: Use test database, test repositories
- **E2E Tests**: Test full request/response flow

Example:
```typescript
// Service test with mocked repository
const mockRepository = {
  findBySlug: jest.fn(),
  create: jest.fn(),
};
const service = new PageService(mockRepository);
```

## Scalability

This architecture supports:

- **Horizontal scaling**: Stateless JWT tokens
- **Microservices**: Each module can be extracted
- **Caching**: Add caching layer in services
- **Event-driven**: Add event emitters in services
- **Multiple databases**: Swap repository implementations

## Security Considerations

1. **JWT Tokens**: Signed with secret, expire after 7 days
2. **RBAC**: Enforced at middleware and service levels
3. **Input Validation**: Controllers validate required fields
4. **SQL Injection**: Prevented by Prisma parameterized queries
5. **CORS**: Configured via plugin
6. **Rate Limiting**: Applied globally
7. **Helmet**: Security headers enabled

## Future Enhancements

The architecture supports:

- Adding new auth providers (LDAP, Active Directory)
- Adding new content types (Media, Comments)
- Adding audit logging
- Adding caching layer
- Adding event system
- Adding GraphQL API layer
- Splitting into microservices

All without breaking existing code (Open/Closed Principle).
