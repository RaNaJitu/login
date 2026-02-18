# Environment Variables Setup Guide

This guide explains all environment variables needed for the CMS backend.

## Quick Start

1. **Copy the example file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` and fill in your values** (see sections below)

3. **Never commit `.env` to git** (it's already in `.gitignore`)

---

## Required Variables

### Database

#### `DATABASE_URL` ⚠️ **REQUIRED**
PostgreSQL connection string.

**Format:**
```
postgresql://username:password@host:port/database?schema=public
```

**Examples:**
```bash
# Local development
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/cms_db?schema=public"

# Remote database
DATABASE_URL="postgresql://user:pass@db.example.com:5432/cms_prod?schema=public"

# With SSL
DATABASE_URL="postgresql://user:pass@host:5432/db?schema=public&sslmode=require"
```

**How to get:**
- Create a PostgreSQL database
- Get credentials from your database admin or hosting provider
- Format the connection string as shown above

---

### JWT Authentication

#### `JWT_SECRET` ⚠️ **REQUIRED**
Secret key for signing JWT tokens. **Must be strong and random!**

**Generate a secure secret:**
```bash
# Using OpenSSL
openssl rand -base64 32

# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Example:**
```bash
JWT_SECRET="a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6"
```

**⚠️ Security Notes:**
- Minimum 32 characters recommended
- Use different secrets for development and production
- Never share or commit this value
- Rotate periodically in production

#### `JWT_EXPIRES_IN` (Optional)
Token expiration time. Default: `7d`

**Examples:**
```bash
JWT_EXPIRES_IN="1h"    # 1 hour
JWT_EXPIRES_IN="7d"    # 7 days (default)
JWT_EXPIRES_IN="30d"   # 30 days
JWT_EXPIRES_IN="1y"    # 1 year
```

---

## OAuth 2.0 Configuration

**Required if using OAuth 2.0 authentication**

### `OAUTH_CLIENT_ID` ⚠️ **Required for OAuth**
Client ID from your OAuth provider (Google, Microsoft, Okta, etc.)

**Example:**
```bash
OAUTH_CLIENT_ID="123456789-abcdefghijklmnop.apps.googleusercontent.com"
```

### `OAUTH_CLIENT_SECRET` ⚠️ **Required for OAuth**
Client secret from your OAuth provider

**Example:**
```bash
OAUTH_CLIENT_SECRET="GOCSPX-abcdefghijklmnopqrstuvwxyz"
```

### `OAUTH_AUTHORIZATION_URL` ⚠️ **Required for OAuth**
URL where users are redirected to authenticate

**Examples:**
```bash
# Google
OAUTH_AUTHORIZATION_URL="https://accounts.google.com/o/oauth2/v2/auth"

# Microsoft
OAUTH_AUTHORIZATION_URL="https://login.microsoftonline.com/{tenant}/oauth2/v2.0/authorize"

# Okta
OAUTH_AUTHORIZATION_URL="https://your-domain.okta.com/oauth2/v1/authorize"
```

### `OAUTH_TOKEN_URL` ⚠️ **Required for OAuth**
URL for exchanging authorization code for access token

**Examples:**
```bash
# Google
OAUTH_TOKEN_URL="https://oauth2.googleapis.com/token"

# Microsoft
OAUTH_TOKEN_URL="https://login.microsoftonline.com/{tenant}/oauth2/v2.0/token"

# Okta
OAUTH_TOKEN_URL="https://your-domain.okta.com/oauth2/v1/token"
```

### `OAUTH_USERINFO_URL` ⚠️ **Required for OAuth**
URL for fetching user profile information

**Examples:**
```bash
# Google
OAUTH_USERINFO_URL="https://www.googleapis.com/oauth2/v2/userinfo"

# Microsoft
OAUTH_USERINFO_URL="https://graph.microsoft.com/oidc/userinfo"

# Okta
OAUTH_USERINFO_URL="https://your-domain.okta.com/oauth2/v1/userinfo"
```

### `OAUTH_CALLBACK_URL` ⚠️ **Required for OAuth**
Callback URL registered with your OAuth provider

**Format:**
```
http://localhost:3000/auth/oauth/callback  # Development
https://yourdomain.com/auth/oauth/callback  # Production
```

**⚠️ Important:**
- Must match exactly what's registered with your OAuth provider
- Use `http://` for local development, `https://` for production
- Include the full path: `/auth/oauth/callback`

---

## SAML SSO Configuration

**Required if using SAML authentication**

### `SAML_ENTRY_POINT` ⚠️ **Required for SAML**
SAML Identity Provider SSO URL

**Example:**
```bash
SAML_ENTRY_POINT="https://idp.example.com/sso"
```

### `SAML_ISSUER` (Optional)
Your application identifier. Default: `cms-backend`

**Example:**
```bash
SAML_ISSUER="cms-backend"
```

**⚠️ Important:**
- Must match what's registered with your SAML IdP
- Usually your application's entity ID

### `SAML_CALLBACK_URL` ⚠️ **Required for SAML**
Assertion Consumer Service (ACS) URL

**Format:**
```
http://localhost:3000/auth/saml/callback  # Development
https://yourdomain.com/auth/saml/callback  # Production
```

**⚠️ Important:**
- Must match exactly what's registered with your SAML IdP
- Use `http://` for local development, `https://` for production

### `SAML_CERT` ⚠️ **Required for SAML**
SAML IdP's public certificate for signature validation

**Format:**
```bash
SAML_CERT="-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIJAKL...
...certificate content...
...-----END CERTIFICATE-----"
```

**How to get:**
- Download from your SAML IdP's metadata
- Usually found in IdP metadata XML or provided by admin
- Must include `-----BEGIN CERTIFICATE-----` and `-----END CERTIFICATE-----` lines

