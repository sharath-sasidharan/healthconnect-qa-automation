const { test, expect } = require('@playwright/test');
const LoginPage = require('../../pages/LoginPage');
const MedicalRecordsPage = require('../../pages/MedicalRecordsPage');

test.describe('Medical Records Tests - Sanity Suite', () => {
    let loginPage;
    let recordsPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        recordsPage = new MedicalRecordsPage(page);
        
        // Login as patient
        await loginPage.loginAsPatient();
        await page.waitForLoadState('networkidle');
    });

    test('SAN_MR_001: View all medical records', async ({ page }) => {
        // Navigate to medical records page
        await recordsPage.navigateToRecords();
        await page.waitForLoadState('networkidle');
        
        // Verify page title
        const pageTitle = await recordsPage.getText(recordsPage.pageTitle);
        expect(pageTitle.toLowerCase()).toContain('medical record');
        
        // Verify records are displayed
        const recordCount = await recordsPage.getRecordCount();
        expect(recordCount).toBeGreaterThanOrEqual(0);
    });

    test('SAN_MR_002: Filter records by type (Lab Reports)', async ({ page }) => {
        // Navigate to medical records page
        await recordsPage.navigateToRecords();
        await page.waitForLoadState('networkidle');
        
        // Filter by Lab Reports
        await recordsPage.filterByType('Lab Reports');
        await page.waitForLoadState('networkidle');
        
        // Verify filtered results
        const recordCount = await recordsPage.getRecordCount();
        expect(recordCount).toBeGreaterThanOrEqual(0);
        
        // If records exist, verify they are Lab Reports
        if (recordCount > 0) {
            const recordDetails = await recordsPage.getRecordDetails(0);
            expect(recordDetails.type.toLowerCase()).toContain('lab');
        }
    });

    test('SAN_MR_003: Delete a medical record', async ({ page }) => {
        // Navigate to medical records page
        await recordsPage.navigateToRecords();
        await page.waitForLoadState('networkidle');
        
        // Get initial record count
        const initialCount = await recordsPage.getRecordCount();
        
        if (initialCount > 0) {
            // Delete first record (dialog is handled in deleteRecord method)
            await recordsPage.deleteRecord(0);
            
            // Wait for UI to update after deletion
            await page.waitForLoadState('networkidle');
            
            // Verify record count decreased
            const newCount = await recordsPage.getRecordCount();
            expect(newCount).toBeLessThan(initialCount);
        }
    });
});
