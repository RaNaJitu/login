# Test Setup Guide

## Prerequisites

Before running tests, ensure you have:

1. **PostgreSQL Database** installed and running
2. **Test Database** created (separate from production)

## Environment Setup

### Option 1: Use TEST_DATABASE_URL (Recommended)

Create a separate test database and set the environment variable:

```bash
# Windows PowerShell
$env:TEST_DATABASE_URL = "postgresql://user:password@localhost:5432/cms_test?schema=public"

# Windows CMD
set TEST_DATABASE_URL=postgresql://user:password@localhost:5432/cms_test?schema=public

# Linux/Mac
export TEST_DATABASE_URL="postgresql://user:password@localhost:5432/cms_test?schema=public"
```

### Option 2: Use DATABASE_URL

If you don't set `TEST_DATABASE_URL`, tests will use `DATABASE_URL`:

```bash
# Windows PowerShell
$env:DATABASE_URL = "postgresql://user:password@localhost:5432/cms_test?schema=public"

# Windows CMD
set DATABASE_URL=postgresql://user:password@localhost:5432/cms_test?schema=public

# Linux/Mac
export DATABASE_URL="postgresql://user:password@localhost:5432/cms_test?schema=public"
```

## Database Setup

1. **Create test database**:

```sql
CREATE DATABASE cms_test;
```

2. **Run migrations** (if needed):

```bash
npm run prisma:migrate
```

Note: Tests will automatically reset the database between test suites, but migrations should be run first.

## Running Tests

### All Tests

```bash
npm test
```

### Unit Tests Only

```bash
npm run test:unit
```

### Integration Tests Only

```bash
npm run test:integration
```

### End-to-End Tests Only

```bash
npm run test:e2e
```

## Test Structure

- **Unit Tests** (`tests/unit/`): Test individual services and business logic
- **Integration Tests** (`tests/integration/`): Test API routes with real database
- **E2E Tests** (`tests/e2e/`): Test complete flows (auth → CRUD)

## Troubleshooting

### Database Connection Errors

- Verify PostgreSQL is running
- Check database credentials in connection string
- Ensure database exists
- Check network connectivity

### Test Failures

- Check that `TEST_DATABASE_URL` or `DATABASE_URL` is set correctly
- Verify database migrations have been run
- Check that test database is empty or can be reset

### Port Conflicts

- Ensure port 3000 is available for integration/E2E tests
- Change port in test configuration if needed
