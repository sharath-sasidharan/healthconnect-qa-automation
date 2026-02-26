/**
 * Random Data Generator
 * Generates test data for automation tests
 */

const { generateRandomEmail, generateRandomPhone, generateRandomString } = require('./helpers');

/**
 * Generate random patient data
 * @returns {Object} Patient data object
 */
function generatePatientData() {
    const firstName = generateRandomString(6);
    const lastName = generateRandomString(6);
    
    return {
        firstName: firstName.charAt(0).toUpperCase() + firstName.slice(1),
        lastName: lastName.charAt(0).toUpperCase() + lastName.slice(1),
        email: generateRandomEmail('patient'),
        password: 'Test@123456',
        confirmPassword: 'Test@123456',
        phone: generateRandomPhone(),
        gender: ['Male', 'Female', 'Other'][Math.floor(Math.random() * 3)],
        dateOfBirth: '1990-01-15',
    };
}

/**
 * Generate random doctor data
 * @returns {Object} Doctor data object
 */
function generateDoctorData() {
    const patientData = generatePatientData();
    const specialties = [
        'Cardiology', 'Neurology', 'Gynecology', 'Psychiatry',
        'Dermatology', 'Orthopedics', 'Pediatrics', 'General Medicine'
    ];
    
    return {
        ...patientData,
        role: 'Doctor',
        specialty: specialties[Math.floor(Math.random() * specialties.length)],
        licenseNumber: `MED${Math.floor(Math.random() * 1000000)}`,
        qualification: ['MD', 'MBBS', 'MS', 'DM'][Math.floor(Math.random() * 4)],
        experience: Math.floor(Math.random() * 30) + 1,
        consultationFee: Math.floor(Math.random() * 5000) + 500,
        bio: `Experienced ${specialties[Math.floor(Math.random() * specialties.length)]} specialist with extensive practice.`,
    };
}

/**
 * Generate random appointment data
 * @param {string} doctorId - Doctor ID
 * @returns {Object} Appointment data object
 */
function generateAppointmentData(doctorId) {
    const reasons = [
        'Routine checkup',
        'Follow-up consultation',
        'General health check',
        'Symptom evaluation',
        'Prescription refill',
    ];
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return {
        doctorId: doctorId,
        date: formatDate(tomorrow),
        reason: reasons[Math.floor(Math.random() * reasons.length)],
        notes: 'Additional notes for the appointment',
    };
}

/**
 * Generate random payment data
 * @returns {Object} Payment data object
 */
function generatePaymentData() {
    const futureYear = new Date().getFullYear() + 2;
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    
    return {
        method: 'Credit Card',
        cardNumber: '4111111111111111', // Test card number
        cardHolderName: 'JOHN DOE',
        expiryMonth: month,
        expiryYear: futureYear.toString(),
        cvv: '123',
    };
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

module.exports = {
    generatePatientData,
    generateDoctorData,
    generateAppointmentData,
    generatePaymentData,
};
