# Quick Environment Variables Reference

## Minimum Required Variables

For the application to run, you need at minimum:

```bash
# 1. Database (REQUIRED)
DATABASE_URL="postgresql://user:password@localhost:5432/cms_db?schema=public"

# 2. JWT Secret (REQUIRED)
JWT_SECRET="your-secret-key-minimum-32-characters-long"
```

## Complete .env File Template

Copy this to your `.env` file and fill in your values:

```bash
# ============================================
# REQUIRED - Database
# ============================================
DATABASE_URL="postgresql://user:password@localhost:5432/cms_db?schema=public"

# ============================================
# REQUIRED - JWT Authentication
# ============================================
JWT_SECRET="generate-with-openssl-rand-base64-32"
JWT_EXPIRES_IN="7d"

# ============================================
# OPTIONAL - OAuth 2.0 (if using OAuth)
# ============================================
OAUTH_CLIENT_ID="your-client-id"
OAUTH_CLIENT_SECRET="your-client-secret"
OAUTH_AUTHORIZATION_URL="https://provider.com/authorize"
OAUTH_TOKEN_URL="https://provider.com/token"
OAUTH_USERINFO_URL="https://provider.com/userinfo"
OAUTH_CALLBACK_URL="http://localhost:3000/auth/oauth/callback"

# ============================================
# OPTIONAL - SAML SSO (if using SAML)
# ============================================
SAML_ENTRY_POINT="https://idp.com/sso"
SAML_ISSUER="cms-backend"
SAML_CALLBACK_URL="http://localhost:3000/auth/saml/callback"
SAML_CERT="-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"

# ============================================
# OPTIONAL - Server Settings
# ============================================
PORT=3000
HOST=0.0.0.0
NODE_ENV=development
LOG_LEVEL=debug
CORS_ORIGIN=""
```

## Quick Setup Steps

1. **Create `.env` file:**
   ```bash
   cp .env.example .env
   ```

2. **Generate JWT Secret:**
   ```bash
   # Windows PowerShell
   [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
   
   # Or use OpenSSL
   openssl rand -base64 32
   ```

3. **Set Database URL:**
   - Create PostgreSQL database
   - Format: `postgresql://username:password@host:port/database?schema=public`

4. **Configure OAuth/SAML (if needed):**
   - Get credentials from your Identity Provider
   - Register callback URLs with your provider

## Variable Descriptions

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `DATABASE_URL` | ✅ Yes | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/cms_db` |
| `JWT_SECRET` | ✅ Yes | Secret for signing JWT tokens | `openssl rand -base64 32` |
| `JWT_EXPIRES_IN` | ❌ No | Token expiration (default: 7d) | `7d`, `1h`, `30d` |
| `OAUTH_*` | ❌ No | OAuth 2.0 config (if using OAuth) | See OAuth provider docs |
| `SAML_*` | ❌ No | SAML config (if using SAML) | See SAML IdP docs |
| `PORT` | ❌ No | Server port (default: 3000) | `3000` |
| `HOST` | ❌ No | Server host (default: 0.0.0.0) | `0.0.0.0` |
| `NODE_ENV` | ❌ No | Environment (default: development) | `development`, `production` |
| `LOG_LEVEL` | ❌ No | Log level (default: debug/info) | `debug`, `info`, `warn` |
| `CORS_ORIGIN` | ❌ No | Allowed origins (default: all) | `http://localhost:3000` |

## For Testing

If running tests, you can also set:

```bash
TEST_DATABASE_URL="postgresql://user:password@localhost:5432/cms_test?schema=public"
```

## Security Notes

⚠️ **IMPORTANT:**
- Never commit `.env` to git
- Use strong, random `JWT_SECRET` (32+ characters)
- Use different secrets for dev/prod
- In production, use `https://` for callback URLs
- Restrict `CORS_ORIGIN` in production

## Need More Details?

See `ENV_SETUP_GUIDE.md` for comprehensive documentation on each variable.
