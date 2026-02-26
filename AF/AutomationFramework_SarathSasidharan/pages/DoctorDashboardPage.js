const BasePage = require('./BasePage');

/**
 * DoctorDashboardPage - Page Object for Doctor Dashboard
 * Handles doctor dashboard interactions
 */
class DoctorDashboardPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation locators
        this.dashboardLink = 'a:has-text("Dashboard"), nav a[href*="dashboard"]';
        this.appointmentsLink = 'a:has-text("Appointments"), nav a[href*="appointments"]';
        this.userAvatar = '[alt*="avatar"], .user-avatar, .avatar';
        this.profileDropdown = '.profile-menu, .user-menu';
        this.logoutButton = 'button:has-text("Logout"), a:has-text("Logout")';
        
        // Dashboard widgets
        this.totalAppointments = '.widget:has-text("Total Appointments"), [data-testid="total-appointments"]';
        this.todayAppointments = '.widget:has-text("Today\'s Appointments"), [data-testid="today-appointments"]';
        this.totalPatients = '.widget:has-text("Total Patients"), [data-testid="total-patients"]';
        this.averageRating = '.widget:has-text("Average Rating"), [data-testid="average-rating"]';
        
        // Quick actions
        this.manageAppointmentsCard = '.card:has-text("Manage Appointments"), [data-testid="manage-appointments"]';
        this.editProfileCard = '.card:has-text("Edit Profile"), [data-testid="edit-profile"]';
        this.consultationHistoryCard = '.card:has-text("Consultation History"), [data-testid="consultation-history"]';
        
        // Today's appointments section
        this.todaysAppointmentsSection = '.today-appointments, [data-testid="today-appointments-section"]';
        this.viewAllButton = 'button:has-text("View All"), a:has-text("View All")';
    }

    /**
     * Navigate to doctor dashboard
     */
    async navigateToDashboard() {
        await this.navigate('/doctor/dashboard');
    }

    /**
     * Get welcome text
     * @returns {Promise<string>} Welcome message
     */
    async getWelcomeText() {
        const pageTitle = await this.page.locator('h1, h2, .page-title').first().textContent();
        return pageTitle || '';
    }

    /**
     * Click on Appointments
     */
    async clickAppointments() {
        await this.click(this.appointmentsLink);
    }

    /**
     * Logout
     */
    async logout() {
        await this.click(this.userAvatar);
        await this.wait(500); // Wait for dropdown to appear
        await this.click(this.logoutButton);
    }

    /**
     * Get total appointments count
     * @returns {Promise<number>} Appointment count
     */
    async getTotalAppointments() {
        const text = await this.getText(this.totalAppointments);
        const match = text.match(/\d+/);
        return match ? parseInt(match[0]) : 0;
    }
}

module.exports = DoctorDashboardPage;
