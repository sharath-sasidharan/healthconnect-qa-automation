# Automation Framework Optimization Guide

This document describes the optimization features added to the HealthConnect automation framework.

## Table of Contents

1. [Test Fixtures](#test-fixtures)
2. [Parallel Execution Optimization](#parallel-execution-optimization)
3. [Custom Wait Utilities](#custom-wait-utilities)
4. [Error Handling and Logging](#error-handling-and-logging)
5. [Test Data Factories](#test-data-factories)
6. [Environment-Specific Configurations](#environment-specific-configurations)
7. [Test Tagging](#test-tagging)
8. [API Mocking](#api-mocking)

---

## Test Fixtures

### Authentication Fixtures

Reusable fixtures for login/setup operations to reduce code duplication.

**Location:** `fixtures/auth.fixtures.js`

**Usage Example:**

```javascript
const { test } = require('../fixtures/auth.fixtures');

test('Test with authenticated patient', async ({ authenticatedPatientPage }) => {
    // Page is already logged in as patient
    await authenticatedPatientPage.goto('/patient/dashboard');
    // Your test code here
});

test('Test with authenticated doctor', async ({ authenticatedDoctorPage }) => {
    // Page is already logged in as doctor
    await authenticatedDoctorPage.goto('/doctor/dashboard');
    // Your test code here
});
```

**Available Fixtures:**
- `authenticatedPatientPage` - Pre-authenticated patient session
- `authenticatedDoctorPage` - Pre-authenticated doctor session
- `loginPage` - Login page object

### Page Object Fixtures

Reusable fixtures for page objects.

**Location:** `fixtures/page.fixtures.js`

**Usage Example:**

```javascript
const { test } = require('../fixtures/page.fixtures');

test('Test with page fixtures', async ({ patientRegistrationPage }) => {
    await patientRegistrationPage.navigateToRegistration();
    // Your test code here
});
```

**Available Fixtures:**
- `patientRegistrationPage`
- `doctorRegistrationPage`
- `patientDashboardPage`
- `doctorDashboardPage`
- `doctorSearchPage`
- `bookAppointmentPage`
- `appointmentsPage`
- `paymentPage`
- `medicalRecordsPage`

---

## Parallel Execution Optimization

### Configuration

**Location:** `playwright.config.js`

The framework now uses optimized worker settings:
- **Local:** Uses 50% of CPU cores (`workers: '50%'`)
- **CI:** Uses 1 worker for stability (`workers: 1`)

### Benefits

- Faster test execution on local machines
- Better resource utilization
- Stable execution in CI environments

---

## Custom Wait Utilities

### Enhanced Wait Strategies

**Location:** `utils/waitUtils.js`

**Usage Example:**

```javascript
const WaitUtils = require('../utils/waitUtils');
const waitUtils = new WaitUtils(page);

// Wait for element to be clickable
await waitUtils.waitForClickable('button.submit');

// Wait for text to appear
await waitUtils.waitForText('Success message');

// Wait for element count
await waitUtils.waitForElementCount('.appointment-card', 5);

// Wait for API response
await waitUtils.waitForResponse(/\/api\/appointments/, 10000);

// Wait for network idle
await waitUtils.waitForNetworkIdle(5000);
```

**Available Methods:**
- `waitForElementReady()` - Wait for element to be visible and enabled
- `waitForClickable()` - Wait for element to be clickable
- `waitForText()` - Wait for text to appear
- `waitForElementCount()` - Wait for specific number of elements
- `waitForNetworkIdle()` - Wait for network to be idle
- `waitForResponse()` - Wait for API response
- `waitForElementToDisappear()` - Wait for element to disappear
- `waitForURL()` - Wait for URL to match pattern
- `waitForFormValidation()` - Wait for form validation to complete

---

## Error Handling and Logging

### Centralized Logging

**Location:** `utils/logger.js`

**Usage Example:**

```javascript
const logger = require('../utils/logger');

logger.info('Test started');
logger.error('Test failed', error);
logger.warn('Warning message', { data: 'value' });
logger.debug('Debug information');
logger.step(1, 'Navigate to login page');
```

**Log Levels:**
- `error` - Error messages
- `warn` - Warning messages
- `info` - Informational messages (default)
- `debug` - Debug messages

**Set Log Level:**
```bash
LOG_LEVEL=debug npm test
```

### Error Handler

**Location:** `utils/errorHandler.js`

**Usage Example:**

```javascript
const ErrorHandler = require('../utils/errorHandler');

// Handle errors with context
try {
    await someOperation();
} catch (error) {
    ErrorHandler.handleError(error, 'Test Context', { additionalInfo: 'value' });
}

// Retry with exponential backoff
await ErrorHandler.retry(
    async () => await flakyOperation(),
    3, // max retries
    1000, // initial delay
    'Operation Context'
);

// Validate test data
ErrorHandler.validateTestData(data, ['email', 'password', 'name']);
```

---

## Test Data Factories

### Dynamic Test Data Generation

**Location:** `utils/testDataFactory.js`

**Usage Example:**

```javascript
const testDataFactory = require('../utils/testDataFactory');

// Generate patient data
const patient = testDataFactory.generatePatient({
    email: 'custom@example.com', // Override specific field
    // Other fields auto-generated
});

// Generate doctor data
const doctor = testDataFactory.generateDoctor({
    specialty: 'Cardiology', // Override specific field
});

// Generate appointment data
const appointment = testDataFactory.generateAppointment({
    daysAhead: 7, // Appointment 7 days from now
});

// Generate payment card data
const cardData = testDataFactory.generateCardData({
    cardNumber: '4111111111111111', // Override specific field
});
```

**Note:** Install Faker.js for more realistic data:
```bash
npm install --save-dev @faker-js/faker
```

The factory automatically falls back to basic generators if Faker is not installed.

---

## Environment-Specific Configurations

### Environment Setup

**Location:** `config/environments.js`

**Usage:**

Set environment via environment variable:
```bash
TEST_ENV=staging npm test
NODE_ENV=production npm test
```

**Available Environments:**
- `development` - Local development
- `staging` - Staging environment
- `production` - Production environment
- `test` - Default test environment

**Configuration Options:**
- `baseURL` - Application base URL
- `timeout` - Test timeout
- `retries` - Number of retries
- `workers` - Number of parallel workers

---

## Test Tagging

### Tag-Based Test Execution

Tag your tests for selective execution:

**Usage Example:**

```javascript
const { test } = require('@playwright/test');

test('Critical login test @critical @smoke', async ({ page }) => {
    // This test will run with --grep @critical or --grep @smoke
});

test('Regression test @regression', async ({ page }) => {
    // This test will run with --grep @regression
});

test('Negative test @negative', async ({ page }) => {
    // This test will run with --grep @negative
});
```

**Run Tagged Tests:**

```bash
# Run smoke tests
npm run test:smoke

# Run regression tests
npm run test:regression

# Run critical tests
npm run test:critical

# Run sanity tests
npm run test:sanity

# Run negative tests
npm run test:negative

# Custom tag
npx playwright test --grep @payment
```

**Available Tags:**
- `@smoke` - Smoke tests
- `@regression` - Regression tests
- `@critical` - Critical path tests
- `@sanity` - Sanity tests
- `@negative` - Negative test cases
- `@positive` - Positive test cases

---

## API Mocking

### Mock API Responses

**Location:** `utils/apiMock.js`

**Usage Example:**

```javascript
const ApiMock = require('../utils/apiMock');
const apiMock = new ApiMock(page);

// Mock successful API response
await apiMock.mockResponse(
    /\/api\/appointments/,
    { success: true, id: 123 },
    200
);

// Mock API with delay
await apiMock.mockResponseWithDelay(
    /\/api\/doctors/,
    { doctors: [] },
    2000 // 2 second delay
);

// Mock API error
await apiMock.mockError(
    /\/api\/payment/,
    500,
    'Payment processing failed'
);

// Abort API call
await apiMock.abortRequest(/\/api\/analytics/);

// Wait for API call
const response = await apiMock.waitForApiCall(/\/api\/appointments/);

// Log network requests (for debugging)
await apiMock.logNetworkRequests(true);

// Clear all mocks
await apiMock.clearMocks();
```

**Benefits:**
- Faster test execution (no real API calls)
- More stable tests (no network dependencies)
- Test error scenarios easily
- Test loading states with delays

---

## Migration Guide

### Updating Existing Tests

1. **Use Fixtures Instead of Manual Setup:**
   ```javascript
   // Before
   test('Test', async ({ page }) => {
       const loginPage = new LoginPage(page);
       await loginPage.navigate('/login');
       await loginPage.login(email, password);
   });

   // After
   const { test } = require('../fixtures/auth.fixtures');
   test('Test', async ({ authenticatedPatientPage }) => {
       // Already logged in
   });
   ```

2. **Use Wait Utilities:**
   ```javascript
   // Before
   await page.waitForSelector('button', { timeout: 10000 });

   // After
   await waitUtils.waitForClickable('button');
   ```

3. **Add Logging:**
   ```javascript
   // Before
   console.log('Test started');

   // After
   logger.info('Test started');
   ```

4. **Use Test Data Factory:**
   ```javascript
   // Before
   const patient = {
       email: `test_${Date.now()}@test.com`,
       password: 'Test@123',
       // ... manual data
   };

   // After
   const patient = testDataFactory.generatePatient();
   ```

---

## Best Practices

1. **Always use fixtures for authentication** - Reduces code duplication
2. **Use custom wait utilities** - More reliable than hardcoded waits
3. **Add appropriate tags** - Enables selective test execution
4. **Use test data factories** - Generates unique, realistic data
5. **Log important steps** - Helps with debugging
6. **Mock external APIs** - Faster, more stable tests
7. **Use environment configs** - Easy switching between environments

---

## Troubleshooting

### Fixtures Not Working

Ensure you're importing from the correct fixture file:
```javascript
const { test } = require('../fixtures/auth.fixtures'); // Not @playwright/test
```

### Wait Utilities Timeout

Increase timeout or check selector:
```javascript
await waitUtils.waitForClickable('button', 20000); // Increase timeout
```

### Environment Not Loading

Check environment variable:
```bash
echo $TEST_ENV
```

### Tags Not Working

Ensure tags are in test description:
```javascript
test('Test name @smoke', async ({ page }) => {
    // Tag must be in description string
});
```

---

## Next Steps

1. Install Faker.js for better test data: `npm install --save-dev @faker-js/faker`
2. Install Winston for advanced logging: `npm install --save-dev winston`
3. Add more custom wait utilities as needed
4. Create additional fixtures for common test scenarios
5. Expand environment configurations for different test environments
