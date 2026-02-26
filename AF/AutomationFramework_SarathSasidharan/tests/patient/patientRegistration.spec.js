const { test, expect } = require('@playwright/test');
const PatientRegistrationPage = require('../../pages/PatientRegistrationPage');
const LoginPage = require('../../pages/LoginPage');
const { generateRandomEmail } = require('../../utils/helpers');
const patientData = require('../../test-data/patients.json');
const testConfig = require('../../test-data/testConfig.json');

test.describe('Patient Registration Tests - Sanity Suite', () => {
    let registrationPage;
    let loginPage;

    test.beforeEach(async ({ page }) => {
        registrationPage = new PatientRegistrationPage(page);
        loginPage = new LoginPage(page);
    });

    test('SAN_PR_001: Register new patient with all valid data', async ({ page }) => {
        // Generate unique email for this test
        const uniqueEmail = generateRandomEmail('patient');
        
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Fill registration form with valid data from centralized config
        const newPatient = {
            role: 'Patient',
            firstName: testConfig.testData.defaultFirstName,
            lastName: 'Patient',
            email: uniqueEmail,
            password: testConfig.testData.defaultPassword,
            confirmPassword: testConfig.testData.defaultConfirmPassword,
            phone: testConfig.testData.defaultPhone,
            gender: testConfig.testData.defaultGender,
            dateOfBirth: testConfig.testData.defaultDateOfBirth,
        };
        
        await registrationPage.fillPatientForm(newPatient);
        await registrationPage.click(registrationPage.createAccountButton);
        
        // Wait for navigation or success message
        await page.waitForTimeout(3000);
        
        // Verify successful registration (should redirect to login or dashboard)
        const currentURL = await registrationPage.getURL();
        expect(currentURL).toMatch(/\/login|\/patient\/dashboard/);
    });

    test('SAN_PR_002: Patient registration with existing email', async ({ page }) => {
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Try to register with existing email
        const existingPatient = {
            ...patientData.validPatient,
            email: patientData.existingPatient.email,
        };
        
        await registrationPage.fillPatientForm(existingPatient);
        await registrationPage.click(registrationPage.createAccountButton);
        
        // Wait for error message
        await page.waitForTimeout(2000);
        
        // Verify error message is displayed
        const errorMessage = await registrationPage.getErrorMessage();
        expect(errorMessage.toLowerCase()).toMatch(/already exists|email|registered/);
    });

    test('SAN_PR_003: Patient registration with password mismatch', async ({ page }) => {
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Fill form with mismatched passwords
        const patientWithMismatch = {
            ...patientData.validPatient,
            email: generateRandomEmail('mismatch'),
            password: testConfig.testData.defaultPassword,
            confirmPassword: 'Different@123',
        };
        
        await registrationPage.fillPatientForm(patientWithMismatch);
        await registrationPage.click(registrationPage.createAccountButton);
        
        // Wait for validation error
        await page.waitForTimeout(2000);
        
        // Verify error message about password mismatch
        const errorMessage = await registrationPage.getErrorMessage();
        expect(errorMessage.toLowerCase()).toMatch(/password|match|confirm/);
    });

    test('SAN_PR_004: Patient registration with invalid email format', async ({ page }) => {
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Fill form with invalid email
        const patientWithInvalidEmail = {
            ...patientData.validPatient,
            email: 'invalid-email-format',
        };
        
        await registrationPage.fillPatientForm(patientWithInvalidEmail);
        
        // Try to submit
        await registrationPage.click(registrationPage.createAccountButton);
        
        // Wait for validation
        await page.waitForTimeout(2000);
        
        // Verify email validation (HTML5 or custom validation)
        const emailInput = page.locator(registrationPage.emailInput);
        const emailValidity = await emailInput.evaluate((el) => el.validity.valid);
        expect(emailValidity).toBeFalsy();
    });

    test('SAN_PR_005: Patient registration with password < 6 characters', async ({ page }) => {
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Fill form with short password
        const patientWithShortPassword = {
            ...patientData.validPatient,
            email: generateRandomEmail('shortpass'),
            password: '12345',
            confirmPassword: '12345',
        };
        
        await registrationPage.fillPatientForm(patientWithShortPassword);
        await registrationPage.click(registrationPage.createAccountButton);
        
        // Wait for validation error
        await page.waitForTimeout(2000);
        
        // Verify error message about password length
        const errorMessage = await registrationPage.getErrorMessage();
        expect(errorMessage.toLowerCase()).toMatch(/password|6|minimum|length/);
    });
});
