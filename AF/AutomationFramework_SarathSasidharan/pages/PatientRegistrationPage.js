const BasePage = require('./BasePage');

/**
 * PatientRegistrationPage - Page Object for Patient Registration
 * Handles patient signup form interactions
 */
class PatientRegistrationPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Locators
        this.roleDropdown = 'select[name="role"]';
        this.firstNameInput = 'input[name="firstName"]';
        this.lastNameInput = 'input[name="lastName"]';
        this.emailInput = 'input[name="email"], input[type="email"]';
        this.passwordInput = 'input[name="password"]';
        this.confirmPasswordInput = 'input[name="confirmPassword"]';
        this.phoneInput = 'input[name="phone"]';
        this.genderDropdown = 'select[name="gender"]';
        this.dateOfBirthInput = 'input[type="date"]';
        this.createAccountButton = 'button:has-text("Create Account"), button[type="submit"]';
        this.loginLink = 'a:has-text("Login"), a:has-text("Already have an account")';
        this.errorMessage = '.alert.alert-error, div.alert.alert-error';
    }

    /**
     * Navigate to registration page
     */
    async navigateToRegistration() {
        await this.navigate('/register');
        // Wait for registration form to be visible
        await this.waitForElement(this.roleDropdown, 15000);
    }

    /**
     * Select role (Patient or Doctor)
     * @param {string} role - 'Patient' or 'Doctor'
     */
    async selectRole(role) {
        await this.selectDropdown(this.roleDropdown, role);
    }

    /**
     * Fill patient registration form
     * @param {Object} patientData - Patient data object
     */
    async fillPatientForm(patientData) {
        if (patientData.role) {
            await this.selectRole(patientData.role);
        }
        
        if (patientData.firstName) {
            await this.fill(this.firstNameInput, patientData.firstName);
        }
        
        if (patientData.lastName) {
            await this.fill(this.lastNameInput, patientData.lastName);
        }
        
        if (patientData.email) {
            await this.fill(this.emailInput, patientData.email);
        }
        
        if (patientData.password) {
            await this.fill(this.passwordInput, patientData.password);
        }
        
        if (patientData.confirmPassword) {
            await this.fill(this.confirmPasswordInput, patientData.confirmPassword);
        }
        
        if (patientData.phone) {
            await this.fill(this.phoneInput, patientData.phone);
        }
        
        if (patientData.gender) {
            await this.selectDropdown(this.genderDropdown, patientData.gender);
        }
        
        if (patientData.dateOfBirth) {
            try {
                // Check if dateOfBirth field exists before filling
                const dateFieldExists = await this.isVisible(this.dateOfBirthInput);
                if (dateFieldExists) {
                    await this.fill(this.dateOfBirthInput, patientData.dateOfBirth);
                }
            } catch (error) {
                // If dateOfBirth field is not found, continue (might not be required for all roles)
                console.log('Date of birth field not found, skipping...');
            }
        }
    }

    /**
     * Register a new patient
     * @param {Object} patientData - Patient data
     */
    async registerPatient(patientData) {
        await this.navigateToRegistration();
        await this.fillPatientForm(patientData);
        await this.click(this.createAccountButton);
    }

    /**
     * Get error message
     * @returns {Promise<string>} Error message text
     */
    async getErrorMessage() {
        try {
            // Wait for error message to appear
            await this.page.waitForSelector('.alert.alert-error', { timeout: 5000, state: 'visible' });
            return await this.getText('.alert.alert-error');
        } catch (error) {
            // Try alternative selector
            try {
                const errorElement = this.page.locator('text=/error|invalid|already exists|required/i').first();
                if (await errorElement.isVisible({ timeout: 2000 })) {
                    return await errorElement.textContent();
                }
            } catch {
                // Check for HTML5 validation messages
                try {
                    const validationInfo = await this.page.evaluate(() => {
                        const invalidInputs = document.querySelectorAll('input:invalid, select:invalid, textarea:invalid');
                        if (invalidInputs.length > 0) {
                            const messages = Array.from(invalidInputs).map(el => {
                                const fieldName = el.name || el.id || el.placeholder || 'field';
                                return `${fieldName}: ${el.validationMessage}`;
                            });
                            return messages.join('; ');
                        }
                        // Check if form submission was prevented (still on registration page)
                        const form = document.querySelector('form');
                        if (form) {
                            // Check if any required fields are empty
                            const requiredFields = form.querySelectorAll('[required]');
                            const emptyRequired = Array.from(requiredFields).filter(field => !field.value);
                            if (emptyRequired.length > 0) {
                                const fieldNames = emptyRequired.map(f => f.name || f.id || 'field').join(', ');
                                return `Required fields missing: ${fieldNames}`;
                            }
                        }
                        return '';
                    });
                    if (validationInfo) {
                        return validationInfo;
                    }
                } catch {
                    // Return empty if no error found
                }
            }
            return '';
        }
    }
    
    /**
     * Check if form validation prevented submission (still on registration page)
     * @returns {Promise<boolean>} True if still on registration page
     */
    async isStillOnRegistrationPage() {
        const currentURL = await this.getURL();
        return currentURL.includes('/register');
    }

    /**
     * Click login link
     */
    async clickLoginLink() {
        await this.click(this.loginLink);
    }
}

module.exports = PatientRegistrationPage;
