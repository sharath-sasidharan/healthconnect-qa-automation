const BasePage = require('./BasePage');

/**
 * MedicalRecordsPage - Page Object for Medical Records Management
 * Handles viewing, uploading, and managing medical records
 */
class MedicalRecordsPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Filter tabs
        this.allTab = 'button:has-text("All")';
        this.labReportsTab = 'button:has-text("Lab Reports")';
        this.prescriptionsTab = 'button:has-text("Prescriptions")';
        this.scansTab = 'button:has-text("Scans")';
        
        // Actions
        this.uploadButton = 'button:has-text("+ Upload Record")';
        this.uploadModal = '.upload-modal, [data-testid="upload-modal"]';
        this.recordTitleInput = 'input[name="title"], input[placeholder*="Title"]';
        this.recordTypeDropdown = 'select[name="type"]';
        this.recordDateInput = 'input[type="date"], input[name="date"]';
        this.descriptionTextarea = 'textarea[name="description"], textarea[placeholder*="Description"]';
        this.fileInput = 'input[type="file"]';
        this.submitButton = 'button:has-text("Submit"), button[type="submit"]';
        
        // Record cards - use more specific selector: cards that have h3 (title) and delete button
        this.recordCards = 'div:has(h3):has(button:has-text("Delete"))'; // Cards with title and delete button
        this.recordTitle = 'h3';
        this.recordType = 'div:has-text("Lab Report"), div:has-text("Prescription"), div:has-text("Scan"), div:has-text("Medical History")';
        this.recordDate = 'p:has-text("📅")';
        this.recordDescription = 'p:not(:has-text("📅")):not(:has-text("📎"))';
        this.fileAttachedLink = 'p:has-text("📎")';
        this.deleteButton = 'button:has-text("Delete")';
        
        // Page title
        this.pageTitle = 'h1, h2, .page-title';
    }

    /**
     * Navigate to medical records page
     */
    async navigateToRecords() {
        await this.navigate('/patient/medical-records');
    }

    /**
     * Filter records by type
     * @param {string} type - 'All', 'Lab Reports', 'Prescriptions', 'Scans'
     */
    async filterByType(type) {
        const tabMap = {
            'All': this.allTab,
            'Lab Reports': this.labReportsTab,
            'Prescriptions': this.prescriptionsTab,
            'Scans': this.scansTab,
        };
        
        await this.click(tabMap[type]);
        await this.wait(2000); // Wait for filter to apply
    }

    /**
     * Click upload record button
     */
    async clickUploadRecord() {
        await this.click(this.uploadButton);
    }

    /**
     * Upload a medical record
     * @param {Object} recordData - Record data
     */
    async uploadRecord(recordData) {
        await this.clickUploadRecord();
        
        if (recordData.title) {
            await this.fill(this.recordTitleInput, recordData.title);
        }
        
        if (recordData.type) {
            await this.selectDropdown(this.recordTypeDropdown, recordData.type);
        }
        
        if (recordData.date) {
            await this.fill(this.recordDateInput, recordData.date);
        }
        
        if (recordData.description) {
            await this.fill(this.descriptionTextarea, recordData.description);
        }
        
        if (recordData.filePath) {
            await this.page.setInputFiles(this.fileInput, recordData.filePath);
        }
        
        await this.click(this.submitButton);
    }

    /**
     * Get number of records displayed
     * @returns {Promise<number>} Record count
     */
    async getRecordCount() {
        // Count cards that have h3 (title) and delete button
        const cards = this.page.locator(this.recordCards);
        return await cards.count();
    }

    /**
     * Get record details
     * @param {number} index - Card index (0-based)
     * @returns {Promise<Object>} Record details
     */
    async getRecordDetails(index) {
        // Use the recordCards selector
        const cards = this.page.locator(this.recordCards);
        const card = cards.nth(index);
        const cardText = await card.textContent();
        return {
            title: await card.locator(this.recordTitle).textContent().catch(() => ''),
            type: await card.locator(this.recordType).first().textContent().catch(() => ''),
            date: await card.locator(this.recordDate).first().textContent().catch(() => ''),
            description: await card.locator(this.recordDescription).first().textContent().catch(() => ''),
        };
    }

    /**
     * Delete a record
     * @param {number} index - Record card index
     */
    async deleteRecord(index) {
        // Get all record cards
        const cards = this.page.locator(this.recordCards);
        const cardCount = await cards.count();
        
        if (index >= cardCount) {
            throw new Error(`Record card index ${index} is out of range. Total cards: ${cardCount}`);
        }
        
        // Set up dialog handler BEFORE clicking
        const dialogPromise = new Promise((resolve) => {
            this.page.once('dialog', async (dialog) => {
                await dialog.accept();
                resolve();
            });
        });
        
        // Get the specific card
        const card = cards.nth(index);
        
        // Find Delete button within this specific card only (use first() to ensure strict mode)
        const deleteButton = card.locator(this.deleteButton).first();
        
        // Wait for button to be visible and enabled
        await deleteButton.waitFor({ state: 'visible', timeout: 5000 });
        
        // Click and wait for dialog to be handled
        await Promise.all([
            dialogPromise,
            deleteButton.click()
        ]);
        
        // Wait for deletion to complete (record to be removed from DOM)
        await this.wait(2000);
    }
}

module.exports = MedicalRecordsPage;
