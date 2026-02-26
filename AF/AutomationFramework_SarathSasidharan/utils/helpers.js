/**
 * Helper Utilities
 * Common utility functions for test automation
 */

/**
 * Generate random email address
 * @param {string} prefix - Email prefix
 * @returns {string} Random email
 */
function generateRandomEmail(prefix = 'test') {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `${prefix}_${timestamp}_${random}@test.com`;
}

/**
 * Generate random phone number
 * @returns {string} Random phone number
 */
function generateRandomPhone() {
    const random = Math.floor(Math.random() * 1000000000);
    return `555${random.toString().padStart(7, '0')}`;
}

/**
 * Generate random string
 * @param {number} length - String length
 * @returns {string} Random string
 */
function generateRandomString(length = 10) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

/**
 * Format date to YYYY-MM-DD
 * @param {Date} date - Date object
 * @returns {string} Formatted date
 */
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Get future date
 * @param {number} days - Number of days from today
 * @returns {Date} Future date
 */
function getFutureDate(days = 1) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
}

/**
 * Get past date
 * @param {number} days - Number of days ago
 * @returns {Date} Past date
 */
function getPastDate(days = 1) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
}

/**
 * Wait for a specific condition
 * @param {Function} condition - Condition function
 * @param {number} timeout - Timeout in milliseconds
 * @param {number} interval - Check interval in milliseconds
 * @returns {Promise<boolean>} True if condition met
 */
async function waitForCondition(condition, timeout = 10000, interval = 500) {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
        if (await condition()) {
            return true;
        }
        await new Promise(resolve => setTimeout(resolve, interval));
    }
    return false;
}

module.exports = {
    generateRandomEmail,
    generateRandomPhone,
    generateRandomString,
    formatDate,
    getFutureDate,
    getPastDate,
    waitForCondition,
};
