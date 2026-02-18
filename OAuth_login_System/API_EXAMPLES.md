# API Usage Examples

## Authentication

### OAuth 2.0 Flow

1. **Initiate OAuth**:
   ```bash
   GET /auth/oauth
   # Redirects to OAuth provider
   ```

2. **OAuth Callback** (handled by provider):
   ```bash
   GET /auth/oauth/callback?code=AUTHORIZATION_CODE&state=STATE
   
   Response:
   {
     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "user": {
       "id": "uuid",
       "email": "user@example.com",
       "role": "VIEWER"
     }
   }
   ```

### SAML Flow

1. **Initiate SAML**:
   ```bash
   GET /auth/saml
   # Redirects to SAML IdP
   ```

2. **SAML Callback** (POST from IdP):
   ```bash
   POST /auth/saml/callback
   Content-Type: application/json
   
   {
     "SAMLResponse": "base64-encoded-saml-response",
     "RelayState": "optional-state"
   }
   
   Response:
   {
     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "user": {
       "id": "uuid",
       "email": "user@example.com",
       "role": "VIEWER"
     }
   }
   ```

### Get Current User

```bash
GET /auth/me
Authorization: Bearer <JWT_TOKEN>

Response:
{
  "userId": "uuid",
  "email": "user@example.com",
  "role": "VIEWER"
}
```

## Users (Read-only)

### List Users

```bash
GET /users?page=1&limit=10&sortBy=createdAt&sortOrder=desc&role=EDITOR&search=john
Authorization: Bearer <JWT_TOKEN>

Response:
{
  "data": [
    {
      "id": "uuid",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": {
        "id": "uuid",
        "name": "EDITOR",
        "description": "Editor with content creation permissions"
      },
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Get User by ID

```bash
GET /users/:id
Authorization: Bearer <JWT_TOKEN>
```

## Pages

### List Pages

```bash
GET /pages?page=1&limit=10&published=true&search=about
Authorization: Bearer <JWT_TOKEN>
```

### Get Page by ID

```bash
GET /pages/:id
Authorization: Bearer <JWT_TOKEN>
```

### Get Page by Slug

```bash
GET /pages/slug/about-us
Authorization: Bearer <JWT_TOKEN>
```

### Create Page (Editor+)

```bash
POST /pages
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "title": "About Us",
  "slug": "about-us",
  "content": "This is the about us page content...",
  "published": true
}

Response: 201 Created
{
  "id": "uuid",
  "title": "About Us",
  "slug": "about-us",
  "content": "This is the about us page content...",
  "author": {
    "id": "uuid",
    "email": "editor@example.com",
    "firstName": "Editor",
    "lastName": "User"
  },
  "published": true,
  "publishedAt": "2024-01-01T00:00:00Z",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### Update Page (Editor+, own content or Admin)

```bash
PUT /pages/:id
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "title": "Updated About Us",
  "content": "Updated content...",
  "published": false
}
```

### Delete Page (Editor+, own content or Admin)

```bash
DELETE /pages/:id
Authorization: Bearer <JWT_TOKEN>

Response: 204 No Content
```

## Articles

### List Articles

```bash
GET /articles?page=1&limit=10&published=true&categoryId=uuid&authorId=uuid&search=technology
Authorization: Bearer <JWT_TOKEN>
```

### Get Article by ID

```bash
GET /articles/:id
Authorization: Bearer <JWT_TOKEN>
```

### Get Article by Slug

```bash
GET /articles/slug/getting-started-with-typescript
Authorization: Bearer <JWT_TOKEN>
```

### Create Article (Editor+)

```bash
POST /articles
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "title": "Getting Started with TypeScript",
  "slug": "getting-started-with-typescript",
  "content": "TypeScript is a typed superset of JavaScript...",
  "excerpt": "Learn the basics of TypeScript",
  "categoryId": "uuid",
  "published": true
}

Response: 201 Created
{
  "id": "uuid",
  "title": "Getting Started with TypeScript",
  "slug": "getting-started-with-typescript",
  "content": "TypeScript is a typed superset of JavaScript...",
  "excerpt": "Learn the basics of TypeScript",
  "author": {
    "id": "uuid",
    "email": "editor@example.com",
    "firstName": "Editor",
    "lastName": "User"
  },
  "category": {
    "id": "uuid",
    "name": "Technology",
    "slug": "technology"
  },
  "published": true,
  "publishedAt": "2024-01-01T00:00:00Z",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### Update Article (Editor+, own content or Admin)

```bash
PUT /articles/:id
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content...",
  "categoryId": "new-category-uuid",
  "published": false
}
```

### Delete Article (Editor+, own content or Admin)

```bash
DELETE /articles/:id
Authorization: Bearer <JWT_TOKEN>

Response: 204 No Content
```

## Categories

### List Categories

```bash
GET /categories?page=1&limit=10&search=tech
Authorization: Bearer <JWT_TOKEN>
```

### Get Category by ID

```bash
GET /categories/:id
Authorization: Bearer <JWT_TOKEN>
```

### Get Category by Slug

```bash
GET /categories/slug/technology
Authorization: Bearer <JWT_TOKEN>
```

### Create Category (Editor+)

```bash
POST /categories
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "name": "Technology",
  "slug": "technology",
  "description": "Articles about technology and programming"
}

Response: 201 Created
{
  "id": "uuid",
  "name": "Technology",
  "slug": "technology",
  "description": "Articles about technology and programming",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### Update Category (Editor+)

```bash
PUT /categories/:id
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "name": "Tech",
  "description": "Updated description"
}
```

### Delete Category (Admin only)

```bash
DELETE /categories/:id
Authorization: Bearer <JWT_TOKEN>

Response: 204 No Content
```

## Error Responses

### Validation Error (400)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title, slug, and content are required",
    "details": null
  }
}
```

### Unauthorized (401)

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired token",
    "details": null
  }
}
```

### Forbidden (403)

```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Access denied. Required roles: ADMIN, EDITOR",
    "details": null
  }
}
```

### Not Found (404)

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Page with id abc123 not found",
    "details": null
  }
}
```

### Conflict (409)

```json
{
  "error": {
    "code": "CONFLICT",
    "message": "Page with slug about-us already exists",
    "details": null
  }
}
```

## cURL Examples

### Authenticated Request

```bash
curl -X GET http://localhost:3000/pages \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Create Page

```bash
curl -X POST http://localhost:3000/pages \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "About Us",
    "slug": "about-us",
    "content": "Content here...",
    "published": true
  }'
```

### Update Article

```bash
curl -X PUT http://localhost:3000/articles/uuid \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "published": false
  }'
```

### Delete Category

```bash
curl -X DELETE http://localhost:3000/categories/uuid \
  -H "Authorization: Bearer <TOKEN>"
```

## JavaScript/TypeScript Client Example

```typescript
const API_BASE = 'http://localhost:3000';
const token = 'your-jwt-token';

// Get pages
const response = await fetch(`${API_BASE}/pages?page=1&limit=10`, {
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});
const data = await response.json();

// Create page
const createResponse = await fetch(`${API_BASE}/pages`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'New Page',
    slug: 'new-page',
    content: 'Content here...',
    published: true,
  }),
});
const newPage = await createResponse.json();
```
