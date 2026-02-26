/**
 * Authentication Fixtures
 * Reusable fixtures for login/setup operations
 */

const { test as base } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const testConfig = require('../test-data/testConfig.json');
const logger = require('../utils/logger');

/**
 * Extend base test with authentication fixtures
 */
const test = base.extend({
    /**
     * Authenticated page as patient
     */
    authenticatedPatientPage: async ({ page }, use) => {
        logger.info('Setting up authenticated patient session...');
        const loginPage = new LoginPage(page);
        
        try {
            await loginPage.navigate('/login');
            await loginPage.login(
                testConfig.credentials.patient.email,
                testConfig.credentials.patient.password
            );
            await page.waitForURL(/\/patient\/dashboard/, { timeout: 10000 });
            logger.info('Patient authentication successful');
        } catch (error) {
            logger.error('Failed to authenticate patient:', error);
            throw error;
        }
        
        await use(page);
        
        // Cleanup if needed
        logger.debug('Cleaning up patient session...');
    },

    /**
     * Authenticated page as doctor
     */
    authenticatedDoctorPage: async ({ page }, use) => {
        logger.info('Setting up authenticated doctor session...');
        const loginPage = new LoginPage(page);
        
        try {
            await loginPage.navigate('/login');
            await loginPage.login(
                testConfig.credentials.doctor.email,
                testConfig.credentials.doctor.password
            );
            await page.waitForURL(/\/doctor\/dashboard/, { timeout: 10000 });
            logger.info('Doctor authentication successful');
        } catch (error) {
            logger.error('Failed to authenticate doctor:', error);
            throw error;
        }
        
        await use(page);
        
        // Cleanup if needed
        logger.debug('Cleaning up doctor session...');
    },

    /**
     * Login page fixture
     */
    loginPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await use(loginPage);
    },
});

module.exports = { test };
