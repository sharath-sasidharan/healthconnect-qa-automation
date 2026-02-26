/**
 * Environment Configuration
 * Environment-specific settings for different test environments
 */

const testConfig = require('../test-data/testConfig.json');

const environments = {
    development: {
        baseURL: 'http://localhost:5000',
        timeout: 30000,
        retries: 0,
        workers: 2,
    },
    staging: {
        baseURL: 'http://staging.healthconnect.com',
        timeout: 30000,
        retries: 1,
        workers: 4,
    },
    production: {
        baseURL: 'http://18.142.250.249:5000',
        timeout: 30000,
        retries: 2,
        workers: 1,
    },
    test: {
        baseURL: testConfig.baseURL || 'http://18.142.250.249:5000',
        timeout: testConfig.timeout || 60000, // Increased to 60s
        retries: process.env.CI ? 2 : 0,
        workers: process.env.CI ? 1 : undefined,
    }
};

/**
 * Get current environment
 * @returns {string} Environment name
 */
function getCurrentEnvironment() {
    return process.env.TEST_ENV || process.env.NODE_ENV || 'test';
}

/**
 * Get environment configuration
 * @param {string} env - Environment name (optional)
 * @returns {Object} Environment configuration
 */
function getEnvironmentConfig(env = null) {
    const environment = env || getCurrentEnvironment();
    return environments[environment] || environments.test;
}

module.exports = {
    environments,
    getCurrentEnvironment,
    getEnvironmentConfig,
};
