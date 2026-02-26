const BasePage = require('./BasePage');

/**
 * PaymentPage - Page Object for Payment Processing
 * Handles payment form interactions for all payment methods
 */
class PaymentPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Payment method tabs
        this.creditCardTab = 'button:has-text("Credit Card")';
        this.debitCardTab = 'button:has-text("Debit Card")';
        this.netBankingTab = 'button:has-text("Net Banking")';
        this.upiTab = 'button:has-text("UPI")';
        
        // Credit/Debit card form fields - using exact class selectors from HTML
        this.cardNumberInput = 'label:has-text("Card Number") + div input.form-input, input.form-input[placeholder*="1234 5678"], input.form-input[type="text"]';
        this.cardHolderNameInput = 'label:has-text("Card Holder Name") + input.form-input, input.form-input[placeholder*="JOHN DOE"], input.form-input[type="text"]';
        this.expiryMonthDropdown = 'label:has-text("Expiry Month") + select.form-select, select.form-select'; // First select is expiry month
        this.expiryYearDropdown = 'label:has-text("Expiry Year") + select.form-select, select.form-select'; // Second select is expiry year
        this.cvvInput = 'label:has-text("CVV"), label:has-text("CW") + input.form-input, input.form-input[type="password"][placeholder*="123"], input.form-input[type="password"]';
        
        // Buttons - using exact class selectors
        this.payButton = 'button.btn.btn-primary:has-text("Pay"), button[type="submit"]:has-text("Pay")';
        this.cancelButton = 'button.btn.btn-outline:has-text("Cancel"), button[type="button"]:has-text("Cancel")';
        
        // Order summary
        this.orderSummary = '.order-summary, [data-testid="order-summary"]';
        this.totalAmount = '.total-amount, [data-testid="total-amount"]';
        this.consultationFee = '.fee, .consultation-fee';
        
        // Security badge
        this.secureBadge = '.secure-badge, [data-testid="secure-payment"]';
    }

    /**
     * Navigate to payment page
     */
    async navigateToPayment() {
        await this.navigate('/patient/appointments/payment');
    }

    /**
     * Select payment method
     * @param {string} method - 'Credit Card', 'Debit Card', 'Net Banking', 'UPI'
     */
    async selectPaymentMethod(method) {
        const tabMap = {
            'Credit Card': this.creditCardTab,
            'Debit Card': this.debitCardTab,
            'Net Banking': this.netBankingTab,
            'UPI': this.upiTab,
        };
        
        // Check if payment method tabs are visible, if not, form might already be showing
        const tabsVisible = await this.page.locator(tabMap[method]).isVisible().catch(() => false);
        
        if (tabsVisible) {
            const tabButton = this.page.locator(tabMap[method]);
            await tabButton.waitFor({ state: 'visible', timeout: 10000 });
            
            // Wait for button to be stable
            await this.page.waitForLoadState('domcontentloaded');
            
            // Click with explicit timeout
            await tabButton.click({ timeout: 15000 });
            
            // Wait for form to load and render - wait for DOM update
            await this.page.waitForLoadState('domcontentloaded');
        } else {
            // Tabs might not be visible - check if form fields are already present
            // This can happen if navigating directly to payment page or tab is already selected
            await this.page.waitForLoadState('domcontentloaded');
        }
        
        // Verify the tab is active by checking if form fields are visible
        if (method === 'Credit Card' || method === 'Debit Card') {
            // Wait for at least one input field to be visible (with fallback to any input)
            try {
                await this.page.waitForSelector('input.form-input[type="text"], input.form-input[type="password"]', { 
                    state: 'visible', 
                    timeout: 5000 
                });
            } catch {
                // Fallback: check for any input field
                await this.page.waitForSelector('input[type="text"], input[type="password"]', { 
                    state: 'visible', 
                    timeout: 3000 
                });
            }
        }
    }

    /**
     * Fill credit/debit card details
     * @param {Object} cardData - Card payment data
     */
    async fillCardDetails(cardData) {
        // Wait for form to be fully rendered
        await this.page.waitForLoadState('domcontentloaded');
        
        // Fill Card Number - using exact selector from HTML structure
        if (cardData.cardNumber) {
            // Try label-based selector first (most reliable)
            const cardNumberField = this.page.locator('label:has-text("Card Number")').locator('..').locator('input.form-input').first();
            await cardNumberField.waitFor({ state: 'visible', timeout: 5000 });
            await cardNumberField.clear();
            await cardNumberField.fill(cardData.cardNumber);
            await cardNumberField.dispatchEvent('input');
            await cardNumberField.dispatchEvent('blur');
            // Wait for input event to process
            await this.page.waitForLoadState('domcontentloaded');
        }
        
        // Fill Card Holder Name
        if (cardData.cardHolderName) {
            const cardHolderField = this.page.locator('label:has-text("Card Holder Name")').locator('..').locator('input.form-input').first();
            await cardHolderField.waitFor({ state: 'visible', timeout: 5000 });
            await cardHolderField.clear();
            await cardHolderField.fill(cardData.cardHolderName);
            await cardHolderField.dispatchEvent('input');
            // Wait for input event to process
            await this.page.waitForLoadState('domcontentloaded');
        }
        
        // Fill Expiry Month
        if (cardData.expiryMonth) {
            const monthSelect = this.page.locator('label:has-text("Expiry Month")').locator('..').locator('select.form-select').first();
            await monthSelect.waitFor({ state: 'visible', timeout: 5000 });
            const monthValue = cardData.expiryMonth.padStart(2, '0'); // Format as "01", "02", etc.
            await monthSelect.selectOption(monthValue);
            await monthSelect.dispatchEvent('change');
            // Wait for change event to process
            await this.page.waitForLoadState('domcontentloaded');
        }
        
        // Fill Expiry Year
        if (cardData.expiryYear) {
            const yearSelect = this.page.locator('label:has-text("Expiry Year")').locator('..').locator('select.form-select').first();
            await yearSelect.waitFor({ state: 'visible', timeout: 5000 });
            
            // Check if the year exists in options
            const yearOptions = await yearSelect.locator('option').all();
            let yearExists = false;
            for (const option of yearOptions) {
                const optionValue = await option.getAttribute('value');
                const optionText = await option.textContent();
                if (optionValue === cardData.expiryYear || optionText?.trim() === cardData.expiryYear) {
                    yearExists = true;
                    break;
                }
            }
            
            if (yearExists) {
                await yearSelect.selectOption(cardData.expiryYear);
            } else {
                // If year doesn't exist, select the first available year (for expired card tests)
                await yearSelect.selectOption({ index: 1 }); // Skip placeholder option
            }
            await yearSelect.dispatchEvent('change');
            // Wait for change event to process
            await this.page.waitForLoadState('domcontentloaded');
        }
        
        // Fill CVV
        if (cardData.cvv) {
            // Try CVV label first, then CW (as shown in HTML)
            let cvvField = null;
            try {
                cvvField = this.page.locator('label:has-text("CVV")').locator('..').locator('input.form-input').first();
                await cvvField.waitFor({ state: 'visible', timeout: 3000 });
            } catch {
                try {
                    cvvField = this.page.locator('label:has-text("CW")').locator('..').locator('input.form-input').first();
                    await cvvField.waitFor({ state: 'visible', timeout: 3000 });
                } catch {
                    // Fallback to password input with placeholder
                    cvvField = this.page.locator('input.form-input[type="password"][placeholder*="123"]').first();
                    await cvvField.waitFor({ state: 'visible', timeout: 5000 });
                }
            }
            
            await cvvField.clear();
            await cvvField.fill(cardData.cvv);
            await cvvField.dispatchEvent('input');
            await cvvField.dispatchEvent('blur');
            // Wait for input event to process
            await this.page.waitForLoadState('domcontentloaded');
        }
        
        // Wait for form validation to complete - wait for button to potentially become enabled
        try {
            await this.page.waitForFunction(
                () => {
                    const button = document.querySelector('button:has-text("Pay")');
                    return button !== null;
                },
                { timeout: 3000 }
            );
        } catch {
            // Continue if button check times out
        }
    }

    /**
     * Process payment
     * @param {Object} paymentData - Payment data
     */
    async processPayment(paymentData) {
        if (paymentData.method) {
            await this.selectPaymentMethod(paymentData.method);
        }
        
        if (paymentData.method === 'Credit Card' || paymentData.method === 'Debit Card') {
            await this.fillCardDetails(paymentData);
            // Wait for form to update and validate
            await this.page.waitForLoadState('domcontentloaded');
        }
        
        // Wait for pay button to be visible
        const payButton = this.page.locator(this.payButton);
        await payButton.waitFor({ state: 'visible', timeout: 10000 });
        
        // Wait for button to be enabled (form validation complete) using waitForFunction
        await this.page.waitForFunction(
            (buttonSelector) => {
                const button = document.querySelector(buttonSelector);
                return button && !button.disabled && button.getAttribute('aria-disabled') !== 'true';
            },
            this.payButton,
            { timeout: 15000 }
        ).catch(async () => {
            // If function check fails, verify button is enabled directly
            const isDisabled = await payButton.isDisabled();
            if (isDisabled) {
                // Check for validation errors
                const errorMessages = await this.page.locator('.error, .alert-danger, .alert.alert-error, [class*="error"]').all();
                if (errorMessages.length > 0) {
                    const errorTexts = [];
                    for (const error of errorMessages) {
                        const text = await error.textContent();
                        if (text) errorTexts.push(text.trim());
                    }
                    throw new Error(`Pay button is disabled. Form validation errors: ${errorTexts.join('; ')}`);
                }
                throw new Error('Pay button is still disabled after form fill');
            }
        });
        
        // Verify button is enabled before clicking
        const finalDisabledState = await payButton.isDisabled();
        if (finalDisabledState) {
            // Get current form values for debugging
            const cardNumber = await this.page.getByLabel(/card number/i).first().inputValue().catch(() => 'N/A');
            const cvv = await this.page.getByLabel(/cvv/i).first().inputValue().catch(() => 'N/A');
            throw new Error(`Pay button is still disabled after form fill. Card Number: ${cardNumber}, CVV: ${cvv}`);
        }
        
        // Verify form values are actually filled using DOM evaluation
        const formValues = await this.page.evaluate(() => {
            const labels = Array.from(document.querySelectorAll('label'));
            let cardNumberValue = '';
            let cvvValue = '';
            
            for (const label of labels) {
                const labelText = label.textContent.toLowerCase();
                const input = label.querySelector('input') || 
                             label.parentElement?.querySelector('input') ||
                             document.querySelector(`input[id="${label.getAttribute('for')}"]`);
                
                if (input) {
                    if (labelText.includes('card number')) {
                        cardNumberValue = input.value || '';
                    } else if (labelText.includes('cvv') || labelText.includes('cvc')) {
                        cvvValue = input.value || '';
                    }
                }
            }
            
            // Fallback: check all inputs
            if (!cardNumberValue) {
                const textInputs = Array.from(document.querySelectorAll('input[type="text"]'));
                if (textInputs.length > 0) cardNumberValue = textInputs[0].value || '';
            }
            if (!cvvValue) {
                const passwordInputs = Array.from(document.querySelectorAll('input[type="password"]'));
                if (passwordInputs.length > 0) cvvValue = passwordInputs[passwordInputs.length - 1].value || '';
            }
            
            return { cardNumber: cardNumberValue, cvv: cvvValue };
        });
        
        if (!formValues.cardNumber || formValues.cardNumber.length < 13) {
            throw new Error(`Card number not filled correctly. Value: "${formValues.cardNumber}"`);
        }
        if (!formValues.cvv || formValues.cvv.length < 3) {
            throw new Error(`CVV not filled correctly. Value: "${formValues.cvv}"`);
        }
        
        // Click the button and wait for navigation
        await payButton.click();
        // Wait for any immediate errors or page update
        await this.page.waitForLoadState('domcontentloaded', { timeout: 3000 }).catch(() => {
            // Continue if DOM update doesn't happen immediately
        });
        
        // Check for error messages after clicking (but don't throw - let test handle it)
        const errorMessages = await this.page.locator('.error, .alert-danger, .alert.alert-error, [class*="error"], [role="alert"]').all();
        let hasError = false;
        if (errorMessages.length > 0) {
            for (const error of errorMessages) {
                const isVisible = await error.isVisible().catch(() => false);
                if (isVisible) {
                    hasError = true;
                    break;
                }
            }
        }
        
        // If error is visible, check if we're still on payment page
        if (hasError) {
            const currentURL = await this.page.url();
            // If still on payment page with error, don't wait for navigation
            if (currentURL.includes('/patient/payment')) {
                return; // Return early - test will handle error verification
            }
        }
        
        // Wait for navigation with multiple strategies
        try {
            await this.page.waitForURL(/\/patient\/appointments/, { timeout: 35000, waitUntil: 'networkidle' });
        } catch {
            // If networkidle times out, try with load
            try {
                await this.page.waitForURL(/\/patient\/appointments/, { timeout: 10000, waitUntil: 'load' });
            } catch {
                // If still no navigation, check current URL and look for success/error messages
                const currentURL = await this.page.url();
                const successMessage = await this.page.locator('text=/success|payment.*success|completed/i').first().isVisible().catch(() => false);
                const errorMessage = await this.page.locator('text=/error|failed|declined|invalid/i').first().isVisible().catch(() => false);
                
                if (successMessage) {
                    // Payment succeeded but didn't redirect - wait for navigation
                    try {
                        await this.page.waitForURL(/\/patient\/appointments/, { timeout: 10000 });
                        return; // Successfully redirected
                    } catch {
                        const finalURL = await this.page.url();
                        if (finalURL.includes('/patient/appointments')) {
                            return; // Successfully redirected
                        }
                    }
                }
                
                if (!currentURL.includes('/patient/appointments')) {
                    throw new Error(`Payment did not redirect. Current URL: ${currentURL}. Success message visible: ${successMessage}, Error message visible: ${errorMessage}`);
                }
            }
        }
    }

    /**
     * Get total amount
     * @returns {Promise<string>} Total amount
     */
    async getTotalAmount() {
        return await this.getText(this.totalAmount);
    }

    /**
     * Click cancel
     */
    async clickCancel() {
        await this.click(this.cancelButton);
    }
}

module.exports = PaymentPage;
