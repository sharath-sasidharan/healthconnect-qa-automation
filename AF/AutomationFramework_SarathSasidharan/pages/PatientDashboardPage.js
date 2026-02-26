const BasePage = require('./BasePage');

/**
 * PatientDashboardPage - Page Object for Patient Dashboard
 * Handles patient dashboard interactions
 */
class PatientDashboardPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Navigation locators
        this.dashboardLink = 'a:has-text("Dashboard"), nav a[href*="dashboard"]';
        this.findDoctorsLink = 'a:has-text("Find Doctors"), nav a[href*="doctors"]';
        this.appointmentsLink = 'a:has-text("My Appointments"), nav a[href*="appointments"]';
        this.medicalRecordsLink = 'a:has-text("Medical Records"), nav a[href*="medical-records"]';
        this.userAvatar = '[alt*="avatar"], .user-avatar, .avatar';
        this.profileDropdown = '.profile-menu, .user-menu';
        this.logoutButton = 'button:has-text("Logout"), a:has-text("Logout")';
        
        // Dashboard widgets
        this.totalAppointments = '.widget:has-text("Total Appointments"), [data-testid="total-appointments"]';
        this.upcomingAppointments = '.widget:has-text("Upcoming Appointments"), [data-testid="upcoming-appointments"]';
        this.medicalRecordsCount = '.widget:has-text("Medical Records"), [data-testid="medical-records"]';
        
        // Quick actions
        this.findDoctorCard = '.card:has-text("Find Doctor"), [data-testid="find-doctor"]';
        this.myAppointmentsCard = '.card:has-text("My Appointments"), [data-testid="my-appointments"]';
        this.medicalRecordsCard = '.card:has-text("Medical Records"), [data-testid="medical-records"]';
        this.myProfileCard = '.card:has-text("My Profile"), [data-testid="my-profile"]';
    }

    /**
     * Navigate to patient dashboard
     */
    async navigateToDashboard() {
        await this.navigate('/patient/dashboard');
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
     * Click on Find Doctors
     */
    async clickFindDoctors() {
        await this.click(this.findDoctorsLink);
    }

    /**
     * Click on My Appointments
     */
    async clickMyAppointments() {
        await this.click(this.appointmentsLink);
    }

    /**
     * Click on Medical Records
     */
    async clickMedicalRecords() {
        await this.click(this.medicalRecordsLink);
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

module.exports = PatientDashboardPage;
