/**
 * Test Data Factory
 * Generates realistic test data using Faker.js (when available) or fallback methods
 */

// Try to use Faker if available, otherwise use fallback
let faker = null;
try {
    faker = require('@faker-js/faker');
} catch (e) {
    // Faker not installed, will use fallback methods
}

const testConfig = require('../test-data/testConfig.json');

class TestDataFactory {
    constructor() {
        this.faker = faker;
    }

    /**
     * Generate random patient data
     * @param {Object} overrides - Override specific fields
     * @returns {Object} Patient data object
     */
    generatePatient(overrides = {}) {
        if (this.faker) {
            return {
                role: 'Patient',
                firstName: overrides.firstName || this.faker.person.firstName(),
                lastName: overrides.lastName || this.faker.person.lastName(),
                email: overrides.email || this.faker.internet.email().toLowerCase(),
                password: overrides.password || testConfig.testData.defaultPassword,
                confirmPassword: overrides.confirmPassword || testConfig.testData.defaultPassword,
                phone: overrides.phone || this.faker.phone.number('##########'),
                gender: overrides.gender || this.faker.helpers.arrayElement(testConfig.genders),
                dateOfBirth: overrides.dateOfBirth || this.faker.date.birthdate({ min: 18, max: 80, mode: 'age' }).toISOString().split('T')[0],
                ...overrides
            };
        } else {
            // Fallback to existing random generator
            const { generateRandomEmail, generateRandomPhone } = require('./helpers');
            return {
                role: 'Patient',
                firstName: overrides.firstName || 'Test',
                lastName: overrides.lastName || 'Patient',
                email: overrides.email || generateRandomEmail('patient'),
                password: overrides.password || testConfig.testData.defaultPassword,
                confirmPassword: overrides.confirmPassword || testConfig.testData.defaultPassword,
                phone: overrides.phone || generateRandomPhone(),
                gender: overrides.gender || testConfig.testData.defaultGender,
                dateOfBirth: overrides.dateOfBirth || testConfig.testData.defaultDateOfBirth,
                ...overrides
            };
        }
    }

    /**
     * Generate random doctor data
     * @param {Object} overrides - Override specific fields
     * @returns {Object} Doctor data object
     */
    generateDoctor(overrides = {}) {
        if (this.faker) {
            return {
                role: 'Doctor',
                firstName: overrides.firstName || this.faker.person.firstName(),
                lastName: overrides.lastName || this.faker.person.lastName(),
                email: overrides.email || this.faker.internet.email().toLowerCase(),
                password: overrides.password || testConfig.testData.defaultPassword,
                confirmPassword: overrides.confirmPassword || testConfig.testData.defaultPassword,
                phone: overrides.phone || this.faker.phone.number('##########'),
                gender: overrides.gender || this.faker.helpers.arrayElement(testConfig.genders),
                dateOfBirth: overrides.dateOfBirth || this.faker.date.birthdate({ min: 30, max: 70, mode: 'age' }).toISOString().split('T')[0],
                specialty: overrides.specialty || this.faker.helpers.arrayElement(testConfig.specialties),
                licenseNumber: overrides.licenseNumber || `MED${this.faker.string.alphanumeric(6).toUpperCase()}`,
                qualification: overrides.qualification || this.faker.helpers.arrayElement(testConfig.qualifications),
                experience: overrides.experience || this.faker.number.int({ min: 1, max: 30 }).toString(),
                consultationFee: overrides.consultationFee || this.faker.number.int({ min: 500, max: 5000 }).toString(),
                bio: overrides.bio || this.faker.lorem.paragraph(),
                ...overrides
            };
        } else {
            // Fallback to existing random generator
            const { generateRandomEmail, generateRandomPhone } = require('./helpers');
            return {
                role: 'Doctor',
                firstName: overrides.firstName || 'Test',
                lastName: overrides.lastName || 'Doctor',
                email: overrides.email || generateRandomEmail('doctor'),
                password: overrides.password || testConfig.testData.defaultPassword,
                confirmPassword: overrides.confirmPassword || testConfig.testData.defaultPassword,
                phone: overrides.phone || generateRandomPhone(),
                gender: overrides.gender || testConfig.testData.defaultGender,
                dateOfBirth: overrides.dateOfBirth || '1985-05-20',
                specialty: overrides.specialty || testConfig.specialties[0],
                licenseNumber: overrides.licenseNumber || `MED${Date.now()}`,
                qualification: overrides.qualification || testConfig.qualifications[0],
                experience: overrides.experience || '10',
                consultationFee: overrides.consultationFee || '1000',
                bio: overrides.bio || 'Experienced doctor with extensive practice.',
                ...overrides
            };
        }
    }

    /**
     * Generate appointment data
     * @param {Object} overrides - Override specific fields
     * @returns {Object} Appointment data object
     */
    generateAppointment(overrides = {}) {
        const { getFutureDate, formatDate } = require('./helpers');
        const futureDate = getFutureDate(overrides.daysAhead || 7);
        
        return {
            date: overrides.date || formatDate(futureDate),
            reason: overrides.reason || 'Routine checkup',
            notes: overrides.notes || 'Regular health checkup appointment',
            ...overrides
        };
    }

    /**
     * Generate payment card data
     * @param {Object} overrides - Override specific fields
     * @returns {Object} Payment card data object
     */
    generateCardData(overrides = {}) {
        const futureYear = new Date().getFullYear() + 2;
        
        if (this.faker) {
            return {
                cardNumber: overrides.cardNumber || testConfig.cardData.validCard.cardNumber,
                cardHolderName: overrides.cardHolderName || this.faker.person.fullName().toUpperCase(),
                expiryMonth: overrides.expiryMonth || String(this.faker.number.int({ min: 1, max: 12 })).padStart(2, '0'),
                expiryYear: overrides.expiryYear || futureYear.toString(),
                cvv: overrides.cvv || this.faker.finance.creditCardCVV(),
                ...overrides
            };
        } else {
            return {
                cardNumber: overrides.cardNumber || testConfig.cardData.validCard.cardNumber,
                cardHolderName: overrides.cardHolderName || testConfig.cardData.validCard.cardHolderName,
                expiryMonth: overrides.expiryMonth || testConfig.cardData.validCard.expiryMonth,
                expiryYear: overrides.expiryYear || futureYear.toString(),
                cvv: overrides.cvv || testConfig.cardData.validCard.cvv,
                ...overrides
            };
        }
    }
}

module.exports = new TestDataFactory();
