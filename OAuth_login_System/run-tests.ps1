# Comprehensive Test Runner for CMS Backend
# This script runs all tests and provides detailed feedback

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CMS Backend - Comprehensive Test Suite" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check dependencies
Write-Host "[1/5] Checking dependencies..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    Write-Host "  ✗ Dependencies not installed" -ForegroundColor Red
    Write-Host "  → Running: npm install" -ForegroundColor Gray
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ✗ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "  ✓ Dependencies installed" -ForegroundColor Green
}

# Step 2: Generate Prisma Client
Write-Host "[2/5] Generating Prisma Client..." -ForegroundColor Yellow
npm run prisma:generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "  ✗ Failed to generate Prisma Client" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ Prisma Client generated" -ForegroundColor Green

# Step 3: Type checking
Write-Host "[3/5] Running TypeScript type check..." -ForegroundColor Yellow
npm run type-check
if ($LASTEXITCODE -ne 0) {
    Write-Host "  ✗ TypeScript errors found" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ TypeScript type check passed" -ForegroundColor Green

# Step 4: Check database configuration
Write-Host "[4/5] Checking database configuration..." -ForegroundColor Yellow
if ($env:TEST_DATABASE_URL) {
    Write-Host "  ✓ TEST_DATABASE_URL is set" -ForegroundColor Green
    $dbUrl = $env:TEST_DATABASE_URL
} elseif ($env:DATABASE_URL) {
    Write-Host "  ⚠ Using DATABASE_URL (consider using TEST_DATABASE_URL for tests)" -ForegroundColor Yellow
    $dbUrl = $env:DATABASE_URL
} else {
    Write-Host "  ✗ No database URL configured" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Please set TEST_DATABASE_URL:" -ForegroundColor Yellow
    Write-Host '    $env:TEST_DATABASE_URL = "postgresql://user:password@localhost:5432/cms_test?schema=public"' -ForegroundColor Gray
    Write-Host ""
    Write-Host "  Or set DATABASE_URL:" -ForegroundColor Yellow
    Write-Host '    $env:DATABASE_URL = "postgresql://user:password@localhost:5432/cms_test?schema=public"' -ForegroundColor Gray
    Write-Host ""
    Write-Host "  Skipping automated tests (database required)" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  You can still test the API manually:" -ForegroundColor Cyan
    Write-Host "    1. Start the server: npm run dev" -ForegroundColor Gray
    Write-Host "    2. Use the API_TESTING_GUIDE.md for cURL commands" -ForegroundColor Gray
    exit 0
}
Write-Host "  → Database: $($dbUrl -replace ':[^:@]+@', ':****@')" -ForegroundColor Gray

# Step 5: Run automated tests
Write-Host "[5/5] Running automated test suite..." -ForegroundColor Yellow
Write-Host ""

# Run unit tests
Write-Host "  → Running unit tests..." -ForegroundColor Gray
npm run test:unit
$unitExitCode = $LASTEXITCODE

# Run integration tests
Write-Host ""
Write-Host "  → Running integration tests..." -ForegroundColor Gray
npm run test:integration
$integrationExitCode = $LASTEXITCODE

# Run E2E tests
Write-Host ""
Write-Host "  → Running E2E tests..." -ForegroundColor Gray
npm run test:e2e
$e2eExitCode = $LASTEXITCODE

# Summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Test Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($unitExitCode -eq 0) {
    Write-Host "  ✓ Unit tests: PASSED" -ForegroundColor Green
} else {
    Write-Host "  ✗ Unit tests: FAILED" -ForegroundColor Red
}

if ($integrationExitCode -eq 0) {
    Write-Host "  ✓ Integration tests: PASSED" -ForegroundColor Green
} else {
    Write-Host "  ✗ Integration tests: FAILED" -ForegroundColor Red
}

if ($e2eExitCode -eq 0) {
    Write-Host "  ✓ E2E tests: PASSED" -ForegroundColor Green
} else {
    Write-Host "  ✗ E2E tests: FAILED" -ForegroundColor Red
}

$totalExitCode = $unitExitCode + $integrationExitCode + $e2eExitCode

if ($totalExitCode -eq 0) {
    Write-Host ""
    Write-Host "  🎉 All tests passed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Next steps:" -ForegroundColor Cyan
    Write-Host "    - Review API_TESTING_GUIDE.md for manual API testing" -ForegroundColor Gray
    Write-Host "    - Start server: npm run dev" -ForegroundColor Gray
    Write-Host "    - Test endpoints with cURL or Postman" -ForegroundColor Gray
} else {
    Write-Host ""
    Write-Host "  ⚠ Some tests failed. Review output above for details." -ForegroundColor Yellow
}

exit $totalExitCode
