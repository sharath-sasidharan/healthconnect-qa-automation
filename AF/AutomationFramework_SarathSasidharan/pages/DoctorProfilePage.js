const BasePage = require('./BasePage');

/**
 * DoctorProfilePage - Page Object for Doctor Profile View
 * Handles viewing doctor profile details
 */
class DoctorProfilePage extends BasePage {
    constructor(page) {
        super(page);
        
        // Profile information locators
        this.doctorName = 'h1, h2, .doctor-name';
        this.specialty = '.specialty, .doctor-specialty';
        this.qualification = '.qualification, .doctor-qualification';
        this.rating = '.rating, .star-rating';
        this.experience = '.experience, [data-testid="experience"]';
        this.location = '.location, [data-testid="location"]';
        this.consultationFee = '.fee, .consultation-fee';
        this.bookAppointmentButton = 'button:has-text("Book Appointment")';
        
        // Availability section
        this.availabilitySection = '.availability, [data-testid="availability"]';
        this.availableDays = '.available-days, .day';
        this.availableTime = '.available-time, .time-slot';
        
        // Reviews section
        this.reviewsSection = '.reviews, [data-testid="reviews"]';
        this.reviewCards = '.review-card, .review';
        this.reviewPatientName = '.patient-name, .reviewer-name';
        this.reviewRating = '.review-rating';
        this.reviewDate = '.review-date';
    }

    /**
     * Navigate to doctor profile
     * @param {string} doctorId - Doctor ID
     */
    async navigateToProfile(doctorId) {
        await this.navigate(`/patient/doctors/${doctorId}`);
    }

    /**
     * Get doctor name
     * @returns {Promise<string>} Doctor name
     */
    async getDoctorName() {
        return await this.getText(this.doctorName);
    }

    /**
     * Get consultation fee
     * @returns {Promise<string>} Consultation fee
     */
    async getConsultationFee() {
        return await this.getText(this.consultationFee);
    }

    /**
     * Click Book Appointment button
     */
    async clickBookAppointment() {
        await this.click(this.bookAppointmentButton);
    }

    /**
     * Get availability information
     * @returns {Promise<Object>} Availability details
     */
    async getAvailability() {
        const days = await this.page.locator(this.availableDays).allTextContents();
        const time = await this.getText(this.availableTime);
        return { days, time };
    }

    /**
     * Get reviews count
     * @returns {Promise<number>} Number of reviews
     */
    async getReviewsCount() {
        return await this.getElementCount(this.reviewCards);
    }
}

module.exports = DoctorProfilePage;
