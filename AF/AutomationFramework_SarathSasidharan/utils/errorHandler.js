/**
 * Error Handler Utility
 * Centralized error handling and reporting
 */

const logger = require('./logger');

class ErrorHandler {
    /**
     * Handle and log errors with context
     * @param {Error} error - Error object
     * @param {string} context - Context where error occurred
     * @param {Object} additionalInfo - Additional information
     */
    static handleError(error, context = 'Unknown', additionalInfo = {}) {
        const errorDetails = {
            message: error.message,
            stack: error.stack,
            context,
            ...additionalInfo
        };

        logger.error(`Error in ${context}:`, errorDetails);

        // Return formatted error for assertions
        return {
            message: `[${context}] ${error.message}`,
            details: errorDetails
        };
    }

    /**
     * Wrap async function with error handling
     * @param {Function} fn - Async function to wrap
     * @param {string} context - Context for error reporting
     * @returns {Function} Wrapped function
     */
    static wrapAsync(fn, context) {
        return async (...args) => {
            try {
                return await fn(...args);
            } catch (error) {
                ErrorHandler.handleError(error, context, { args });
                throw error;
            }
        };
    }

    /**
     * Retry function with exponential backoff
     * @param {Function} fn - Function to retry
     * @param {number} maxRetries - Maximum number of retries
     * @param {number} delay - Initial delay in milliseconds
     * @param {string} context - Context for logging
     * @returns {Promise} Function result
     */
    static async retry(fn, maxRetries = 3, delay = 1000, context = 'Retry') {
        let lastError;
        
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await fn();
            } catch (error) {
                lastError = error;
                if (attempt < maxRetries) {
                    const waitTime = delay * Math.pow(2, attempt - 1);
                    logger.warn(`${context} - Attempt ${attempt} failed, retrying in ${waitTime}ms...`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                } else {
                    logger.error(`${context} - All ${maxRetries} attempts failed`);
                }
            }
        }
        
        throw lastError;
    }

    /**
     * Validate test data before use
     * @param {Object} data - Data to validate
     * @param {Array} requiredFields - Required field names
     * @throws {Error} If validation fails
     */
    static validateTestData(data, requiredFields) {
        const missing = requiredFields.filter(field => !data[field]);
        if (missing.length > 0) {
            throw new Error(`Missing required fields: ${missing.join(', ')}`);
        }
    }
}

module.exports = ErrorHandler;
