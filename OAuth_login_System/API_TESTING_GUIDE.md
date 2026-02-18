# CMS Backend API Testing Guide

**Complete cURL-based testing guide for Fastify + PostgreSQL CMS with OAuth 2.0, SAML SSO, and RBAC**

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Authentication Testing](#authentication-testing)
4. [Authorization Testing](#authorization-testing)
5. [Pages CRUD Testing](#pages-crud-testing)
6. [Articles CRUD Testing](#articles-crud-testing)
7. [Categories CRUD Testing](#categories-crud-testing)
8. [Users API Testing](#users-api-testing)
9. [Error Case Testing](#error-case-testing)
10. [Complete Flow Examples](#complete-flow-examples)

---

## Prerequisites

- Server running at `http://localhost:3000`
- cURL installed
- Database seeded with roles (ADMIN, EDITOR, VIEWER)
- OAuth 2.0 and SAML providers configured (or mocked for testing)

---

## Environment Setup

Set base URL and initialize token variables:

```bash
# Base URL
export BASE_URL="http://localhost:3000"

# Token variables (will be populated after authentication)
export ACCESS_TOKEN=""
export ADMIN_TOKEN=""
export EDITOR_TOKEN=""
export VIEWER_TOKEN=""

# Resource IDs (will be populated during testing)
export PAGE_ID=""
export ARTICLE_ID=""
export CATEGORY_ID=""
export USER_ID=""
```

---

## Authentication Testing

### OAuth 2.0 Login Flow

#### Step 1: Initiate OAuth Flow

Redirects user to OAuth provider. In production, this would redirect to the IdP.

```bash
# Initiate OAuth authentication
curl -X GET "${BASE_URL}/auth/oauth" \
  -v \
  -L

# Expected: 302 Redirect to OAuth provider
# Note: In a real scenario, user authenticates with IdP and is redirected back
```

#### Step 2: OAuth Callback (Simulate)

Simulates the OAuth callback with an authorization code. In production, the IdP redirects here.

```bash
# OAuth callback with authorization code
curl -X GET "${BASE_URL}/auth/oauth/callback?code=test-auth-code-123&state=optional-state" \
  -H "Content-Type: application/json" \
  -v

# Expected: 200 OK
# Response:
# {
#   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
#   "user": {
#     "id": "uuid",
#     "email": "user@example.com",
#     "role": "VIEWER"
#   }
# }

# Store token for subsequent requests
export ACCESS_TOKEN=$(curl -s -X GET "${BASE_URL}/auth/oauth/callback?code=test-auth-code-123" \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

echo "Access Token: $ACCESS_TOKEN"
```

#### Step 3: Get Current User

Verify token and get authenticated user details.

```bash
# Get current authenticated user
curl -X GET "${BASE_URL}/auth/me" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
# Response:
# {
#   "userId": "uuid",
#   "email": "user@example.com",
#   "role": "VIEWER"
# }
```

### SAML SSO Login Flow

#### Step 1: Initiate SAML Flow

Redirects user to SAML IdP.

```bash
# Initiate SAML authentication
curl -X GET "${BASE_URL}/auth/saml" \
  -v \
  -L

# Expected: 302 Redirect to SAML IdP
```

#### Step 2: SAML Callback (POST)

SAML IdP POSTs the assertion to this endpoint.

```bash
# SAML callback with SAMLResponse
curl -X POST "${BASE_URL}/auth/saml/callback" \
  -H "Content-Type: application/json" \
  -d '{
    "SAMLResponse": "base64-encoded-saml-assertion-here",
    "RelayState": "optional-relay-state"
  }' \
  -v

# Expected: 200 OK
# Response:
# {
#   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
#   "user": {
#     "id": "uuid",
#     "email": "saml-user@example.com",
#     "role": "VIEWER"
#   }
# }

# Store SAML token
export SAML_TOKEN=$(curl -s -X POST "${BASE_URL}/auth/saml/callback" \
  -H "Content-Type: application/json" \
  -d '{"SAMLResponse": "base64-encoded-saml-assertion-here"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

echo "SAML Token: $SAML_TOKEN"
```

---

## Authorization Testing

### Setup: Create Users with Different Roles

For testing, you'll need tokens for different roles. In production, users are created via SSO and assigned roles by admins.

**Note:** For testing purposes, you can manually create users in the database or use admin endpoints if available. For this guide, we'll assume you have tokens for each role.

### Test Viewer Role (Read-Only)

```bash
# Viewer can read pages
curl -X GET "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Viewer cannot create pages
curl -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Page",
    "slug": "test-page",
    "content": "Test content"
  }'

# Expected: 403 Forbidden
# Response:
# {
#   "error": {
#     "code": "FORBIDDEN",
#     "message": "Access denied. Required roles: ADMIN, EDITOR"
#   }
# }
```

### Test Editor Role (Create/Update Own Content)

```bash
# Editor can create pages
curl -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Editor Page",
    "slug": "editor-page",
    "content": "Content by editor",
    "published": false
  }'

# Expected: 201 Created

# Editor can update own pages
curl -X PUT "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title"
  }'

# Expected: 200 OK

# Editor cannot delete categories (Admin only)
curl -X DELETE "${BASE_URL}/categories/${CATEGORY_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}"

# Expected: 403 Forbidden
```

### Test Admin Role (Full Access)

```bash
# Admin can create pages
curl -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Admin Page",
    "slug": "admin-page",
    "content": "Content by admin",
    "published": true
  }'

# Expected: 201 Created

# Admin can delete categories
curl -X DELETE "${BASE_URL}/categories/${CATEGORY_ID}" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}"

# Expected: 204 No Content

# Admin can update any user's content
curl -X PUT "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated by Admin"
  }'

# Expected: 200 OK
```

---

## Pages CRUD Testing

### Create Page

**Required Role:** EDITOR or ADMIN

```bash
# Create a new page
curl -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Home Page",
    "slug": "home",
    "content": "Welcome to our CMS. This is the home page content.",
    "published": true
  }' \
  -v

# Expected: 201 Created
# Response:
# {
#   "id": "uuid",
#   "title": "Home Page",
#   "slug": "home",
#   "content": "Welcome to our CMS...",
#   "author": {
#     "id": "uuid",
#     "email": "editor@example.com",
#     "firstName": "Editor",
#     "lastName": "User"
#   },
#   "published": true,
#   "publishedAt": "2024-01-01T00:00:00Z",
#   "createdAt": "2024-01-01T00:00:00Z",
#   "updatedAt": "2024-01-01T00:00:00Z"
# }

# Store page ID
export PAGE_ID="uuid-from-response"
```

### Get Page by ID

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# Get page by ID
curl -X GET "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### Get Page by Slug

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# Get page by slug
curl -X GET "${BASE_URL}/pages/slug/home" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### List Pages with Pagination

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# List all pages (default pagination)
curl -X GET "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
# Response:
# {
#   "data": [...],
#   "pagination": {
#     "page": 1,
#     "limit": 10,
#     "total": 25,
#     "totalPages": 3,
#     "hasNext": true,
#     "hasPrev": false
#   }
# }

# List pages with pagination parameters
curl -X GET "${BASE_URL}/pages?page=2&limit=5&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Filter by published status
curl -X GET "${BASE_URL}/pages?published=true&page=1&limit=10" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Search pages
curl -X GET "${BASE_URL}/pages?search=home&page=1&limit=10" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### Update Page

**Required Role:** EDITOR (own content) or ADMIN (any content)

```bash
# Update page (partial update)
curl -X PUT "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Home Page",
    "content": "Updated content here",
    "published": false
  }'

# Expected: 200 OK
# Response: Updated page object

# Update only title
curl -X PUT "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Title"
  }'

# Expected: 200 OK
```

### Soft Delete Page

**Required Role:** EDITOR (own content) or ADMIN (any content)

```bash
# Soft delete page
curl -X DELETE "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}"

# Expected: 204 No Content

# Verify page is soft-deleted (should not appear in list)
curl -X GET "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
# The deleted page should not appear in the results
```

---

## Articles CRUD Testing

### Create Article

**Required Role:** EDITOR or ADMIN

```bash
# Create article without category
curl -X POST "${BASE_URL}/articles" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Getting Started with TypeScript",
    "slug": "getting-started-typescript",
    "content": "TypeScript is a typed superset of JavaScript that compiles to plain JavaScript...",
    "excerpt": "Learn the basics of TypeScript programming",
    "published": false
  }'

# Expected: 201 Created
# Store article ID
export ARTICLE_ID="uuid-from-response"

# Create article with category
curl -X POST "${BASE_URL}/articles" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Advanced Node.js Patterns",
    "slug": "advanced-nodejs-patterns",
    "content": "This article covers advanced patterns in Node.js development...",
    "excerpt": "Explore advanced Node.js development patterns",
    "categoryId": "'${CATEGORY_ID}'",
    "published": true
  }'

# Expected: 201 Created
```

### Get Article by ID

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# Get article by ID
curl -X GET "${BASE_URL}/articles/${ARTICLE_ID}" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### Get Article by Slug

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# Get article by slug
curl -X GET "${BASE_URL}/articles/slug/getting-started-typescript" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### List Articles with Filtering

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# List all articles
curl -X GET "${BASE_URL}/articles" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Filter by category
curl -X GET "${BASE_URL}/articles?categoryId=${CATEGORY_ID}&page=1&limit=10" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Filter by author
curl -X GET "${BASE_URL}/articles?authorId=${USER_ID}&page=1&limit=10" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Filter by published status
curl -X GET "${BASE_URL}/articles?published=true&page=1&limit=10" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Search articles
curl -X GET "${BASE_URL}/articles?search=typescript&page=1&limit=10" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Combined filters
curl -X GET "${BASE_URL}/articles?categoryId=${CATEGORY_ID}&published=true&search=node&page=1&limit=5&sortBy=createdAt&sortOrder=desc" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### Update Article

**Required Role:** EDITOR (own content) or ADMIN (any content)

```bash
# Update article content
curl -X PUT "${BASE_URL}/articles/${ARTICLE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Article Title",
    "content": "Updated article content...",
    "published": true
  }'

# Expected: 200 OK

# Change article category
curl -X PUT "${BASE_URL}/articles/${ARTICLE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "categoryId": "'${CATEGORY_ID}'"
  }'

# Expected: 200 OK

# Publish article
curl -X PUT "${BASE_URL}/articles/${ARTICLE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "published": true
  }'

# Expected: 200 OK
```

### Soft Delete Article

**Required Role:** EDITOR (own content) or ADMIN (any content)

```bash
# Soft delete article
curl -X DELETE "${BASE_URL}/articles/${ARTICLE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}"

# Expected: 204 No Content
```

---

## Categories CRUD Testing

### Create Category

**Required Role:** EDITOR or ADMIN

```bash
# Create category
curl -X POST "${BASE_URL}/categories" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Technology",
    "slug": "technology",
    "description": "Articles about technology and programming"
  }'

# Expected: 201 Created
# Response:
# {
#   "id": "uuid",
#   "name": "Technology",
#   "slug": "technology",
#   "description": "Articles about technology and programming",
#   "createdAt": "2024-01-01T00:00:00Z",
#   "updatedAt": "2024-01-01T00:00:00Z"
# }

# Store category ID
export CATEGORY_ID="uuid-from-response"
```

### Get Category by ID

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# Get category by ID
curl -X GET "${BASE_URL}/categories/${CATEGORY_ID}" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### Get Category by Slug

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# Get category by slug
curl -X GET "${BASE_URL}/categories/slug/technology" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### List Categories

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# List all categories
curl -X GET "${BASE_URL}/categories" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# List with pagination
curl -X GET "${BASE_URL}/categories?page=1&limit=10&sortBy=name&sortOrder=asc" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Search categories
curl -X GET "${BASE_URL}/categories?search=tech&page=1&limit=10" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### Update Category

**Required Role:** EDITOR or ADMIN

```bash
# Update category
curl -X PUT "${BASE_URL}/categories/${CATEGORY_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tech",
    "description": "Updated description for technology category"
  }'

# Expected: 200 OK
```

### Delete Category

**Required Role:** ADMIN only

```bash
# Delete category (Admin only)
curl -X DELETE "${BASE_URL}/categories/${CATEGORY_ID}" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}"

# Expected: 204 No Content

# Editor cannot delete categories
curl -X DELETE "${BASE_URL}/categories/${CATEGORY_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}"

# Expected: 403 Forbidden
```

---

## Users API Testing

### List Users

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# List all users
curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
# Response:
# {
#   "data": [
#     {
#       "id": "uuid",
#       "email": "user@example.com",
#       "firstName": "John",
#       "lastName": "Doe",
#       "role": {
#         "id": "uuid",
#         "name": "EDITOR",
#         "description": "Editor with content creation permissions"
#       },
#       "createdAt": "2024-01-01T00:00:00Z",
#       "updatedAt": "2024-01-01T00:00:00Z"
#     }
#   ],
#   "pagination": {
#     "page": 1,
#     "limit": 10,
#     "total": 50,
#     "totalPages": 5,
#     "hasNext": true,
#     "hasPrev": false
#   }
# }

# Filter by role
curl -X GET "${BASE_URL}/users?role=EDITOR&page=1&limit=10" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK

# Search users
curl -X GET "${BASE_URL}/users?search=john&page=1&limit=10" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

### Get User by ID

**Required Role:** VIEWER, EDITOR, or ADMIN

```bash
# Get user by ID
curl -X GET "${BASE_URL}/users/${USER_ID}" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 200 OK
```

---

## Error Case Testing

### Missing Authentication Token

```bash
# Request without token
curl -X GET "${BASE_URL}/pages" \
  -H "Content-Type: application/json" \
  -v

# Expected: 401 Unauthorized
# Response:
# {
#   "error": {
#     "code": "UNAUTHORIZED",
#     "message": "Invalid or expired token"
#   }
# }
```

### Invalid Token

```bash
# Request with invalid token
curl -X GET "${BASE_URL}/pages" \
  -H "Authorization: Bearer invalid-token-here" \
  -H "Content-Type: application/json"

# Expected: 401 Unauthorized
# Response:
# {
#   "error": {
#     "code": "UNAUTHORIZED",
#     "message": "Invalid or expired token"
#   }
# }
```

### Insufficient Permissions (403)

```bash
# Viewer trying to create page
curl -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test",
    "slug": "test",
    "content": "Content"
  }'

# Expected: 403 Forbidden
# Response:
# {
#   "error": {
#     "code": "FORBIDDEN",
#     "message": "Access denied. Required roles: ADMIN, EDITOR"
#   }
# }

# Editor trying to delete category
curl -X DELETE "${BASE_URL}/categories/${CATEGORY_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}"

# Expected: 403 Forbidden
# Response:
# {
#   "error": {
#     "code": "FORBIDDEN",
#     "message": "Only admins can delete categories"
#   }
# }
```

### Validation Errors (400)

```bash
# Missing required fields
curl -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Page"
  }'

# Expected: 400 Bad Request
# Response:
# {
#   "error": {
#     "code": "VALIDATION_ERROR",
#     "message": "Title, slug, and content are required"
#   }
# }

# Invalid data format
curl -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": 123,
    "slug": "test",
    "content": "Content"
  }'

# Expected: 400 Bad Request
```

### Resource Not Found (404)

```bash
# Get non-existent page
curl -X GET "${BASE_URL}/pages/00000000-0000-0000-0000-000000000000" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  -H "Content-Type: application/json"

# Expected: 404 Not Found
# Response:
# {
#   "error": {
#     "code": "NOT_FOUND",
#     "message": "Page with id 00000000-0000-0000-0000-000000000000 not found"
#   }
# }
```

### Conflict Errors (409)

```bash
# Duplicate slug
curl -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Another Page",
    "slug": "home",
    "content": "Content"
  }'

# Expected: 409 Conflict
# Response:
# {
#   "error": {
#     "code": "CONFLICT",
#     "message": "Page with slug home already exists"
#   }
# }
```

---

## Complete Flow Examples

### Flow 1: OAuth Login → Create Page → Update → Delete

```bash
# Step 1: Authenticate via OAuth
export ACCESS_TOKEN=$(curl -s -X GET "${BASE_URL}/auth/oauth/callback?code=test-code" \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# Step 2: Verify authentication
curl -X GET "${BASE_URL}/auth/me" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}"

# Step 3: Create page
export PAGE_ID=$(curl -s -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Page",
    "slug": "my-first-page",
    "content": "This is my first page content",
    "published": false
  }' | grep -o '"id":"[^"]*' | cut -d'"' -f4)

# Step 4: Read page
curl -X GET "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}"

# Step 5: Update page
curl -X PUT "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Page Title",
    "published": true
  }'

# Step 6: Delete page
curl -X DELETE "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}"

# Step 7: Verify deletion (page should not appear in list)
curl -X GET "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}"
```

### Flow 2: Create Category → Create Article → Assign Category → Publish

```bash
# Step 1: Create category
export CATEGORY_ID=$(curl -s -X POST "${BASE_URL}/categories" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Programming",
    "slug": "programming",
    "description": "Programming articles"
  }' | grep -o '"id":"[^"]*' | cut -d'"' -f4)

# Step 2: Create article with category
export ARTICLE_ID=$(curl -s -X POST "${BASE_URL}/articles" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Introduction to TypeScript",
    "slug": "intro-typescript",
    "content": "TypeScript is a powerful language...",
    "excerpt": "Learn TypeScript basics",
    "categoryId": "'${CATEGORY_ID}'",
    "published": false
  }' | grep -o '"id":"[^"]*' | cut -d'"' -f4)

# Step 3: Verify article has category
curl -X GET "${BASE_URL}/articles/${ARTICLE_ID}" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}"

# Step 4: Publish article
curl -X PUT "${BASE_URL}/articles/${ARTICLE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "published": true
  }'

# Step 5: List published articles in category
curl -X GET "${BASE_URL}/articles?categoryId=${CATEGORY_ID}&published=true" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}"
```

### Flow 3: Token Reuse Across Multiple Requests

```bash
# Authenticate once
export ACCESS_TOKEN=$(curl -s -X GET "${BASE_URL}/auth/oauth/callback?code=test-code" \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# Reuse token for multiple operations
curl -X GET "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}"

curl -X GET "${BASE_URL}/articles" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}"

curl -X GET "${BASE_URL}/categories" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}"

curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}"

# Token remains valid until expiration (default: 7 days)
```

### Flow 4: Soft Delete Verification

```bash
# Create page
export PAGE_ID=$(curl -s -X POST "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Page",
    "slug": "test-page",
    "content": "Content"
  }' | grep -o '"id":"[^"]*' | cut -d'"' -f4)

# Verify page exists in list
curl -X GET "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  | grep -q "${PAGE_ID}" && echo "Page found" || echo "Page not found"

# Soft delete page
curl -X DELETE "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${EDITOR_TOKEN}"

# Verify page no longer appears in list
curl -X GET "${BASE_URL}/pages" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}" \
  | grep -q "${PAGE_ID}" && echo "Page still found (ERROR)" || echo "Page correctly deleted"

# Attempt to get deleted page (should return 404)
curl -X GET "${BASE_URL}/pages/${PAGE_ID}" \
  -H "Authorization: Bearer ${VIEWER_TOKEN}"

# Expected: 404 Not Found
```

---

## Testing Checklist

Use this checklist to ensure comprehensive API testing:

### Authentication
- [ ] OAuth 2.0 login flow
- [ ] SAML SSO login flow
- [ ] Get current user (`/auth/me`)
- [ ] Token validation
- [ ] Token expiration handling

### Authorization
- [ ] Viewer role read access
- [ ] Viewer role write restrictions
- [ ] Editor role create/update access
- [ ] Editor role ownership rules
- [ ] Admin role full access
- [ ] Category delete (Admin only)

### Pages
- [ ] Create page
- [ ] Get page by ID
- [ ] Get page by slug
- [ ] List pages (pagination)
- [ ] Filter by published status
- [ ] Search pages
- [ ] Update page
- [ ] Soft delete page
- [ ] Verify soft delete exclusion

### Articles
- [ ] Create article
- [ ] Create article with category
- [ ] Get article by ID
- [ ] Get article by slug
- [ ] List articles (pagination)
- [ ] Filter by category
- [ ] Filter by author
- [ ] Filter by published status
- [ ] Search articles
- [ ] Update article
- [ ] Publish/unpublish article
- [ ] Soft delete article

### Categories
- [ ] Create category
- [ ] Get category by ID
- [ ] Get category by slug
- [ ] List categories
- [ ] Search categories
- [ ] Update category
- [ ] Delete category (Admin only)

### Users
- [ ] List users
- [ ] Filter by role
- [ ] Search users
- [ ] Get user by ID

### Error Handling
- [ ] Missing token (401)
- [ ] Invalid token (401)
- [ ] Insufficient permissions (403)
- [ ] Validation errors (400)
- [ ] Resource not found (404)
- [ ] Conflict errors (409)

---

## Tips for Effective Testing

1. **Use Environment Variables**: Store tokens and IDs in variables for reuse across commands.

2. **Check Response Codes**: Always verify HTTP status codes match expectations.

3. **Validate Response Structure**: Check that JSON responses contain expected fields.

4. **Test Edge Cases**: Include boundary conditions (empty lists, max pagination, etc.).

5. **Verify Soft Deletes**: Confirm deleted resources don't appear in list endpoints.

6. **Test Ownership Rules**: Verify editors can only modify their own content (unless admin).

7. **Use Verbose Mode**: Add `-v` flag to see full request/response headers when debugging.

8. **Save Responses**: Use `-o` flag to save responses for analysis:
   ```bash
   curl -X GET "${BASE_URL}/pages" \
     -H "Authorization: Bearer ${ACCESS_TOKEN}" \
     -o response.json
   ```

9. **Test in Sequence**: Some operations depend on previous ones (e.g., create before update).

10. **Clean Up**: Delete test resources after testing to keep database clean.

---

## Troubleshooting

### Common Issues

**401 Unauthorized**
- Check token is correctly set in environment variable
- Verify token hasn't expired
- Ensure `Authorization: Bearer` header format is correct

**403 Forbidden**
- Verify user has correct role for the operation
- Check ownership rules (editors can only modify own content)

**404 Not Found**
- Verify resource ID is correct
- Check if resource was soft-deleted
- Ensure resource exists in database

**409 Conflict**
- Check for duplicate slugs/names
- Verify unique constraints in database

**Connection Refused**
- Ensure server is running on `http://localhost:3000`
- Check firewall settings
- Verify network connectivity

---

## Conclusion

This guide provides comprehensive cURL-based testing for all CMS backend APIs. Use these commands to:

- Verify authentication flows
- Test authorization rules
- Validate CRUD operations
- Check error handling
- Ensure data consistency

For automated testing, consider integrating these commands into CI/CD pipelines or test automation frameworks.

---

**Last Updated:** 2024-01-01  
**API Version:** 1.0.0  
**Server:** Fastify + PostgreSQL
