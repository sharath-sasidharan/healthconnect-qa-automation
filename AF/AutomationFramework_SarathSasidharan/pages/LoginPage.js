const BasePage = require('./BasePage');

/**
 * LoginPage - Page Object for Login functionality
 * Handles patient and doctor login operations
 */
class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Locators
        this.emailInput = 'input[type="email"], input[placeholder="Enter your email"]';
        this.passwordInput = 'input[type="password"], input[placeholder="Enter your password"]';
        this.loginButton = 'button:has-text("Login"), button[type="submit"]';
        this.signupLink = 'a:has-text("Sign up"), a[href*="signup"], a[href="/register"]';
        this.errorMessage = '.alert.alert-error, div.alert.alert-error';
        this.pageTitle = 'h1, h2, .page-title';
    }

    /**
     * Login with email and password
     * @param {string} email - User email
     * @param {string} password - User password
     */
    async login(email, password) {
        await this.navigate('/login');
        // Wait for login page to load
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {
            return this.page.waitForLoadState('domcontentloaded');
        });
        
        // Fill email
        const emailField = this.page.locator(this.emailInput).first();
        await emailField.waitFor({ state: 'visible', timeout: 10000 });
        await emailField.fill(email);
        
        // Fill password
        const passwordField = this.page.locator(this.passwordInput).first();
        await passwordField.waitFor({ state: 'visible', timeout: 10000 });
        await passwordField.fill(password);
        
        // Click login button - wait for it to be stable and clickable
        const loginBtn = this.page.locator(this.loginButton).first();
        
        // Wait for button to be visible
        await loginBtn.waitFor({ state: 'visible', timeout: 15000 });
        
        // Wait for any loading overlays or animations to finish
        await this.page.waitForLoadState('domcontentloaded', { timeout: 5000 }).catch(() => {
            // Continue if DOM doesn't stabilize quickly
        });
        
        // Try clicking - Playwright will handle actionability automatically
        try {
            await loginBtn.click({ timeout: 20000 });
        } catch (error) {
            // If click fails due to element not being stable, try with force
            if (error.message && error.message.includes('not stable')) {
                await loginBtn.click({ timeout: 20000, force: true });
            } else {
                throw error;
            }
        }
    }

    /**
     * Login as patient with demo credentials
     */
    async loginAsPatient() {
        await this.login('john.doe@example.com', 'password123');
        // Wait for navigation to patient dashboard
        await this.waitForNavigation(/\/patient\/dashboard/);
    }

    /**
     * Login as doctor
     * @param {string} email - Doctor email
     * @param {string} password - Doctor password
     */
    async loginAsDoctor(email = 'sarah.smith@healthcare.com', password = 'Test@123') {
        await this.login(email, password);
        // Wait for navigation to doctor dashboard
        await this.waitForNavigation(/\/doctor\/dashboard/);
    }

    /**
     * Get error message text
     * @returns {Promise<string>} Error message
     */
    async getErrorMessage() {
        try {
            // Wait for error message to appear
            await this.page.waitForSelector('.alert.alert-error', { timeout: 5000, state: 'visible' });
            return await this.getText('.alert.alert-error');
        } catch (error) {
            // Try alternative selector - look for text containing "invalid" or "error"
            try {
                const errorElement = this.page.locator('text=/invalid|error|incorrect/i').first();
                if (await errorElement.isVisible({ timeout: 2000 })) {
                    return await errorElement.textContent();
                }
            } catch {
                // Return empty if no error found
            }
            return '';
        }
    }

    /**
     * Click on Sign up link
     */
    async clickSignup() {
        await this.click(this.signupLink);
    }

    /**
     * Check if login button is enabled
     * @returns {Promise<boolean>} True if enabled
     */
    async isLoginButtonEnabled() {
        const button = this.page.locator(this.loginButton);
        return await button.isEnabled();
    }

    /**
     * Clear email field
     */
    async clearEmail() {
        await this.page.fill(this.emailInput, '');
    }

    /**
     * Clear password field
     */
    async clearPassword() {
        await this.page.fill(this.passwordInput, '');
    }
}

module.exports = LoginPage;
