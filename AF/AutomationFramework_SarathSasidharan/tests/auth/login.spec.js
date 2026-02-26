const { test, expect } = require('@playwright/test');
const LoginPage = require('../../pages/LoginPage');
const PatientDashboardPage = require('../../pages/PatientDashboardPage');
const DoctorDashboardPage = require('../../pages/DoctorDashboardPage');
const PatientRegistrationPage = require('../../pages/PatientRegistrationPage');
const DoctorRegistrationPage = require('../../pages/DoctorRegistrationPage');
const { generateRandomEmail } = require('../../utils/helpers');
const testConfig = require('../../test-data/testConfig.json');

test.describe('Login Tests - Sanity Suite', () => {
    let loginPage;
    let patientDashboardPage;
    let doctorDashboardPage;
    let patientRegistrationPage;
    let doctorRegistrationPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        patientDashboardPage = new PatientDashboardPage(page);
        doctorDashboardPage = new DoctorDashboardPage(page);
        patientRegistrationPage = new PatientRegistrationPage(page);
        doctorRegistrationPage = new DoctorRegistrationPage(page);
    });

    test('SAN_LOGIN_001: Patient login with valid credentials', async ({ page }) => {
        // Sign up a new patient first
        const patientEmail = generateRandomEmail('patient');
        const patientPassword = testConfig.testData.defaultPassword;
        const newPatient = {
            role: 'Patient',
            firstName: testConfig.testData.defaultFirstName,
            lastName: 'Patient',
            email: patientEmail,
            password: patientPassword,
            confirmPassword: testConfig.testData.defaultConfirmPassword,
            phone: testConfig.testData.defaultPhone,
            gender: testConfig.testData.defaultGender,
            dateOfBirth: testConfig.testData.defaultDateOfBirth,
        };
        await patientRegistrationPage.registerPatient(newPatient);
        await page.waitForTimeout(3000);

        // Navigate to login and login with the new credentials
        await loginPage.navigate('/login');
        await loginPage.login(patientEmail, patientPassword);

        // Wait for navigation to patient dashboard
        await loginPage.waitForNavigation(/\/patient\/dashboard/);

        // Verify navigation to patient dashboard
        const currentURL = await loginPage.getURL();
        expect(currentURL).toContain('/patient/dashboard');

        // Verify dashboard elements are visible
        const welcomeText = await patientDashboardPage.getWelcomeText();
        expect(welcomeText).toBeTruthy();
    });

    test('SAN_LOGIN_002: Doctor login with valid credentials', async ({ page }) => {
        // Sign up a new doctor first
        const doctorEmail = generateRandomEmail('doctor');
        const doctorPassword = testConfig.testData.defaultPassword;
        const newDoctor = {
            role: 'Doctor',
            firstName: testConfig.testData.defaultFirstName,
            lastName: 'Doctor',
            email: doctorEmail,
            password: doctorPassword,
            confirmPassword: testConfig.testData.defaultConfirmPassword,
            phone: '9876543211',
            gender: testConfig.testData.defaultGender,
            dateOfBirth: '1985-05-20',
            specialty: testConfig.specialties[0],
            licenseNumber: `MED${Date.now()}`,
            qualification: testConfig.qualifications[0],
            experience: '10',
            consultationFee: '1000',
            bio: 'Experienced physician.',
        };
        await doctorRegistrationPage.registerDoctor(newDoctor);
        await page.waitForTimeout(3000);

        // Navigate to login and login with the new credentials
        await loginPage.navigate('/login');
        await loginPage.login(doctorEmail, doctorPassword);

        // Wait for navigation to doctor dashboard
        await loginPage.waitForNavigation(/\/doctor\/dashboard/);

        // Verify navigation to doctor dashboard
        const currentURL = await loginPage.getURL();
        expect(currentURL).toContain('/doctor/dashboard');

        // Verify dashboard elements are visible
        const welcomeText = await doctorDashboardPage.getWelcomeText();
        expect(welcomeText).toBeTruthy();
    });

    test('SAN_LOGIN_003: Login with invalid credentials', async ({ page }) => {
        // Navigate to login page
        await loginPage.navigate('/login');
        
        // Attempt login with invalid credentials
        await loginPage.login('invalid@test.com', 'wrongpassword');
        
        // Wait for error message
        await page.waitForTimeout(2000);
        
        // Verify error message is displayed
        const errorMessage = await loginPage.getErrorMessage();
        expect(errorMessage.toLowerCase()).toContain('invalid');
    });

    test('SAN_LOGIN_004: Login with empty email/password', async ({ page }) => {
        // Navigate to login page
        await loginPage.navigate('/login');
        
        // Try to submit form without filling fields
        await loginPage.click(loginPage.loginButton);
        
        // Verify validation messages appear (HTML5 validation)
        const emailInput = page.locator(loginPage.emailInput);
        const passwordInput = page.locator(loginPage.passwordInput);
        
        // Check if fields are marked as invalid
        const emailValidity = await emailInput.evaluate((el) => el.validity.valid);
        const passwordValidity = await passwordInput.evaluate((el) => el.validity.valid);
        
        // At least one field should be invalid
        expect(emailValidity || passwordValidity).toBeFalsy();
    });
});