**Example:**
```bash
SAML_CERT="-----BEGIN CERTIFICATE-----\nMIIDXTCCAkWgAwIBAgIJAKL...\n-----END CERTIFICATE-----"
```

**Note:** Use `\n` for newlines in the .env file, or paste the full certificate on multiple lines.

---

## Server Configuration

### `PORT` (Optional)
Server port. Default: `3000`

**Example:**
```bash
PORT=3000
```

### `HOST` (Optional)
Server host. Default: `0.0.0.0` (all interfaces)

**Examples:**
```bash
HOST=0.0.0.0        # Listen on all interfaces (default)
HOST=localhost      # Listen only on localhost
HOST=127.0.0.1      # Listen only on localhost (IP)
```

### `NODE_ENV` (Optional)
Node environment. Default: `development`

**Values:**
```bash
NODE_ENV=development  # Development mode (verbose logging)
NODE_ENV=production   # Production mode (optimized)
NODE_ENV=test         # Test mode (used by Jest)
```

### `LOG_LEVEL` (Optional)
Logging level. Default: `debug` (development) or `info` (production)

**Values (from most to least verbose):**
```bash
LOG_LEVEL=trace   # Most verbose
LOG_LEVEL=debug   # Debug information
LOG_LEVEL=info    # Informational messages
LOG_LEVEL=warn    # Warnings only
LOG_LEVEL=error   # Errors only
LOG_LEVEL=fatal   # Fatal errors only
```

---

## Testing Configuration

### `TEST_DATABASE_URL` (Optional)
Separate database for running tests

**Example:**
```bash
TEST_DATABASE_URL="postgresql://user:password@localhost:5432/cms_test?schema=public"
```

**⚠️ Important:**
- Use a separate test database (not production!)
- Tests will reset this database
- If not set, uses `DATABASE_URL`

---

## CORS Configuration

### `CORS_ORIGIN` (Optional)
Allowed origins for CORS. Default: `true` (allows all)

**Examples:**
```bash
# Allow all origins (development only!)
CORS_ORIGIN=""

# Allow specific origins
CORS_ORIGIN="http://localhost:3000,https://yourdomain.com"

# Single origin
CORS_ORIGIN="https://yourdomain.com"
```

**⚠️ Security:**
- In production, specify exact origins
- Never use `*` or allow all in production
- Use comma-separated list for multiple origins

---

## Complete Example

Here's a complete `.env` file example for local development:

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cms_db?schema=public"

# JWT
JWT_SECRET="dev-secret-key-change-in-production-32-chars-minimum"
JWT_EXPIRES_IN="7d"

# OAuth 2.0 (Google example)
OAUTH_CLIENT_ID="123456789-abc.apps.googleusercontent.com"
OAUTH_CLIENT_SECRET="GOCSPX-xyz123"
OAUTH_AUTHORIZATION_URL="https://accounts.google.com/o/oauth2/v2/auth"
OAUTH_TOKEN_URL="https://oauth2.googleapis.com/token"
OAUTH_USERINFO_URL="https://www.googleapis.com/oauth2/v2/userinfo"
OAUTH_CALLBACK_URL="http://localhost:3000/auth/oauth/callback"

# SAML (example)
SAML_ENTRY_POINT="https://idp.example.com/sso"
SAML_ISSUER="cms-backend"
SAML_CALLBACK_URL="http://localhost:3000/auth/saml/callback"
SAML_CERT="-----BEGIN CERTIFICATE-----\nMIIDXTCC...\n-----END CERTIFICATE-----"

# Server
PORT=3000
HOST=0.0.0.0
NODE_ENV=development
LOG_LEVEL=debug

# CORS
CORS_ORIGIN="http://localhost:3000"
```

---

## Production Checklist

Before deploying to production:

- [ ] Use strong, random `JWT_SECRET` (32+ characters)
- [ ] Set `NODE_ENV=production`
- [ ] Use `https://` URLs for OAuth/SAML callbacks
- [ ] Restrict `CORS_ORIGIN` to specific domains
- [ ] Use secure database connection (SSL)
- [ ] Set appropriate `LOG_LEVEL` (usually `info`)
- [ ] Never commit `.env` to version control
- [ ] Use environment-specific secrets
- [ ] Enable SSL/TLS for database connections
- [ ] Review all OAuth/SAML URLs and certificates

---

## Troubleshooting

### "Environment variable not found: DATABASE_URL"
- Ensure `.env` file exists in project root
- Check variable name spelling (case-sensitive)
- Verify `.env` file is not in `.gitignore` exclusion

### "JWT_SECRET is too weak"
- Generate a new secret with `openssl rand -base64 32`
- Ensure it's at least 32 characters

### "OAuth callback mismatch"
- Verify `OAUTH_CALLBACK_URL` matches exactly what's registered with provider
- Check for `http://` vs `https://` mismatch
- Ensure port number is correct

### "SAML certificate invalid"
- Verify certificate includes BEGIN and END lines
- Check for proper newline characters (`\n`)
- Ensure certificate is from the correct IdP

---

## Security Best Practices

1. **Never commit `.env` files** - Already in `.gitignore`
2. **Use different secrets** for development and production
3. **Rotate secrets periodically** in production
4. **Use environment variables** in CI/CD, not hardcoded values
5. **Restrict CORS** to specific origins in production
6. **Use SSL/TLS** for all external connections
7. **Store secrets securely** - Consider using secret management services (AWS Secrets Manager, Azure Key Vault, etc.)

---

**Need help?** Check the main README.md or API_TESTING_GUIDE.md for more information.
