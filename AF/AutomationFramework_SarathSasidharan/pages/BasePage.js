/**
 * BasePage - Base class for all page objects
 * Implements common page interactions and utilities
 * Follows Page Object Model (POM) design pattern
 */

const testConfig = require('../test-data/testConfig.json');
const { getEnvironmentConfig } = require('../config/environments');
const WaitUtils = require('../utils/waitUtils');
const logger = require('../utils/logger');

class BasePage {
    constructor(page) {
        this.page = page;
        // Load baseURL from centralized config file
        const envConfig = getEnvironmentConfig();
        this.baseURL = envConfig.baseURL || testConfig.baseURL || process.env.BASE_URL || 'http://18.142.250.249:5000';
        // Initialize wait utilities
        this.waitUtils = new WaitUtils(page);
    }

    /**
     * Navigate to a specific path
     * @param {string} path - Path to navigate to (e.g., '/login', '/patient/dashboard')
     */
    async navigate(path = '') {
        try {
            logger.debug(`Navigating to: ${this.baseURL}${path}`);
            await this.page.goto(`${this.baseURL}${path}`, {
                waitUntil: 'domcontentloaded',
            });
            // Wait for page to be ready (with timeout fallback)
            await this.waitUtils.waitForNetworkIdle(10000);
            logger.debug(`Navigation completed: ${path}`);
        } catch (error) {
            logger.error(`Navigation failed for path: ${path}`, error);
            throw error;
        }
    }

    /**
     * Wait for an element to be visible
     * @param {string} selector - CSS selector or text
     * @param {number} timeout - Timeout in milliseconds
     */
    async waitForElement(selector, timeout = 10000) {
        try {
            await this.waitUtils.waitForElementReady(selector, timeout);
        } catch (error) {
            logger.error(`Element not found: ${selector}`, error);
            throw error;
        }
    }

    /**
     * Click on an element
     * @param {string} selector - CSS selector or text
     */
    async click(selector) {
        // Check if page is closed first
        if (this.page.isClosed()) {
            throw new Error('Page is closed');
        }
        
        try {
            const element = this.page.locator(selector).first();
            // Use Playwright's built-in click which handles actionability
            await element.click({ timeout: 10000 });
            logger.debug(`Clicked element: ${selector}`);
        } catch (error) {
            logger.error(`Failed to click element: ${selector}`, error);
            throw error;
        }
    }

    /**
     * Fill an input field
     * @param {string} selector - CSS selector
     * @param {string} value - Value to fill
     */
    async fill(selector, value) {
        // Check if page is closed first
        if (this.page.isClosed()) {
            throw new Error('Page is closed');
        }
        
        const element = this.page.locator(selector).first();
        
        try {
            // Wait for element to be visible (includes actionability)
            await element.waitFor({ state: 'visible', timeout: 10000 });
            
            // Clear and fill
            await element.clear();
            await element.fill(value);
        } catch (error) {
            // If page closed, re-throw
            if (error.message && (error.message.includes('Target page') || error.message.includes('closed'))) {
                throw error;
            }
            // Re-throw other errors
            throw error;
        }
    }

    /**
     * Get text content of an element
     * @param {string} selector - CSS selector
     * @returns {Promise<string>} Text content
     */
    async getText(selector) {
        await this.waitForElement(selector);
        return await this.page.textContent(selector);
    }

    /**
     * Select an option from dropdown
     * @param {string} selector - CSS selector for dropdown
     * @param {string} value - Value to select
     */
    async selectDropdown(selector, value) {
        await this.waitForElement(selector);
        await this.page.selectOption(selector, value);
    }

    /**
     * Check if element is visible
     * @param {string} selector - CSS selector
     * @returns {Promise<boolean>} True if visible
     */
    async isVisible(selector) {
        try {
            return await this.page.isVisible(selector);
        } catch (error) {
            return false;
        }
    }

    /**
     * Get current URL
     * @returns {Promise<string>} Current page URL
     */
    async getURL() {
        return this.page.url();
    }

    /**
     * Take a screenshot
     * @param {string} name - Screenshot name
     */
    async takeScreenshot(name) {
        await this.page.screenshot({
            path: `screenshots/${name}-${Date.now()}.png`,
            fullPage: true,
        });
    }

    /**
     * Wait for navigation
     * @param {string|RegExp} url - URL pattern to wait for
     * @param {number} timeout - Timeout in milliseconds
     */
    async waitForNavigation(url, timeout = 15000) {
        try {
            await this.page.waitForURL(url, { timeout, waitUntil: 'networkidle' });
        } catch {
            // If networkidle times out, try with load
            await this.page.waitForURL(url, { timeout: Math.min(timeout, 10000), waitUntil: 'load' });
        }
    }

    /**
     * Get element count
     * @param {string} selector - CSS selector
     * @returns {Promise<number>} Number of elements
     */
    async getElementCount(selector) {
        return await this.page.locator(selector).count();
    }

    /**
     * Hover over an element
     * @param {string} selector - CSS selector
     */
    async hover(selector) {
        await this.waitForElement(selector);
        await this.page.hover(selector);
    }

    /**
     * Press a key
     * @param {string} key - Key to press (e.g., 'Enter', 'Escape')
     */
    async pressKey(key) {
        await this.page.keyboard.press(key);
    }

    /**
     * Wait for a specific time (use sparingly - prefer explicit waits)
     * @param {number} ms - Milliseconds to wait
     * @deprecated Use waitForURL, waitForSelector, or waitForLoadState instead
     */
    async wait(ms) {
        // For very short waits (< 100ms), use waitForTimeout as last resort
        // Otherwise, prefer waiting for DOM/network state
        if (ms < 100) {
            await this.page.waitForTimeout(ms);
        } else if (ms <= 1000) {
            // For short waits, wait for DOM to be ready
            try {
                await this.page.waitForLoadState('domcontentloaded', { timeout: ms });
            } catch {
                // If that fails, use minimal timeout
                await this.page.waitForTimeout(Math.min(ms, 500));
            }
        } else {
            // For longer waits, wait for network idle
            try {
                await this.page.waitForLoadState('networkidle', { timeout: ms });
            } catch {
                // If networkidle times out, wait for DOM
                try {
                    await this.page.waitForLoadState('domcontentloaded', { timeout: Math.min(ms, 5000) });
                } catch {
                    // Last resort: minimal timeout
                    await this.page.waitForTimeout(Math.min(ms, 1000));
                }
            }
        }
    }

    /**
     * Reload the page
     */
    async reload() {
        await this.page.reload({ waitUntil: 'networkidle' });
    }
}

module.exports = BasePage;
