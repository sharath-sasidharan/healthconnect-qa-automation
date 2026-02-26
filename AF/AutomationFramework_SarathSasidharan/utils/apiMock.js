/**
 * API Mocking Utility
 * Intercept and mock API calls for faster, more stable tests
 */

class ApiMock {
    constructor(page) {
        this.page = page;
        this.interceptedRoutes = [];
    }

    /**
     * Mock API response
     * @param {string|RegExp} urlPattern - URL pattern to intercept
     * @param {Object} response - Mock response data
     * @param {number} status - HTTP status code (default: 200)
     */
    async mockResponse(urlPattern, response, status = 200) {
        await this.page.route(urlPattern, async route => {
            await route.fulfill({
                status,
                contentType: 'application/json',
                body: JSON.stringify(response),
            });
        });
        this.interceptedRoutes.push({ pattern: urlPattern, response, status });
    }

    /**
     * Mock API with delay (for testing loading states)
     * @param {string|RegExp} urlPattern - URL pattern to intercept
     * @param {Object} response - Mock response data
     * @param {number} delay - Delay in milliseconds
     * @param {number} status - HTTP status code
     */
    async mockResponseWithDelay(urlPattern, response, delay = 1000, status = 200) {
        await this.page.route(urlPattern, async route => {
            await new Promise(resolve => setTimeout(resolve, delay));
            await route.fulfill({
                status,
                contentType: 'application/json',
                body: JSON.stringify(response),
            });
        });
    }

    /**
     * Mock API error response
     * @param {string|RegExp} urlPattern - URL pattern to intercept
     * @param {number} status - HTTP error status code
     * @param {string} errorMessage - Error message
     */
    async mockError(urlPattern, status = 500, errorMessage = 'Internal Server Error') {
        await this.page.route(urlPattern, async route => {
            await route.fulfill({
                status,
                contentType: 'application/json',
                body: JSON.stringify({ error: errorMessage }),
            });
        });
    }

    /**
     * Abort API call
     * @param {string|RegExp} urlPattern - URL pattern to abort
     */
    async abortRequest(urlPattern) {
        await this.page.route(urlPattern, route => route.abort());
    }

    /**
     * Wait for API call and capture response
     * @param {string|RegExp} urlPattern - URL pattern to wait for
     * @param {number} timeout - Timeout in milliseconds
     * @returns {Promise<Object>} Response object
     */
    async waitForApiCall(urlPattern, timeout = 10000) {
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
     * Clear all mocked routes
     */
    async clearMocks() {
        for (const route of this.interceptedRoutes) {
            await this.page.unroute(route.pattern);
        }
        this.interceptedRoutes = [];
    }

    /**
     * Log all network requests (for debugging)
     * @param {boolean} enable - Enable/disable logging
     */
    async logNetworkRequests(enable = true) {
        if (enable) {
            this.page.on('request', request => {
                console.log(`→ ${request.method()} ${request.url()}`);
            });
            this.page.on('response', response => {
                console.log(`← ${response.status()} ${response.url()}`);
            });
        }
    }
}

module.exports = ApiMock;
