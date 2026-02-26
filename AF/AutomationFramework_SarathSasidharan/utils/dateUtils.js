/**
 * Date Utility Functions
 * Handles date operations for test automation
 */

/**
 * Get today's date in YYYY-MM-DD format
 * @returns {string} Today's date
 */
function getToday() {
    const today = new Date();
    return formatDate(today);
}

/**
 * Get tomorrow's date
 * @returns {string} Tomorrow's date
 */
function getTomorrow() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return formatDate(tomorrow);
}

/**
 * Get date N days from today
 * @param {number} days - Number of days
 * @returns {string} Future date
 */
function getDateInDays(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return formatDate(date);
}

/**
 * Get date N days ago
 * @param {number} days - Number of days
 * @returns {string} Past date
 */
function getDateDaysAgo(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return formatDate(date);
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
 * Get date in DD-MM-YYYY format
 * @param {Date} date - Date object
 * @returns {string} Formatted date
 */
function formatDateDDMMYYYY(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${day}-${month}-${year}`;
}

/**
 * Check if date is in the past
 * @param {string} date - Date string (YYYY-MM-DD)
 * @returns {boolean} True if past date
 */
function isPastDate(date) {
    const inputDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate < today;
}

/**
 * Check if date is in the future
 * @param {string} date - Date string (YYYY-MM-DD)
 * @returns {boolean} True if future date
 */
function isFutureDate(date) {
    const inputDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate > today;
}

/**
 * Get current month name
 * @returns {string} Month name
 */
function getCurrentMonth() {
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[new Date().getMonth()];
}

module.exports = {
    getToday,
    getTomorrow,
    getDateInDays,
    getDateDaysAgo,
    formatDate,
    formatDateDDMMYYYY,
    isPastDate,
    isFutureDate,
    getCurrentMonth,
};
