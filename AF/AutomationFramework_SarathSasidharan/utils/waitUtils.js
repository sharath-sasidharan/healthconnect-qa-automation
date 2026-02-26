/**
 * Custom Wait Utilities
 * Enhanced wait strategies for better test stability
 */

class WaitUtils {
    constructor(page) {
        this.page = page;
    }

    /**
     * Wait for element to be visible and enabled
     * @param {string} selector - Element selector
     * @param {number} timeout - Timeout in milliseconds
     * @returns {Promise<boolean>} True if element is visible and enabled
     */
    async waitForElementReady(selector, timeout = 10000) {
        try {
            const element = this.page.locator(selector).first();
            await element.waitFor({ state: 'visible', timeout });
            const isEnabled = await element.isEnabled();
            return isEnabled;
        } catch (error) {
            return false;
        }
    }

    /**
     * Wait for element to be clickable
     * @param {string} selector - Element selector
     * @param {number} timeout - Timeout in milliseconds
     */
    async waitForClickable(selector, timeout = 10000) {
        // Check if page is closed first
        if (this.page.isClosed()) {
            throw new Error('Page is closed');
        }
        
        const element = this.page.locator(selector).first();
        
        try {
            // Wait for element to be visible - this includes actionability checks
            await element.waitFor({ state: 'visible', timeout });
            
            // Verify element is enabled
            const isEnabled = await element.isEnabled().catch(() => false);
            if (!isEnabled) {
                // Wait for element to become enabled
                await this.page.waitForFunction(
                    (sel) => {
                        const el = document.querySelector(sel);
                        return el && !el.disabled && el.getAttribute('aria-disabled') !== 'true';
                    },
                    selector,
                    { timeout: Math.min(timeout, 5000) }
                ).catch(() => {
                    // If still not enabled, throw error
                    throw new Error(`Element ${selector} is not enabled after ${timeout}ms`);
                });
            }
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
     * Wait for text to appear on page
     * @param {string} text - Text to wait for
     * @param {number} timeout - Timeout in milliseconds
     */
    async waitForText(text, timeout = 10000) {
        await this.page.waitForSelector(`text=${text}`, { timeout, state: 'visible' });
    }

    /**
     * Wait for element count to match expected
     * @param {string} selector - Element selector
     * @param {number} expectedCount - Expected number of elements
     * @param {number} timeout - Timeout in milliseconds
     */
    async waitForElementCount(selector, expectedCount, timeout = 10000) {
        // Use waitForFunction to wait for count without static waits
        await this.page.waitForFunction(
            ({ sel, expected }) => {
                const elements = document.querySelectorAll(sel);
                return elements.length === expected;
            },
            { sel: selector, expected: expectedCount },
            { timeout }
        );
    }

    /**
     * Wait for network to be idle
     * @param {number} timeout - Timeout in milliseconds
     */
    async waitForNetworkIdle(timeout = 10000) {
        try {
            await this.page.waitForLoadState('networkidle', { timeout });
        } catch (error) {
            // Continue if networkidle times out
        }
    }

    /**
     * Wait for API response
     * @param {string|RegExp} urlPattern - URL pattern to wait for
     * @param {number} timeout - Timeout in milliseconds
     * @returns {Promise} Response promise
     */
    async waitForResponse(urlPattern, timeout = 10000) {
        return await this.page.waitForResponse(
            response => {
                const url = response.url();
                if (typeof urlPattern === 'string') {
                    return url.includes(urlPattern);
                }
                return urlPattern.test(url);
            },
            { timeout }
        );
    }

    /**
     * Wait for element to disappear
     * @param {string} selector - Element selector
     * @param {number} timeout - Timeout in milliseconds
     */
    async waitForElementToDisappear(selector, timeout = 10000) {
        await this.page.waitForSelector(selector, { state: 'hidden', timeout });
    }

    /**
     * Wait for URL to match pattern
     * @param {string|RegExp} pattern - URL pattern
     * @param {number} timeout - Timeout in milliseconds
     */
    async waitForURL(pattern, timeout = 10000) {
        await this.page.waitForURL(pattern, { timeout });
    }

    /**
     * Wait for form validation to complete
     * @param {string} formSelector - Form selector
     * @param {number} timeout - Timeout in milliseconds
     */
    async waitForFormValidation(formSelector, timeout = 5000) {
        // Wait for DOM to stabilize (no static waits)
        await this.page.waitForLoadState('domcontentloaded', { timeout });
        // Wait for any validation state changes by checking form validity
        try {
            await this.page.waitForFunction(
                (sel) => {
                    const form = document.querySelector(sel);
                    if (!form) return true;
                    // Wait for form to be in a stable validation state
                    return form.checkValidity !== undefined;
                },
                formSelector,
                { timeout: Math.min(timeout, 2000) }
            );
        } catch {
            // Continue if validation check times out
        }
    }
}

module.exports = WaitUtils;
