/**
 * Example Test File - Demonstrating Optimization Features
 * This file shows how to use the new optimization features
 * DO NOT RUN - This is for reference only
 */

// Example 1: Using Authentication Fixtures
const { test: authTest } = require('../../fixtures/auth.fixtures');
const { expect } = require('@playwright/test');

test.describe('Example: Using Authentication Fixtures', () => {
    test('Test with pre-authenticated patient @smoke @critical', async ({ authenticatedPatientPage }) => {
        // Page is already logged in as patient - no manual login needed!
        await authenticatedPatientPage.goto('/patient/dashboard');
        await expect(authenticatedPatientPage.locator('h1')).toContainText('Dashboard');
    });

    test('Test with pre-authenticated doctor @smoke', async ({ authenticatedDoctorPage }) => {
        // Page is already logged in as doctor
        await authenticatedDoctorPage.goto('/doctor/dashboard');
        await expect(authenticatedDoctorPage.locator('h1')).toContainText('Dashboard');
    });
});

// Example 2: Using Page Object Fixtures
const { test: pageTest } = require('../../fixtures/page.fixtures');

test.describe('Example: Using Page Object Fixtures', () => {
    test('Test with page fixtures @regression', async ({ patientRegistrationPage }) => {
        await patientRegistrationPage.navigateToRegistration();
        // Use the page object directly
        await patientRegistrationPage.fillPatientForm({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            password: 'Test@123',
            confirmPassword: 'Test@123',
            phone: '1234567890',
            gender: 'Male',
            dateOfBirth: '1990-01-01'
        });
    });
});

// Example 3: Using Test Data Factory
const { test } = require('@playwright/test');
const testDataFactory = require('../../utils/testDataFactory');
const PatientRegistrationPage = require('../../pages/PatientRegistrationPage');

test.describe('Example: Using Test Data Factory', () => {
    test('Generate dynamic test data @regression', async ({ page }) => {
        const patientData = testDataFactory.generatePatient({
            email: 'custom@example.com' // Override specific field
        });
        
        const registrationPage = new PatientRegistrationPage(page);
        await registrationPage.navigateToRegistration();
        await registrationPage.fillPatientForm(patientData);
    });

    test('Generate doctor data with factory @regression', async ({ page }) => {
        const doctorData = testDataFactory.generateDoctor({
            specialty: 'Cardiology'
        });
        
        // Use doctorData in your test
    });
});

// Example 4: Using Custom Wait Utilities
const WaitUtils = require('../../utils/waitUtils');

test.describe('Example: Using Custom Wait Utilities', () => {
    test('Wait for element to be clickable @regression', async ({ page }) => {
        const waitUtils = new WaitUtils(page);
        await page.goto('/login');
        
        // Wait for button to be clickable (more reliable than waitForSelector)
        await waitUtils.waitForClickable('button[type="submit"]');
        await page.click('button[type="submit"]');
    });

    test('Wait for API response @regression', async ({ page }) => {
        const waitUtils = new WaitUtils(page);
        
        // Wait for specific API call
        const response = await waitUtils.waitForResponse(/\/api\/appointments/, 10000);
        expect(response.status()).toBe(200);
    });
});

// Example 5: Using API Mocking
const ApiMock = require('../../utils/apiMock');

test.describe('Example: Using API Mocking', () => {
    test('Mock API response for faster tests @regression', async ({ page }) => {
        const apiMock = new ApiMock(page);
        
        // Mock successful API response
        await apiMock.mockResponse(
            /\/api\/appointments/,
            { success: true, appointmentId: 123 },
            200
        );
        
        await page.goto('/patient/appointments');
        // Test will use mocked response instead of real API
    });

    test('Mock API error scenario @negative', async ({ page }) => {
        const apiMock = new ApiMock(page);
        
        // Mock API error
        await apiMock.mockError(
            /\/api\/payment/,
            500,
            'Payment processing failed'
        );
        
        await page.goto('/payment');
        // Test error handling
    });
});

// Example 6: Using Logger
const logger = require('../../utils/logger');

test.describe('Example: Using Logger', () => {
    test('Test with logging @smoke', async ({ page }) => {
        logger.info('Test started');
        logger.step(1, 'Navigate to login page');
        await page.goto('/login');
        
        logger.step(2, 'Fill login form');
        await page.fill('input[name="email"]', 'test@example.com');
        
        logger.step(3, 'Submit form');
        await page.click('button[type="submit"]');
        
        logger.info('Test completed');
    });
});

// Example 7: Using Error Handler
const ErrorHandler = require('../../utils/errorHandler');

test.describe('Example: Using Error Handler', () => {
    test('Retry flaky operation @regression', async ({ page }) => {
        // Retry with exponential backoff
        await ErrorHandler.retry(
            async () => {
                await page.goto('/dashboard');
                await page.waitForSelector('.dashboard-content', { timeout: 5000 });
            },
            3, // max retries
            1000, // initial delay
            'Dashboard Load'
        );
    });
});

// Example 8: Combining Multiple Features
test.describe('Example: Combining Features', () => {
    test('Complete optimized test @smoke @critical', async ({ authenticatedPatientPage }) => {
        const logger = require('../../utils/logger');
        const waitUtils = new WaitUtils(authenticatedPatientPage);
        const testDataFactory = require('../../utils/testDataFactory');
        
        logger.info('Starting optimized test');
        
        // Generate test data
        const appointmentData = testDataFactory.generateAppointment({ daysAhead: 7 });
        
        // Navigate using authenticated page
        await authenticatedPatientPage.goto('/patient/doctors');
        
        // Use custom wait utilities
        await waitUtils.waitForElementCount('.doctor-card', 1);
        
        // Click first doctor
        await authenticatedPatientPage.click('.doctor-card:first-child');
        
        // Wait for page load
        await waitUtils.waitForURL(/\/patient\/doctors\/\d+/);
        
        logger.info('Test completed successfully');
    });
});
