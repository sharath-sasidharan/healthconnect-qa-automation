/**
 * Page Object Fixtures
 * Reusable fixtures for page objects
 */

const { test as base } = require('@playwright/test');
const PatientRegistrationPage = require('../pages/PatientRegistrationPage');
const DoctorRegistrationPage = require('../pages/DoctorRegistrationPage');
const PatientDashboardPage = require('../pages/PatientDashboardPage');
const DoctorDashboardPage = require('../pages/DoctorDashboardPage');
const DoctorSearchPage = require('../pages/DoctorSearchPage');
const BookAppointmentPage = require('../pages/BookAppointmentPage');
const MyAppointmentsPage = require('../pages/MyAppointmentsPage');
const PaymentPage = require('../pages/PaymentPage');
const MedicalRecordsPage = require('../pages/MedicalRecordsPage');

/**
 * Extend base test with page object fixtures
 */
const test = base.extend({
    patientRegistrationPage: async ({ page }, use) => {
        await use(new PatientRegistrationPage(page));
    },

    doctorRegistrationPage: async ({ page }, use) => {
        await use(new DoctorRegistrationPage(page));
    },

    patientDashboardPage: async ({ page }, use) => {
        await use(new PatientDashboardPage(page));
    },

    doctorDashboardPage: async ({ page }, use) => {
        await use(new DoctorDashboardPage(page));
    },

    doctorSearchPage: async ({ page }, use) => {
        await use(new DoctorSearchPage(page));
    },

    bookAppointmentPage: async ({ page }, use) => {
        await use(new BookAppointmentPage(page));
    },

    appointmentsPage: async ({ page }, use) => {
        await use(new MyAppointmentsPage(page));
    },

    paymentPage: async ({ page }, use) => {
        await use(new PaymentPage(page));
    },

    medicalRecordsPage: async ({ page }, use) => {
        await use(new MedicalRecordsPage(page));
    },
});

module.exports = { test };
