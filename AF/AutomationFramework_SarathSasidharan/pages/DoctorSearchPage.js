const BasePage = require('./BasePage');

/**
 * DoctorSearchPage - Page Object for Doctor Search and Discovery
 * Handles doctor search, filtering, and listing
 */
class DoctorSearchPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Search and filter locators
        this.searchInput = 'input[placeholder*="Search"], input[type="search"], input[name="search"]';
        this.specialtyDropdown = 'select[name="specialty"], select[id="specialty"]';
        this.cityInput = 'input[placeholder*="city"], input[name="city"]';
        
        // Doctor card locators - cards are links
        this.doctorCards = 'a[href*="/patient/doctors/"]';
        this.doctorName = 'h3';
        this.doctorSpecialty = '.specialty, [class*="specialty"]';
        this.bookAppointmentButton = 'a[href*="/patient/doctors/"]'; // Entire card is clickable
        this.consultationFee = '[class*="fee"], [class*="Fee"]';
        this.rating = '[class*="rating"], [class*="star"]';
        
        // Page elements
        this.pageTitle = 'h1, h2, .page-title';
    }

    /**
     * Navigate to doctor search page
     */
    async navigateToSearch() {
        await this.navigate('/patient/doctors');
    }

    /**
     * Search doctors by name or specialty
     * @param {string} searchTerm - Search query
     */
    async searchDoctors(searchTerm) {
        await this.fill(this.searchInput, searchTerm);
        await this.pressKey('Enter');
        await this.wait(2000); // Wait for results to load
    }

    /**
     * Filter by specialty
     * @param {string} specialty - Specialty name
     */
    async filterBySpecialty(specialty) {
        await this.selectDropdown(this.specialtyDropdown, specialty);
        await this.wait(2000); // Wait for results to filter
    }

    /**
     * Filter by city
     * @param {string} city - City name
     */
    async filterByCity(city) {
        await this.fill(this.cityInput, city);
        await this.pressKey('Enter');
        await this.wait(2000); // Wait for results to filter
    }

    /**
     * Get number of doctor cards displayed
     * @returns {Promise<number>} Number of doctors
     */
    async getDoctorCount() {
        return await this.getElementCount(this.doctorCards);
    }

    /**
     * Click on a doctor card by name
     * @param {string} doctorName - Doctor's name
     */
    async clickDoctorByName(doctorName) {
        const doctorCard = this.page.locator(this.doctorCards).filter({ hasText: doctorName }).first();
        await doctorCard.click();
    }

    /**
     * Click Book Appointment for a specific doctor
     * @param {string} doctorName - Doctor's name
     */
    async clickBookAppointment(doctorName) {
        // First, click on the doctor card to go to doctor profile
        const doctorCard = this.page.locator(this.doctorCards).filter({ hasText: doctorName }).first();
        await doctorCard.click({ timeout: 15000 });
        // Wait for profile page to load
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {
            // If networkidle times out, just wait for DOM
            return this.page.waitForLoadState('domcontentloaded');
        });
        
        // Then click the "Book Appointment" link on the profile page
        const bookAppointmentLink = this.page.getByRole('link', { name: 'Book Appointment' });
        await bookAppointmentLink.click({ timeout: 10000 });
        // Wait for booking page to load
        await this.page.waitForURL(/\/book-appointment/, { timeout: 10000 });
    }

    /**
     * Get doctor details from card
     * @param {number} index - Card index (0-based)
     * @returns {Promise<Object>} Doctor details
     */
    async getDoctorDetails(index) {
        const card = this.page.locator(this.doctorCards).nth(index);
        const cardText = await card.textContent();
        
        // Extract details from card text
        const nameMatch = cardText.match(/Dr\.\s+([^\n]+)/);
        const specialtyMatch = cardText.match(/(Cardiology|Dermatology|Pediatrics|Orthopedics|Neurology|Gynecology|Psychiatry|General Medicine)/);
        const feeMatch = cardText.match(/₹(\d+)/);
        const ratingMatch = cardText.match(/(\d+\.\d+)/);
        
        return {
            name: nameMatch ? nameMatch[1].trim() : '',
            specialty: specialtyMatch ? specialtyMatch[1] : '',
            fee: feeMatch ? `₹${feeMatch[1]}` : '',
            rating: ratingMatch ? ratingMatch[1] : '',
        };
    }
}

module.exports = DoctorSearchPage;
