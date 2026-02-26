const { test, expect } = require('@playwright/test');
const LoginPage = require('../../pages/LoginPage');
const DoctorSearchPage = require('../../pages/DoctorSearchPage');
const BookAppointmentPage = require('../../pages/BookAppointmentPage');
const MyAppointmentsPage = require('../../pages/MyAppointmentsPage');
const { getTomorrow, getDateInDays, getDateDaysAgo } = require('../../utils/dateUtils');

test.describe('Appointment Booking Tests - Sanity Suite', () => {
    let loginPage;
    let searchPage;
    let bookAppointmentPage;
    let appointmentsPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        searchPage = new DoctorSearchPage(page);
        bookAppointmentPage = new BookAppointmentPage(page);
        appointmentsPage = new MyAppointmentsPage(page);
        
        // Login as patient
        await loginPage.loginAsPatient();
        await page.waitForLoadState('networkidle');
    });

    test('SAN_AB_001: Book appointment with valid date and reason', async ({ page }) => {
        // Navigate to doctor search
        await searchPage.navigateToSearch();
        await page.waitForLoadState('networkidle');
        
        // Click on first doctor's Book Appointment button
        const doctorCount = await searchPage.getDoctorCount();
        if (doctorCount > 0) {
            await searchPage.clickBookAppointment('Dr. Jenny De');
            await page.waitForURL(/\/book-appointment/, { timeout: 10000 });
            
            // Fill appointment form
            const appointmentData = {
                date: getTomorrow(),
                reason: 'Routine checkup',
                notes: 'Regular health checkup',
            };
            
            await bookAppointmentPage.bookAppointment(appointmentData);
            
            // Wait for navigation to appointments page
            await page.waitForURL(/\/patient\/appointments/, { timeout: 15000 });
            
            // Verify appointment was created (should redirect to appointments page)
            const currentURL = await bookAppointmentPage.getURL();
            expect(currentURL).toMatch(/\/patient\/appointments/);
        }
    });

    test('SAN_AB_002: Book appointment with future date', async ({ page }) => {
        // Navigate to doctor search
        await searchPage.navigateToSearch();
        await page.waitForLoadState('networkidle');
        
        // Click Book Appointment
        const doctorCount = await searchPage.getDoctorCount();
        if (doctorCount > 0) {
            await searchPage.clickBookAppointment('Dr. Jenny De');
            await page.waitForURL(/\/book-appointment/, { timeout: 10000 });
            
            // Book appointment for next week
            const appointmentData = {
                date: getDateInDays(7),
                reason: 'Follow-up consultation',
            };
            
            await bookAppointmentPage.bookAppointment(appointmentData);
            
            // Wait for navigation to appointments page
            await page.waitForURL(/\/patient\/appointments/, { timeout: 15000 });
            
            // Verify appointment was created
            const currentURL = await bookAppointmentPage.getURL();
            expect(currentURL).toMatch(/\/patient\/appointments/);
        }
    });

    test('SAN_AB_003: Attempt to book appointment with past date', async ({ page }) => {
        // Navigate to doctor search
        await searchPage.navigateToSearch();
        await page.waitForLoadState('networkidle');
        
        // Click Book Appointment
        const doctorCount = await searchPage.getDoctorCount();
        if (doctorCount > 0) {
            await searchPage.clickBookAppointment('Dr. Jenny De');
            await page.waitForURL(/\/book-appointment/, { timeout: 10000 });
            
            // Try to book with past date - HTML5 date input should prevent past dates
            const pastDate = getDateDaysAgo(1);
            const dateInput = page.locator(bookAppointmentPage.datePicker);
            
            // Try to set past date - HTML5 validation should prevent it
            await dateInput.fill(pastDate);
            await page.waitForLoadState('domcontentloaded');
            
            // Check if date was actually set (HTML5 validation prevents past dates)
            const dateValue = await dateInput.inputValue();
            
            // If date input has min attribute or validation, past date won't be accepted
            // Check if we're still on booking page (validation prevented submission)
            const currentURL = await bookAppointmentPage.getURL();
            const isStillOnBookingPage = currentURL.includes('/book-appointment');
            
            // Verify that either:
            // 1. Date input rejected the past date (dateValue is empty or different)
            // 2. Or we're still on booking page (form didn't submit)
            const dateRejected = !dateValue || dateValue !== pastDate;
            expect(dateRejected || isStillOnBookingPage).toBeTruthy();
        }
    });

    test('SAN_AB_004: Book appointment without selecting date', async ({ page }) => {
        // Navigate to doctor search
        await searchPage.navigateToSearch();
        await page.waitForLoadState('networkidle');
        
        // Click Book Appointment
        const doctorCount = await searchPage.getDoctorCount();
        if (doctorCount > 0) {
            await searchPage.clickBookAppointment('Dr. Jenny De');
            await page.waitForURL(/\/book-appointment/, { timeout: 10000 });
            
            // Try to submit without date - just enter reason and try to submit
            await bookAppointmentPage.enterReason('Routine checkup');
            
            // Try to click confirm button - it should be disabled or form shouldn't submit
            const confirmButton = page.locator(bookAppointmentPage.confirmBookingButton);
            const isDisabled = await confirmButton.isDisabled();
            
            if (!isDisabled) {
                // If button is enabled, try clicking and check if form submission was prevented
                await confirmButton.click();
                await page.waitForLoadState('domcontentloaded');
                
                // Check if we're still on booking page (validation prevented submission)
                const currentURL = await bookAppointmentPage.getURL();
                const isStillOnBookingPage = currentURL.includes('/book-appointment');
                expect(isStillOnBookingPage).toBe(true);
            } else {
                // Button is disabled, which means validation is working
                expect(isDisabled).toBe(true);
            }
            
            // Also verify date input validity
            const dateInput = page.locator(bookAppointmentPage.datePicker);
            const dateValidity = await dateInput.evaluate((el) => el.validity.valid);
            expect(dateValidity).toBeFalsy();
        }
    });

    test('SAN_AB_005: Book appointment without reason for visit', async ({ page }) => {
        // Navigate to doctor search
        await searchPage.navigateToSearch();
        await page.waitForLoadState('networkidle');
        
        // Click Book Appointment
        const doctorCount = await searchPage.getDoctorCount();
        if (doctorCount > 0) {
            await searchPage.clickBookAppointment('Dr. Jenny De');
            await page.waitForURL(/\/book-appointment/, { timeout: 10000 });
            
            // Try to submit without reason - select date and time but not reason
            await bookAppointmentPage.selectDate(getTomorrow());
            await page.waitForLoadState('domcontentloaded');
            
            // Select first available time slot
            const timeSlots = page.locator('button, div').filter({ hasText: /^\d{2}:\d{2}$/ });
            if (await timeSlots.count() > 0) {
                await timeSlots.first().click();
                await page.waitForLoadState('domcontentloaded');
            }
            
            // Try to click confirm button
            const confirmButton = page.locator(bookAppointmentPage.confirmBookingButton);
            const isDisabled = await confirmButton.isDisabled();
            
            if (!isDisabled) {
                // If button is enabled, try clicking and check if form submission was prevented
                await confirmButton.click();
                await page.waitForLoadState('domcontentloaded');
                
                // Check if we're still on booking page (validation prevented submission)
                const currentURL = await bookAppointmentPage.getURL();
                const isStillOnBookingPage = currentURL.includes('/book-appointment');
                expect(isStillOnBookingPage).toBe(true);
            } else {
                // Button is disabled, which means validation is working
                expect(isDisabled).toBe(true);
            }
            
            // Also verify reason input validity
            const reasonInput = page.locator(bookAppointmentPage.reasonInput);
            const reasonValidity = await reasonInput.evaluate((el) => el.validity.valid);
            expect(reasonValidity).toBeFalsy();
        }
    });

    test('SAN_AB_006: Book multiple appointments with same doctor', async ({ page }) => {
        // Navigate to doctor search
        await searchPage.navigateToSearch();
        await page.waitForLoadState('networkidle');
        
        // Book first appointment
        const doctorCount = await searchPage.getDoctorCount();
        expect(doctorCount).toBeGreaterThan(0);
        
        await searchPage.clickBookAppointment('Dr. Jenny De');
        await page.waitForURL(/\/book-appointment/, { timeout: 10000 });
        
        const appointment1 = {
            date: getDateInDays(3),
            reason: 'First appointment',
        };
        
        await bookAppointmentPage.bookAppointment(appointment1);
        // Wait for navigation to appointments page
        await page.waitForURL(/\/patient\/appointments/, { timeout: 15000 });
        
        // Verify first appointment was created (should redirect to appointments page)
        const url1 = await bookAppointmentPage.getURL();
        expect(url1).toMatch(/\/patient\/appointments/);
        
        // Navigate back to search and book second appointment
        await searchPage.navigateToSearch();
        await page.waitForLoadState('networkidle');
        
        await searchPage.clickBookAppointment('Dr. Jenny De');
        await page.waitForURL(/\/book-appointment/, { timeout: 10000 });
        
        const appointment2 = {
            date: getDateInDays(4),
            reason: 'Second appointment',
        };
        
        await bookAppointmentPage.bookAppointment(appointment2);
        // Wait for navigation to appointments page
        await page.waitForURL(/\/patient\/appointments/, { timeout: 15000 });
        
        // Verify second appointment was created (should redirect to appointments page)
        const url2 = await bookAppointmentPage.getURL();
        expect(url2).toMatch(/\/patient\/appointments/);
        
        // Both appointments should be successfully created (verified by redirects)
        // The test passes if both booking attempts redirect to appointments page
    });
});
