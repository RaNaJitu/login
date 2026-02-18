# CMS Backend - Production-Ready Fastify + PostgreSQL Application

A production-ready Content Management System backend built with Fastify, PostgreSQL, Prisma, OAuth 2.0, and SAML SSO support.

## Architecture

This application follows **SOLID principles** and implements a clean, layered architecture:

### Layers

1. **Routes** - HTTP route definitions and middleware registration
2. **Controllers** - Handle HTTP requests/responses, no business logic
3. **Services** - Business logic and orchestration
4. **Repositories** - Data access layer (Prisma queries)
5. **Domain Models** - Prisma schema definitions

### Key Design Patterns

- **Repository Pattern** - Abstracts data access
- **Dependency Injection** - Services receive dependencies via constructor
- **Strategy Pattern** - AuthProvider interface for OAuth/SAML abstraction
- **Factory Pattern** - AuthProviderFactory creates providers
- **Middleware Pattern** - Authentication and RBAC middleware

## Features

### Authentication & Authorization

- **OAuth 2.0** and **SAML SSO** support via abstracted `AuthProvider` interface
- JWT token-based session management
- Role-Based Access Control (RBAC):
  - **Admin** - Full access
  - **Editor** - Can create/edit/delete content
  - **Viewer** - Read-only access

### CMS Features

- **Users** - Read-only management (created via SSO)
- **Pages** - Full CRUD with soft delete
- **Articles** - Full CRUD with categories, soft delete
- **Categories** - Full CRUD with soft delete

All endpoints support:
- Pagination
- Sorting
- Filtering
- Search

## Tech Stack

- **Node.js** - Runtime
- **Fastify** - Web framework
- **PostgreSQL** - Database
- **Prisma** - ORM
- **JWT** - Session tokens
- **TypeScript** - Type safety

## Project Structure

```
src/
├── modules/           # Feature modules
│   ├── auth/          # Authentication module
│   ├── users/         # User management (read-only)
│   ├── pages/         # Page CRUD
│   ├── articles/      # Article CRUD
│   └── categories/    # Category CRUD
├── shared/            # Shared utilities
│   ├── database/      # Prisma client
│   ├── security/      # JWT, AuthProviders
│   ├── errors/        # Error handling
│   └── utils/         # Utilities
├── plugins/           # Fastify plugins
├── app.ts             # Application factory
└── server.ts          # Server entry point
```

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Set up database:**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. **Run development server:**
   ```bash
   npm run dev
   ```

## Environment Variables

See `.env.example` for all required variables:

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for signing JWT tokens
- `OAUTH_*` - OAuth 2.0 configuration
- `SAML_*` - SAML SSO configuration

## API Endpoints

### Authentication

- `GET /auth/oauth` - Initiate OAuth flow
- `GET /auth/oauth/callback` - OAuth callback
- `GET /auth/saml` - Initiate SAML flow
- `POST /auth/saml/callback` - SAML callback
- `GET /auth/me` - Get current user (protected)

### Users (Read-only)

- `GET /users` - List users (paginated, filtered)
- `GET /users/:id` - Get user by ID

### Pages

- `GET /pages` - List pages
- `GET /pages/:id` - Get page by ID
- `GET /pages/slug/:slug` - Get page by slug
- `POST /pages` - Create page (Editor+)
- `PUT /pages/:id` - Update page (Editor+, own content)
- `DELETE /pages/:id` - Delete page (Editor+, own content)

### Articles

- `GET /articles` - List articles
- `GET /articles/:id` - Get article by ID
- `GET /articles/slug/:slug` - Get article by slug
- `POST /articles` - Create article (Editor+)
- `PUT /articles/:id` - Update article (Editor+, own content)
- `DELETE /articles/:id` - Delete article (Editor+, own content)

### Categories

- `GET /categories` - List categories
- `GET /categories/:id` - Get category by ID
- `GET /categories/slug/:slug` - Get category by slug
- `POST /categories` - Create category (Editor+)
- `PUT /categories/:id` - Update category (Editor+)
- `DELETE /categories/:id` - Delete category (Admin only)

## SOLID Principles Applied

### Single Responsibility Principle (SRP)
- Each class has one reason to change
- Controllers handle HTTP, Services handle business logic, Repositories handle data access

### Open/Closed Principle (OCP)
- AuthProvider interface allows adding new auth methods without modifying existing code
- RBAC middleware can be extended with new roles

### Liskov Substitution Principle (LSP)
- OAuthAuthProvider and SAMLAuthProvider are interchangeable via AuthProvider interface

### Interface Segregation Principle (ISP)
- AuthProvider interface is minimal and focused
- No client depends on methods it doesn't use

### Dependency Inversion Principle (DIP)
- High-level modules (Services) depend on abstractions (Repositories)
- AuthService depends on AuthProvider interface, not concrete implementations

## Error Handling

Centralized error handling with custom error classes:
- `AppError` - Base error class
- `NotFoundError` - 404 errors
- `ValidationError` - 400 errors
- `UnauthorizedError` - 401 errors
- `ForbiddenError` - 403 errors
- `ConflictError` - 409 errors

## Database Schema

- **users** - User accounts (created via SSO)
- **roles** - Role definitions (Admin, Editor, Viewer)
- **pages** - CMS pages
- **articles** - CMS articles
- **categories** - Article categories

All tables use:
- UUID primary keys
- Soft delete (`deletedAt` timestamp)
- Timestamps (`createdAt`, `updatedAt`)

## Security

- JWT token authentication
- Role-based access control
- CORS protection
- Helmet security headers
- Rate limiting
- Input validation

## License

ISC
