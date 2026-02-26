const BasePage = require('./BasePage');
const PatientRegistrationPage = require('./PatientRegistrationPage');

/**
 * DoctorRegistrationPage - Page Object for Doctor Registration
 * Extends patient registration with doctor-specific fields
 */
class DoctorRegistrationPage extends PatientRegistrationPage {
    constructor(page) {
        super(page);
        
        // Additional doctor-specific locators
        this.specialtyDropdown = 'select[name="specialty"]';
        this.licenseNumberInput = 'input[name="licenseNumber"]';
        this.qualificationInput = 'input[name="qualification"]';
        this.experienceInput = 'input[name="experienceYears"]';
        this.consultationFeeInput = 'input[name="consultationFee"]';
        this.bioTextarea = 'textarea[name="bio"]';
    }

    /**
     * Fill doctor-specific fields
     * @param {Object} doctorData - Doctor-specific data
     */
    async fillDoctorFields(doctorData) {
        // Wait for doctor fields to be visible
        try {
            await this.waitForElement(this.specialtyDropdown, 3000);
        } catch (error) {
            // Continue even if wait times out - fields might already be visible
        }
        
        if (doctorData.specialty && doctorData.specialty !== '') {
            try {
                await this.selectDropdown(this.specialtyDropdown, doctorData.specialty);
            } catch (error) {
                // Try alternative selector if first one fails
                const altSelector = 'select[name="specialty"], select[id="specialty"]';
                await this.selectDropdown(altSelector, doctorData.specialty);
            }
        }
        
        if (doctorData.licenseNumber && doctorData.licenseNumber !== '') {
            await this.fill(this.licenseNumberInput, doctorData.licenseNumber);
        }
        
        if (doctorData.qualification && doctorData.qualification !== '') {
            await this.fill(this.qualificationInput, doctorData.qualification);
        }
        
        if (doctorData.experience && doctorData.experience !== '') {
            await this.fill(this.experienceInput, doctorData.experience.toString());
        }
        
        if (doctorData.consultationFee && doctorData.consultationFee !== '') {
            await this.fill(this.consultationFeeInput, doctorData.consultationFee.toString());
        }
        
        if (doctorData.bio && doctorData.bio !== '') {
            await this.fill(this.bioTextarea, doctorData.bio);
        }
    }

    /**
     * Register a new doctor
     * @param {Object} doctorData - Complete doctor data including patient fields
     */
    async registerDoctor(doctorData) {
        await this.navigateToRegistration();
        
        // Select Doctor role
        await this.selectRole('Doctor');
        
        // Wait for doctor-specific fields to appear after role selection
        try {
            await this.waitForElement(this.specialtyDropdown, 5000);
        } catch (error) {
            // If specialty dropdown doesn't appear, wait a bit more
            await this.wait(1000);
        }
        
        // Fill patient fields
        await this.fillPatientForm(doctorData);
        
        // Fill doctor-specific fields
        await this.fillDoctorFields(doctorData);
        
        // Submit form
        await this.click(this.createAccountButton);
    }
}

module.exports = DoctorRegistrationPage;
