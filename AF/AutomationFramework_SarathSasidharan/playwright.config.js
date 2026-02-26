const { defineConfig, devices } = require('@playwright/test');
const testConfig = require('./test-data/testConfig.json');
const { getEnvironmentConfig } = require('./config/environments');

// Get environment-specific configuration
const envConfig = getEnvironmentConfig();

/**
 * Playwright Configuration for HealthConnect Test Automation
 * Supports cross-browser testing with Chrome, Firefox, and Safari
 * Base URL is loaded from test-data/testConfig.json
 * Environment-specific settings from config/environments.js
 */
module.exports = defineConfig({
  testDir: './tests',
  timeout: 60000, // Increased to 60s for slower operations (override env config)
  expect: {
    timeout: 5000
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: envConfig.retries !== undefined ? envConfig.retries : (process.env.CI ? 2 : 0),
  // Optimize workers: Reduce to avoid browser context timeouts
  workers: envConfig.workers !== undefined ? envConfig.workers : (process.env.CI ? 1 : 4),
  reporter: [
    ['html', { outputFolder: 'reports/html-report', open: 'never' }],
    ['json', { outputFile: 'reports/test-results.json' }],
    ['allure-playwright', { outputFolder: 'allure-results'}],
    ['list']
  ],
  use: {
    baseURL: envConfig.baseURL || testConfig.baseURL || process.env.BASE_URL || 'http://18.142.250.249:5000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless: false, // Run in headed mode
    viewport: null, // Disable viewport to use fullscreen
    actionTimeout: 20000, // Increased for slower operations
    navigationTimeout: 40000, // Increased for slower navigation
    launchOptions: {
      args: ['--start-maximized'], // Maximize browser window on launch
    },
  },
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: null, // Disable viewport for fullscreen
        deviceScaleFactor: undefined, // Remove deviceScaleFactor when viewport is null
        launchOptions: {
          args: ['--start-maximized'],
        },
      },
    },
    {
      name: 'firefox',
      use: { 
        ...devices['Desktop Firefox'],
        viewport: null, // Disable viewport for fullscreen
        deviceScaleFactor: undefined, // Remove deviceScaleFactor when viewport is null
        launchOptions: {
          args: ['--start-maximized'],
        },
      },
    },
    {
      name: 'webkit',
      use: { 
        ...devices['Desktop Safari'],
        viewport: null, // Disable viewport for fullscreen
        deviceScaleFactor: undefined, // Remove deviceScaleFactor when viewport is null
        launchOptions: {
          args: ['--start-maximized'],
        },
      },
    },
  ],
});
