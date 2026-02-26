/**
 * Validation Utilities
 * Common validation functions for test data
 */

/**
 * Validate email format
 * @param {string} email - Email address
 * @returns {boolean} True if valid
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate phone number format
 * @param {string} phone - Phone number
 * @returns {boolean} True if valid
 */
function isValidPhone(phone) {
    const phoneRegex = /^[\d\s\-\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

/**
 * Validate password strength
 * @param {string} password - Password
 * @param {number} minLength - Minimum length
 * @returns {boolean} True if valid
 */
function isValidPassword(password, minLength = 6) {
    return password && password.length >= minLength;
}

/**
 * Validate date format (YYYY-MM-DD)
 * @param {string} date - Date string
 * @returns {boolean} True if valid
 */
function isValidDateFormat(date) {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) return false;
    
    const d = new Date(date);
    return d instanceof Date && !isNaN(d);
}

/**
 * Validate card number (Luhn algorithm)
 * @param {string} cardNumber - Card number
 * @returns {boolean} True if valid
 */
function isValidCardNumber(cardNumber) {
    const cleaned = cardNumber.replace(/\s/g, '');
    if (!/^\d+$/.test(cleaned)) return false;
    
    let sum = 0;
    let isEven = false;
    
    for (let i = cleaned.length - 1; i >= 0; i--) {
        let digit = parseInt(cleaned[i]);
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

/**
 * Validate CVV
 * @param {string} cvv - CVV code
 * @returns {boolean} True if valid
 */
function isValidCVV(cvv) {
    return /^\d{3,4}$/.test(cvv);
}

module.exports = {
    isValidEmail,
    isValidPhone,
    isValidPassword,
    isValidDateFormat,
    isValidCardNumber,
    isValidCVV,
};
