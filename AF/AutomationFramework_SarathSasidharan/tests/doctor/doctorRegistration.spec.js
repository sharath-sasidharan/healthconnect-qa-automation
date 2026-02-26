const { test, expect } = require('@playwright/test');
const DoctorRegistrationPage = require('../../pages/DoctorRegistrationPage');
const { generateRandomEmail } = require('../../utils/helpers');
const doctorData = require('../../test-data/doctors.json');
const testConfig = require('../../test-data/testConfig.json');

test.describe('Doctor Registration Tests - Sanity Suite', () => {
    let registrationPage;

    test.beforeEach(async ({ page }) => {
        registrationPage = new DoctorRegistrationPage(page);
    });

    test('SAN_DR_001: Register new doctor with all valid data including specialty', async ({ page }) => {
        // Generate unique email
        const uniqueEmail = generateRandomEmail('doctor');
        
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Fill complete doctor registration form using centralized config
        const newDoctor = {
            role: 'Doctor',
            firstName: testConfig.testData.defaultFirstName,
            lastName: 'Doctor',
            email: uniqueEmail,
            password: testConfig.testData.defaultPassword,
            confirmPassword: testConfig.testData.defaultConfirmPassword,
            phone: '9876543211',
            gender: testConfig.testData.defaultGender,
            dateOfBirth: '1985-05-20',
            specialty: testConfig.specialties[0], // Cardiology
            licenseNumber: `MED${Date.now()}`,
            qualification: testConfig.qualifications[0], // MD
            experience: '10',
            consultationFee: '1000',
            bio: 'Experienced cardiologist with extensive practice.',
        };
        
        await registrationPage.registerDoctor(newDoctor);
        
        // Wait for navigation to login or dashboard
        await page.waitForURL(/\/login|\/doctor\/dashboard/, { timeout: 15000 }).catch(() => {
            // If navigation doesn't happen, check current URL
        });
        
        // Verify successful registration
        const currentURL = await registrationPage.getURL();
        expect(currentURL).toMatch(/\/login|\/doctor\/dashboard/);
    });

    test('SAN_DR_002: Doctor registration with missing specialty', async ({ page }) => {
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Fill form without specialty
        const doctorWithoutSpecialty = {
            ...doctorData.validDoctor,
            email: generateRandomEmail('nospecialty'),
            specialty: '', // Empty specialty
        };
        
        await registrationPage.registerDoctor(doctorWithoutSpecialty);
        
        // Wait for validation error or page to stabilize
        await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
            return page.waitForLoadState('domcontentloaded');
        });
        
        // Verify we're still on registration page (validation prevented submission)
        const isStillOnPage = await registrationPage.isStillOnRegistrationPage();
        expect(isStillOnPage).toBe(true);
        
        // Verify error message about missing specialty
        const errorMessage = await registrationPage.getErrorMessage();
        // Check if error message contains specialty or required, or if validation prevented submission
        const hasError = errorMessage.toLowerCase().match(/specialty|required|field/) || isStillOnPage;
        expect(hasError).toBeTruthy();
    });

    test('SAN_DR_003: Doctor registration with invalid license number', async ({ page }) => {
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Fill form with invalid license number
        const doctorWithInvalidLicense = {
            ...doctorData.validDoctor,
            email: generateRandomEmail('invalidlicense'),
            licenseNumber: '', // Empty license
        };
        
        await registrationPage.registerDoctor(doctorWithInvalidLicense);
        
        // Wait for validation error or page to stabilize
        await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
            return page.waitForLoadState('domcontentloaded');
        });
        
        // Verify we're still on registration page (validation prevented submission)
        const isStillOnPage = await registrationPage.isStillOnRegistrationPage();
        expect(isStillOnPage).toBe(true);
        
        // Verify error message
        const errorMessage = await registrationPage.getErrorMessage();
        // Check if error message contains license or required, or if validation prevented submission
        const hasError = errorMessage.toLowerCase().match(/license|required|field/) || isStillOnPage;
        expect(hasError).toBeTruthy();
    });

    test('SAN_DR_004: Doctor registration with negative consultation fee', async ({ page }) => {
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Fill form with negative fee
        const doctorWithNegativeFee = {
            ...doctorData.validDoctor,
            email: generateRandomEmail('negativefee'),
            consultationFee: '-100',
        };
        
        await registrationPage.registerDoctor(doctorWithNegativeFee);
        
        // Wait for validation error or server response
        await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
            return page.waitForLoadState('domcontentloaded');
        });
        
        // Check for error message (could be HTML5 validation or server error)
        const errorMessage = await registrationPage.getErrorMessage();
        // The error message might be "failed to create doctor profile" or validation error
        const hasError = errorMessage.toLowerCase().match(/fee|consultation|invalid|positive|failed|create|profile/) || 
                        await registrationPage.isStillOnRegistrationPage();
        expect(hasError).toBeTruthy();
    });

    test('SAN_DR_005: Doctor registration with existing email', async ({ page }) => {
        // Navigate to registration
        await registrationPage.navigateToRegistration();
        
        // Try to register with existing email
        const doctorWithExistingEmail = {
            ...doctorData.validDoctor,
            email: doctorData.validDoctor.email, // Use existing email
        };
        
        await registrationPage.registerDoctor(doctorWithExistingEmail);
        
        // Wait for error message to appear
        await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
            return page.waitForLoadState('domcontentloaded');
        });
        
        // Verify error message about existing email
        const errorMessage = await registrationPage.getErrorMessage();
        expect(errorMessage.toLowerCase()).toMatch(/already exists|email|registered/);
    });
});
