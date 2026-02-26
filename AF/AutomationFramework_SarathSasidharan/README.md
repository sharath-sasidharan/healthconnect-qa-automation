# HealthConnect Test Automation Framework

## 🚀 Quick Start

### Run All Tests
```bash
npm test
```

### View Allure Report (Recommended)
```bash
# After running tests, generate and view Allure report
allure serve allure-results
```

### View Playwright HTML Report
```bash
npm run report
```

**See [Section 7: Test Reports](#7-test-reports) for detailed reporting instructions.**

---

## 📋 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Prerequisites](#2-prerequisites)
3. [Installation](#3-installation)
4. [Project Structure](#4-project-structure)
5. [Configuration](#5-configuration)
6. [Running Tests](#6-running-tests)
7. [Test Reports](#7-test-reports)
8. [Page Object Model](#8-page-object-model)
9. [Test Data Management](#9-test-data-management)
10. [Best Practices](#10-best-practices)
11. [Troubleshooting](#11-troubleshooting)
12. [CI/CD Integration](#12-cicd-integration)
13. [Contributing](#13-contributing)
14. [License](#14-license)

---

## 1. Project Overview

This is a comprehensive test automation framework for **HealthConnect**, a telemedicine platform that enables patients to connect with healthcare providers, book appointments, manage medical records, and process payments online.

### Key Features

- **Page Object Model (POM)** design pattern for maintainable code
- **Playwright** automation framework for reliable cross-browser testing
- **JavaScript/Node.js** for test script development
- **Comprehensive test coverage** with **35 automated sanity test cases** covering all critical user journeys
- **Cross-browser support** (Chrome, Firefox, Safari/WebKit)
- **Multiple reporting formats:** HTML, JSON, JUnit XML, and **Allure Reports**
- **Screenshot and video capture** on test failures
- **Optimized parallel execution** with 4 workers for faster execution
- **Test fixtures** for reusable authentication and page setup
- **Custom wait utilities** with explicit waits (no hard-coded delays)
- **Centralized logging** with configurable log levels
- **Test data factories** for dynamic, realistic test data generation
- **Environment-specific configurations** for dev/staging/prod
- **Test tagging** for selective test execution (@smoke, @regression, @critical)
- **API mocking** utilities for faster, more stable tests

### Test Coverage

This framework automates **all 35 sanity test cases** from the Sanity Test Suite, covering:

- ✅ **Patient Registration** (5 tests)
- ✅ **Doctor Registration** (5 tests)
- ✅ **Login** (4 tests)
- ✅ **Doctor Search** (4 tests)
- ✅ **Appointment Booking** (6 tests)
- ✅ **View Appointments** (3 tests)
- ✅ **Payment Processing** (5 tests)
- ✅ **Medical Records** (3 tests)

**Total:** 35 automated test cases - All tests are independent and can run in any order.

### Application Under Test

- **URL:** http://18.142.250.249:5000/
- **Environment:** Test/Staging
- **User Types:** Patients and Doctors

---

## 2. Prerequisites

Before setting up the automation framework, ensure you have the following installed:

### Required Software

| Software | Version | Purpose |
|----------|---------|---------|
| **Node.js** | 16.0.0 or higher | JavaScript runtime |
| **npm** | 8.0.0 or higher | Package manager |
| **Git** | Latest | Version control |
| **VS Code / Cursor** | Latest | Code editor (recommended) |

### System Requirements

- **Operating System:** Windows 10/11, macOS, or Linux
- **RAM:** Minimum 4GB (8GB recommended)
- **Disk Space:** Minimum 500MB free space
- **Internet Connection:** Required for downloading dependencies and running tests

### Verify Installation

```bash
# Check Node.js version
node --version
# Should output: v16.x.x or higher

# Check npm version
npm --version
# Should output: 8.x.x or higher

# Check Git version
git --version
# Should output: git version 2.x.x or higher
```

---

## 3. Installation

Follow these steps to set up the automation framework:

### Step 1: Extract the Framework

If you received the framework as a ZIP file:

```bash
# Extract the ZIP file
# Windows: Right-click → Extract All
# Linux/Mac: unzip AutomationFramework_SarathSasidharan.zip
cd 03_Automation  # or the extracted folder name
```

### Step 2: Install Dependencies

```bash
# Install Node.js dependencies
npm install
```

This will install all required packages including:
- Playwright (@playwright/test)
- Allure Reporter (allure-playwright)
- Faker.js for test data generation
- Winston for logging

### Step 3: Install Playwright Browsers

```bash
# Install all Playwright browsers (Chrome, Firefox, Safari/WebKit)
npx playwright install

# Or install specific browser
npx playwright install chromium
npx playwright install firefox
npx playwright install webkit
```

**Note:** This step is required before running tests. The browsers are downloaded automatically.

### Step 4: Verify Installation

```bash
# Run a simple test to verify setup
npm test -- tests/auth/login.spec.js --project=chromium
```

If the test runs successfully, your installation is complete!

---

## 4. Project Structure

```
03_Automation/
├── tests/                          # Test specifications (35 test cases)
│   ├── auth/                      # Authentication tests (4 tests)
│   │   └── login.spec.js
│   ├── patient/                   # Patient-related tests (5 tests)
│   │   └── patientRegistration.spec.js
│   ├── doctor/                    # Doctor-related tests (5 tests)
│   │   └── doctorRegistration.spec.js
│   ├── search/                    # Search functionality tests (4 tests)
│   │   └── doctorSearch.spec.js
│   ├── appointment/               # Appointment tests (9 tests)
│   │   ├── bookAppointment.spec.js (6 tests)
│   │   └── viewAppointments.spec.js (3 tests)
│   ├── payment/                   # Payment tests (5 tests)
│   │   └── paymentProcessing.spec.js
│   └── records/                   # Medical records tests (3 tests)
│       └── medicalRecords.spec.js
├── pages/                         # Page Object Model classes (12 pages)
│   ├── BasePage.js               # Base page class with common methods
│   ├── LoginPage.js
│   ├── PatientRegistrationPage.js
│   ├── DoctorRegistrationPage.js
│   ├── PatientDashboardPage.js
│   ├── DoctorDashboardPage.js
│   ├── DoctorSearchPage.js
│   ├── DoctorProfilePage.js
│   ├── BookAppointmentPage.js
│   ├── MyAppointmentsPage.js
│   ├── PaymentPage.js
│   └── MedicalRecordsPage.js
├── fixtures/                       # Test fixtures for reusable setup
│   ├── auth.fixtures.js          # Authentication fixtures
│   └── page.fixtures.js          # Page object fixtures
├── test-data/                     # Test data files (JSON format)
│   ├── patients.json             # Patient test data
│   ├── doctors.json              # Doctor test data
│   ├── appointments.json          # Appointment test data
│   └── testConfig.json            # Test configuration & credentials
├── utils/                         # Utility functions (9 utilities)
│   ├── helpers.js                # Helper functions
│   ├── dateUtils.js              # Date utility functions
│   ├── randomDataGenerator.js    # Random data generation
│   ├── validators.js             # Validation functions
│   ├── waitUtils.js              # Custom wait utilities (explicit waits)
│   ├── logger.js                 # Centralized logging
│   ├── errorHandler.js           # Error handling utilities
│   ├── testDataFactory.js        # Test data factory
│   └── apiMock.js                # API mocking utilities
├── config/                        # Configuration files
│   ├── playwright.config.js      # Playwright configuration (root level)
│   └── environments.js           # Environment-specific configuration
├── docs/                          # Additional documentation
│   └── OPTIMIZATION_GUIDE.md     # Framework optimization guide
├── reports/                       # Test reports (auto-generated)
│   ├── html-report/              # Playwright HTML reports
│   ├── test-results.json         # JSON test results
│   └── junit-results.xml         # JUnit XML results
├── allure-results/                # Allure test results (raw data)
├── allure-report/                 # Allure HTML report (generated)
├── screenshots/                   # Screenshots on failure (auto-generated)
├── videos/                        # Video recordings on failure (auto-generated)
├── test-results/                  # Playwright test results (auto-generated)
├── playwright.config.js           # Main Playwright configuration
├── package.json                   # Node.js package configuration
├── package-lock.json              # Dependency lock file
└── README.md                      # This file
```

---

## 5. Configuration

### 5.1 Playwright Configuration

The main configuration file is `playwright.config.js` (root level). Key settings:

```javascript
{
  testDir: './tests',              // Test directory
  timeout: 60000,                  // Test timeout (60 seconds) - optimized for slower operations
  baseURL: 'http://18.142.250.249:5000',  // Application URL
  headless: false,                 // Run in headed mode (browser visible)
  workers: 4,                      // Parallel execution with 4 workers
  actionTimeout: 20000,            // Action timeout (20 seconds)
  navigationTimeout: 40000,        // Navigation timeout (40 seconds)
  screenshot: 'only-on-failure',   // Take screenshots on failure
  video: 'retain-on-failure',      // Record video on failure
  reporter: [
    ['html', { outputFolder: 'reports/html-report' }],
    ['json', { outputFile: 'reports/test-results.json' }],
    ['allure-playwright', { outputFolder: 'allure-results' }],  // Allure reporting
    ['list']
  ]
}
```

**Key Optimizations:**
- ✅ **No hard-coded waits** - All waits are explicit (waitForLoadState, waitForSelector, etc.)
- ✅ **Increased timeouts** - 60s test timeout, 20s action timeout, 40s navigation timeout
- ✅ **Parallel execution** - 4 workers for faster test execution
- ✅ **Cross-browser support** - Chrome, Firefox, Safari/WebKit configured

### 5.2 Environment Configuration

Edit `config/environments.js` to configure different environments:

```javascript
const environments = {
  dev: {
    baseURL: 'http://18.142.250.249:5000',
  },
  staging: {
    baseURL: 'http://staging.example.com',
  },
  production: {
    baseURL: 'http://production.example.com',
  },
};
```

### 5.3 Test Data Configuration

Edit `test-data/testConfig.json` to update test credentials and configuration:

```json
{
  "credentials": {
    "patient": {
      "email": "john.doe@example.com",
      "password": "password123"
    },
    "doctor": {
      "email": "sarah.smith@healthcare.com",
      "password": "Test@123"
    }
  }
}
```

---

## 6. Running Tests

### 6.1 Run All Tests

```bash
# Run all tests in headless mode
npm test

# Run all tests in headed mode (see browser)
npm run test:headed

# Run all tests with UI mode (interactive)
npm run test:ui
```

### 6.2 Run Tests by Module

```bash
# Run authentication tests only
npm run test:auth

# Run patient-related tests
npm run test:patient

# Run doctor-related tests
npm run test:doctor

# Run search tests
npm run test:search

# Run appointment tests
npm run test:appointment

# Run payment tests
npm run test:payment

# Run medical records tests
npm run test:records
```

### 6.3 Run Tests by Browser

```bash
# Run tests on Chrome
npm run test:chrome

# Run tests on Firefox
npm run test:firefox

# Run tests on Safari
npm run test:safari
```

### 6.4 Run Specific Test File

```bash
# Run a specific test file
npx playwright test tests/auth/login.spec.js

# Run a specific test with specific browser
npx playwright test tests/auth/login.spec.js --project=chromium
```

### 6.5 Run Tests in Debug Mode

```bash
# Run tests in debug mode (opens Playwright Inspector)
npm run test:debug

# Or use Playwright UI mode
npx playwright test --ui
```

### 6.6 Run Tests with Specific Options

```bash
# Run tests with specific timeout
npx playwright test --timeout=60000

# Run tests in headed mode
npx playwright test --headed

# Run tests with specific workers (parallel execution)
npx playwright test --workers=2

# Run tests with retries
npx playwright test --retries=2
```

---

## 7. Test Reports

This framework generates multiple types of reports for comprehensive test result analysis.

### 7.1 Allure Report (Recommended) ⭐

**Allure** provides the most detailed and interactive test reports with step-by-step execution details, attachments, and beautiful visualizations.

#### Step 1: Run Tests

```bash
# Run all tests (Allure results are automatically generated)
npm test

# Or run specific tests
npm run test:chrome
```

#### Step 2: Generate Allure Report

After tests complete, generate the Allure HTML report:

```bash
# Option 1: Generate and open Allure report in one command
allure serve allure-results

# Option 2: Generate report first, then open separately
allure generate allure-results allure-report --clean
allure open allure-report
```

**Note:** If you don't have Allure installed, install it first:

**Windows (using Scoop):**
```bash
scoop install allure
```

**Windows (using Chocolatey):**
```bash
choco install allure
```

**Linux/Mac:**
```bash
# Download from https://github.com/allure-framework/allure2/releases
# Or use package manager
```

#### Step 3: View Allure Report

The Allure report will automatically open in your default browser. The report includes:

- **Overview Dashboard:**
  - Test execution summary (passed/failed/skipped)
  - Duration statistics
  - Test categories and trends
  - Timeline visualization

- **Test Cases:**
  - Detailed step-by-step execution
  - Test parameters and data
  - Attachments (screenshots, videos, logs)
  - Error messages and stack traces
  - Test history and trends

- **Behaviors:**
  - Test cases grouped by features and stories
  - Epic and feature breakdown

- **Packages:**
  - Tests organized by package/module structure

- **Suites:**
  - Test suites and their execution results

**Report Location:**
- **Raw Results:** `allure-results/` (auto-generated during test execution)
- **HTML Report:** `allure-report/` (generated after running `allure generate`)

#### Allure Report Features:

✅ **Step-by-step execution** - See exactly what happened in each test step  
✅ **Screenshots on failure** - Automatic screenshots attached to failed tests  
✅ **Video recordings** - Full video playback of failed test executions  
✅ **Test history** - Track test results over time  
✅ **Filtering and search** - Find specific tests quickly  
✅ **Export options** - Export data in various formats  

### 7.2 Playwright HTML Report

After test execution, view the Playwright HTML report:

```bash
# Generate and open HTML report
npm run report

# Or manually open
npx playwright show-report reports/html-report
```

The HTML report includes:
- Test execution summary
- Pass/fail status
- Execution time
- Screenshots and videos (on failure)
- Test logs

**Report Location:** `reports/html-report/index.html`

### 7.3 JSON Report

JSON report is automatically generated at `reports/test-results.json`. Useful for:
- CI/CD integration
- Custom reporting tools
- Data analysis

**Report Location:** `reports/test-results.json`

### 7.4 JUnit XML Report

JUnit XML report is generated at `reports/junit-results.xml`. Compatible with:
- Jenkins
- Azure DevOps
- GitHub Actions
- Other CI/CD tools

**Report Location:** `reports/junit-results.xml`

### 7.5 Screenshots and Videos

- **Screenshots:** Captured on test failure, saved in `screenshots/` directory
- **Videos:** Recorded on test failure, saved in `videos/` directory
- **Allure Attachments:** Screenshots and videos are also attached to Allure reports automatically

### 7.6 Report Comparison

| Feature | Allure Report | Playwright HTML | JSON | JUnit XML |
|---------|--------------|-----------------|------|-----------|
| Step-by-step details | ✅ Yes | ⚠️ Limited | ❌ No | ❌ No |
| Screenshots | ✅ Yes | ✅ Yes | ❌ No | ❌ No |
| Videos | ✅ Yes | ✅ Yes | ❌ No | ❌ No |
| Test History | ✅ Yes | ❌ No | ❌ No | ❌ No |
| Interactive UI | ✅ Yes | ✅ Yes | ❌ No | ❌ No |
| CI/CD Integration | ✅ Yes | ⚠️ Limited | ✅ Yes | ✅ Yes |
| Export Options | ✅ Yes | ❌ No | ✅ Yes | ✅ Yes |

**Recommendation:** Use **Allure Report** for detailed analysis and **Playwright HTML Report** for quick overview.

---

## 8. Page Object Model

This framework follows the **Page Object Model (POM)** design pattern for better code maintainability and reusability.

### 8.1 Base Page Class

All page objects extend `BasePage.js` which provides common functionality:

```javascript
class BasePage {
    async navigate(path) { }
    async click(selector) { }
    async fill(selector, value) { }
    async getText(selector) { }
    async waitForElement(selector) { }
    // ... more common methods
}
```

### 8.2 Page Object Example

```javascript
// pages/LoginPage.js
const BasePage = require('./BasePage');

class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        this.emailInput = 'input[type="email"]';
        this.passwordInput = 'input[type="password"]';
        this.loginButton = 'button:has-text("Login")';
    }

    async login(email, password) {
        await this.navigate('/login');
        await this.fill(this.emailInput, email);
        await this.fill(this.passwordInput, password);
        await this.click(this.loginButton);
    }
}

module.exports = LoginPage;
```

### 8.3 Using Page Objects in Tests

```javascript
// tests/auth/login.spec.js
const { test, expect } = require('@playwright/test');
const LoginPage = require('../../pages/LoginPage');

test('Login test', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login('user@example.com', 'password123');
    // ... assertions
});
```

---

## 9. Test Data Management

### 9.1 JSON Test Data Files

Test data is stored in JSON files under `test-data/` directory:

- `patients.json` - Patient test data
- `doctors.json` - Doctor test data
- `appointments.json` - Appointment test data
- `testConfig.json` - Test configuration

### 9.2 Using Test Data in Tests

```javascript
const patientData = require('../../test-data/patients.json');

test('Register patient', async ({ page }) => {
    const registrationPage = new PatientRegistrationPage(page);
    await registrationPage.registerPatient(patientData.validPatient);
});
```

### 9.3 Random Data Generation

Use utility functions to generate random test data:

```javascript
const { generateRandomEmail, generateRandomPhone } = require('../../utils/helpers');

const uniqueEmail = generateRandomEmail('patient');
const phone = generateRandomPhone();
```

---

## 10. Framework Optimizations ⭐ NEW

The framework includes several optimization features to improve maintainability, execution speed, and reliability:

### 10.1 Test Fixtures

Reusable fixtures for authentication and page objects reduce code duplication:

```javascript
// Use authentication fixtures
const { test } = require('../fixtures/auth.fixtures');

test('Test with authenticated patient', async ({ authenticatedPatientPage }) => {
    // Page is already logged in - no manual setup needed!
});
```

**Available Fixtures:**
- `authenticatedPatientPage` - Pre-authenticated patient session
- `authenticatedDoctorPage` - Pre-authenticated doctor session
- Page object fixtures in `fixtures/page.fixtures.js`

### 10.2 Custom Wait Utilities

Enhanced wait strategies for better test stability:

```javascript
const WaitUtils = require('../utils/waitUtils');
const waitUtils = new WaitUtils(page);

await waitUtils.waitForClickable('button.submit');
await waitUtils.waitForResponse(/\/api\/appointments/);
```

### 10.3 Centralized Logging

Structured logging with configurable levels:

```javascript
const logger = require('../utils/logger');
logger.info('Test started');
logger.error('Error occurred', error);
```

Set log level: `LOG_LEVEL=debug npm test`

### 10.4 Test Data Factories

Generate realistic, dynamic test data:

```javascript
const testDataFactory = require('../utils/testDataFactory');
const patient = testDataFactory.generatePatient();
const doctor = testDataFactory.generateDoctor({ specialty: 'Cardiology' });
```

### 10.5 Environment-Specific Configurations

Switch between environments easily:

```bash
TEST_ENV=staging npm test
NODE_ENV=production npm test
```

### 10.6 Test Tagging

Run selective tests using tags:

```javascript
test('Critical test @critical @smoke', async ({ page }) => {
    // Tagged test
});
```

**Run tagged tests:**
```bash
npm run test:smoke      # Run @smoke tests
npm run test:regression # Run @regression tests
npm run test:critical  # Run @critical tests
```

### 10.7 API Mocking

Mock API responses for faster, more stable tests:

```javascript
const ApiMock = require('../utils/apiMock');
const apiMock = new ApiMock(page);
await apiMock.mockResponse(/\/api\/appointments/, { success: true });
```

### 10.8 Parallel Execution Optimization

The framework is optimized for parallel execution:
- **Local:** Uses 4 workers for faster execution (configurable)
- **CI:** Uses 1 worker for stability
- **Execution Time:** Full suite runs in < 10 minutes

**For detailed documentation, see:** [OPTIMIZATION_GUIDE.md](./docs/OPTIMIZATION_GUIDE.md)

### 10.9 Wait Strategies (No Hard-Coded Delays)

The framework uses **explicit waits only** - no `waitForTimeout()` or static delays:

```javascript
// ✅ Good: Explicit waits
await page.waitForLoadState('networkidle');
await page.waitForSelector('button.submit');
await page.waitForURL(/\/dashboard/);

// ❌ Bad: Static waits (NOT USED IN THIS FRAMEWORK)
await page.waitForTimeout(5000);  // Never used
```

All waits are condition-based and timeout-aware for maximum reliability.

---

## 11. Best Practices

### 10.1 Code Organization

- ✅ Use Page Object Model pattern
- ✅ Keep test files focused on one module
- ✅ Use descriptive test names
- ✅ Add comments for complex logic
- ✅ Follow consistent naming conventions

### 10.2 Test Design

- ✅ Write independent tests (no dependencies)
- ✅ Use setup/teardown for common operations
- ✅ Use data-driven testing where applicable
- ✅ Include both positive and negative test cases
- ✅ Add meaningful assertions

### 10.3 Selectors

- ✅ Prefer stable selectors (data-testid, role, text)
- ✅ Avoid brittle selectors (CSS classes that change)
- ✅ Use meaningful selector names
- ✅ Document complex selectors

### 10.4 Waits

- ✅ Use explicit waits (waitForSelector, waitForNavigation)
- ✅ Avoid hard-coded sleeps (setTimeout)
- ✅ Use Playwright's auto-waiting features
- ✅ Set appropriate timeouts

### 10.5 Error Handling

- ✅ Handle expected errors gracefully
- ✅ Take screenshots on failures
- ✅ Log meaningful error messages
- ✅ Use try-catch for error handling

---

## 11. Troubleshooting

### 11.1 Common Issues

#### Issue: Tests fail with "Browser not installed"

**Solution:**
```bash
npx playwright install
```

#### Issue: Tests timeout

**Solution:**
- Increase timeout in `playwright.config.js`
- Check network connectivity
- Verify application is accessible

#### Issue: Selectors not found

**Solution:**
- Verify selector is correct
- Check if element is visible
- Use Playwright Inspector to debug

#### Issue: Tests are flaky

**Solution:**
- Add explicit waits
- Use stable selectors
- Increase timeout values
- Check for race conditions

### 11.2 Debugging Tips

1. **Use Playwright Inspector:**
   ```bash
   npx playwright test --debug
   ```

2. **Run in headed mode:**
   ```bash
   npx playwright test --headed
   ```

3. **Use UI mode:**
   ```bash
   npx playwright test --ui
   ```

4. **Check console logs:**
   ```javascript
   page.on('console', msg => console.log(msg.text()));
   ```

5. **Take screenshots:**
   ```javascript
   await page.screenshot({ path: 'debug.png' });
   ```

---

## 12. CI/CD Integration

### 12.1 GitHub Actions

Create `.github/workflows/test.yml`:

```yaml
name: Test Automation

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '16'
      - name: Install dependencies
        run: npm install
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      - name: Run tests
        run: npm test
      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: test-results
          path: reports/
```

### 12.2 Jenkins Pipeline

```groovy
pipeline {
    agent any
    stages {
        stage('Install') {
            steps {
                sh 'npm install'
                sh 'npx playwright install --with-deps'
            }
        }
        stage('Test') {
            steps {
                sh 'npm test'
            }
        }
        stage('Report') {
            steps {
                publishHTML([
                    reportDir: 'reports/html-report',
                    reportFiles: 'index.html',
                    reportName: 'Test Report'
                ])
            }
        }
    }
}
```

### 12.3 Azure DevOps

```yaml
trigger:
  branches:
    include:
      - main

pool:
  vmImage: 'ubuntu-latest'

steps:
  - task: NodeTool@0
    inputs:
      versionSpec: '16.x'
  - script: npm install
    displayName: 'Install dependencies'
  - script: npx playwright install --with-deps
    displayName: 'Install Playwright'
  - script: npm test
    displayName: 'Run tests'
  - task: PublishTestResults@2
    inputs:
      testResultsFormat: 'JUnit'
      testResultsFiles: 'reports/junit-results.xml'
```

---

## 13. Contributing

### 13.1 Code Standards

- Follow JavaScript ES6+ standards
- Use async/await for asynchronous operations
- Add JSDoc comments for functions
- Follow naming conventions (camelCase for variables, PascalCase for classes)

### 13.2 Pull Request Process

1. Create a feature branch
2. Write tests for new functionality
3. Ensure all tests pass
4. Submit pull request with description
5. Address review comments

### 13.3 Test Coverage

- Maintain minimum 80% test coverage
- Add tests for new features
- Update tests when requirements change

---

## 14. License

This project is licensed under the MIT License.

---

## Support & Contact

For questions or issues, please contact:
- **Author:** Sarath Sasidharan
- **Email:** [Your Email]
- **Project Repository:** [Repository URL]

---

## Acknowledgments

- **Playwright Team** for the excellent automation framework
- **HealthConnect Development Team** for the application under test
- **QA Community** for best practices and guidance

---

**Last Updated:** February 5, 2026  
**Framework Version:** 1.0.0  
**Playwright Version:** 1.58.1  
**Allure Version:** 3.4.5  
**Test Coverage:** 35 automated test cases (All Sanity Suite scenarios)

---

*Happy Testing! 🚀*
