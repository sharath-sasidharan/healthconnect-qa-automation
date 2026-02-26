const BasePage = require('./BasePage');

/**
 * MyAppointmentsPage - Page Object for Viewing and Managing Appointments
 * Handles appointment listing, filtering, and actions
 */
class MyAppointmentsPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Filter tabs
        this.allTab = 'button:has-text("All")';
        this.scheduledTab = 'button:has-text("Scheduled")';
        this.completedTab = 'button:has-text("Completed")';
        this.cancelledTab = 'button:has-text("Cancelled")';
        
        // Appointment cards - each appointment is in a card container
        // Use more specific selector: cards that have h3 and are direct children or have specific structure
        this.appointmentCards = 'div:has(h3):has(button.btn-danger, button:has-text("Pay Now"))'; // Cards with h3 and action buttons
        this.appointmentDate = 'div:has-text("Feb"), div:has-text("Jan"), div:has-text("Mar")';
        this.doctorName = 'h3';
        this.specialty = 'p:has-text("Cardiology"), p:has-text("Gynecology"), p:has-text("Neurology")';
        this.appointmentTime = '[class*="time"], div:has-text("⏰")';
        this.consultationFee = '[class*="fee"], div:has-text("💵")';
        this.reason = 'p:has-text("Reason:")';
        this.statusBadge = 'div:has-text("scheduled"), div:has-text("completed"), div:has-text("cancelled"), div:has-text("no-show")';
        this.paymentStatusBadge = 'div:has-text("pending"), div:has-text("paid")';
        
        // Action buttons - use class-based selectors for more specificity
        this.payNowButton = 'button:has-text("Pay Now")';
        this.cancelButton = 'button.btn-danger.btn-sm:has-text("Cancel")'; // More specific: button with danger class and small size
        
        // Page title
        this.pageTitle = 'h1, h2, .page-title';
    }

    /**
     * Navigate to appointments page
     */
    async navigateToAppointments() {
        await this.navigate('/patient/appointments');
    }

    /**
     * Filter appointments by status
     * @param {string} status - 'All', 'Scheduled', 'Completed', 'Cancelled'
     */
    async filterByStatus(status) {
        const tabMap = {
            'All': this.allTab,
            'Scheduled': this.scheduledTab,
            'Completed': this.completedTab,
            'Cancelled': this.cancelledTab,
        };
        
        const tabSelector = tabMap[status];
        const tab = this.page.locator(tabSelector).first();
        
        // Wait for tab to be visible and clickable
        await tab.waitFor({ state: 'visible', timeout: 10000 });
        
        // Scroll into view to ensure it's clickable
        await tab.scrollIntoViewIfNeeded();
        
        // Click the tab - use JavaScript click for more reliability
        await tab.evaluate((el) => {
            el.click();
            el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        });
        
        // Also try Playwright click as fallback
        await tab.click({ timeout: 5000 }).catch(() => {
            // If click fails, try force click
            return tab.click({ force: true, timeout: 5000 });
        });
        
        // Wait for filter to apply - wait for DOM to update or appointment cards to reload
        // Wait a bit longer to ensure React state updates
        await this.page.waitForTimeout(500);
        
        try {
            // Wait for either: cards to update, or network to be idle
            await Promise.race([
                this.page.waitForLoadState('networkidle', { timeout: 5000 }),
                this.page.waitForLoadState('domcontentloaded', { timeout: 5000 })
            ]);
        } catch {
            // Continue if both time out
        }
        
        // Additional wait to ensure filter is applied
        await this.page.waitForTimeout(500);
    }

    /**
     * Get number of appointments displayed
     * @returns {Promise<number>} Appointment count
     */
    async getAppointmentCount() {
        return await this.getElementCount(this.appointmentCards);
    }

    /**
     * Get appointment details
     * @param {number} index - Card index (0-based)
     * @returns {Promise<Object>} Appointment details
     */
    async getAppointmentDetails(index) {
        const card = this.page.locator(this.appointmentCards).nth(index);
        const cardText = await card.textContent();
        
        // Extract details from card text using regex
        const doctorNameMatch = cardText.match(/Dr\.\s+([^\n]+)/);
        const specialtyMatch = cardText.match(/(Cardiology|Dermatology|Pediatrics|Orthopedics|Neurology|Gynecology|Psychiatry|General Medicine)/);
        const timeMatch = cardText.match(/⏰\s*(\d{2}:\d{2})/);
        const feeMatch = cardText.match(/💵\s*₹(\d+)/);
        const reasonMatch = cardText.match(/Reason:\s*([^\n]+)/);
        const statusMatch = cardText.match(/(scheduled|completed|cancelled|no-show)/);
        const paymentMatch = cardText.match(/(pending|paid)/);
        const dateMatch = cardText.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d+)/);
        
        return {
            date: dateMatch ? `${dateMatch[1]} ${dateMatch[2]}` : '',
            doctorName: doctorNameMatch ? doctorNameMatch[1].trim() : '',
            specialty: specialtyMatch ? specialtyMatch[1] : '',
            time: timeMatch ? timeMatch[1] : '',
            fee: feeMatch ? `₹${feeMatch[1]}` : '',
            reason: reasonMatch ? reasonMatch[1].trim() : '',
            status: statusMatch ? statusMatch[1] : '',
            paymentStatus: paymentMatch ? paymentMatch[1] : '',
        };
    }

    /**
     * Click Pay Now for an appointment
     * @param {number} index - Appointment card index
     */
    async clickPayNow(index) {
        // Find all appointment cards
        const cards = this.page.locator(this.appointmentCards);
        const cardCount = await cards.count();
        
        if (index >= cardCount) {
            throw new Error(`Appointment card index ${index} is out of range. Total cards: ${cardCount}`);
        }
        
        const card = cards.nth(index);
        // Find Pay Now button within the card
        const payButton = card.locator(this.payNowButton);
        
        // Wait for button to be visible
        await payButton.waitFor({ state: 'visible', timeout: 5000 });
        await payButton.click();
    }

    /**
     * Click Cancel for an appointment
     * @param {number} index - Appointment card index
     */
    async clickCancel(index) {
        // Get all appointment cards
        const cards = this.page.locator(this.appointmentCards);
        const cardCount = await cards.count();
        
        if (index >= cardCount) {
            throw new Error(`Appointment card index ${index} is out of range. Total cards: ${cardCount}`);
        }
        
        // Get the specific card
        const card = cards.nth(index);
        
        // Find Cancel button within this specific card only (use first() to ensure strict mode)
        // The button should be a direct child or descendant of the card
        const cancelButton = card.locator(this.cancelButton).first();
        
        // Wait for button to be visible and enabled
        await cancelButton.waitFor({ state: 'visible', timeout: 5000 });
        await cancelButton.click();
    }
}

module.exports = MyAppointmentsPage;
