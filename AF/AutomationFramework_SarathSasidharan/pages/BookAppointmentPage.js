const BasePage = require('./BasePage');

/**
 * BookAppointmentPage - Page Object for Appointment Booking
 * Handles appointment booking form interactions
 */
class BookAppointmentPage extends BasePage {
    constructor(page) {
        super(page);
        
        // Form locators
        this.datePicker = 'input[type="date"], input[name="appointmentDate"]';
        this.timeSlot = 'button:has-text(":"), div:has-text(":"), [data-time]'; // Time slots appear after date selection
        this.reasonInput = 'input[name="reason"], input[placeholder*="Routine checkup"], input[placeholder*="Follow-up"]';
        this.additionalNotesTextarea = 'textarea[name="notes"], textarea[placeholder*="symptoms"], textarea[placeholder*="concerns"]';
        this.confirmBookingButton = 'button:has-text("Confirm Booking")';
        
        // Doctor summary card
        this.doctorName = '.doctor-name, .doctor-summary h3';
        this.doctorSpecialty = '.doctor-specialty';
        this.consultationFee = '.fee, .consultation-fee';
        this.duration = '.duration, [data-testid="duration"]';
        
        // Page title
        this.pageTitle = 'h1, h2, .page-title';
    }

    /**
     * Navigate to book appointment page
     * @param {string} doctorId - Doctor ID
     */
    async navigateToBooking(doctorId) {
        await this.navigate(`/patient/book-appointment/${doctorId}`);
    }

    /**
     * Select appointment date by clicking calendar icon and selecting from calendar
     * @param {string} date - Date in YYYY-MM-DD format
     */
    async selectDate(date) {
        const dateInput = this.page.locator(this.datePicker).first();
        await dateInput.waitFor({ state: 'visible', timeout: 10000 });
        
        // Parse the target date
        const targetDate = new Date(date);
        const targetDay = targetDate.getDate();
        const targetMonth = targetDate.getMonth(); // 0-indexed
        const targetYear = targetDate.getFullYear();
        
        // Find and click the calendar icon (usually next to the date input)
        // Try multiple selectors for calendar icon
        const calendarIconSelectors = [
            'svg[class*="calendar"]',
            'i[class*="calendar"]',
            'button[class*="calendar"]',
            'span[class*="calendar"]',
            '.calendar-icon',
            '[data-testid*="calendar"]',
            'input[type="date"] + *', // Element next to date input
            'label:has-text("Select Date") + * button',
            'label:has-text("Select Date") + * svg'
        ];
        
        let calendarOpened = false;
        for (const selector of calendarIconSelectors) {
            try {
                const icon = this.page.locator(selector).first();
                const isVisible = await icon.isVisible({ timeout: 2000 }).catch(() => false);
                if (isVisible) {
                    await icon.click({ timeout: 5000 });
                    calendarOpened = true;
                    await this.page.waitForTimeout(500); // Wait for calendar to open
                    break;
                }
            } catch {
                continue;
            }
        }
        
        // If no icon found, try clicking on the date input itself (some browsers open calendar on click)
        if (!calendarOpened) {
            try {
                await dateInput.click({ timeout: 5000 });
                calendarOpened = true;
                await this.page.waitForTimeout(500);
            } catch {
                // Fallback to direct fill if calendar doesn't open
                await dateInput.fill(date);
                await dateInput.evaluate((el) => {
                    el.dispatchEvent(new Event('change', { bubbles: true }));
                    el.dispatchEvent(new Event('input', { bubbles: true }));
                });
            }
        }
        
        // If calendar opened, select the date from calendar
        if (calendarOpened) {
            // Wait for calendar to be visible
            await this.page.waitForTimeout(500);
            
            // Try to find and click the date in the calendar
            // Calendar dates are usually in a grid, try multiple approaches
            const dateSelected = await this.page.evaluate((day, month, year) => {
                // Find all clickable date elements in calendar
                const allElements = Array.from(document.querySelectorAll('td, div, button, span'));
                const dateElements = allElements.filter(el => {
                    const text = (el.textContent || '').trim();
                    // Match the day number
                    if (text === day.toString()) {
                        // Check if it's not disabled (enabled dates usually don't have disabled class)
                        const classes = el.classList.toString();
                        const style = window.getComputedStyle(el);
                        return !classes.includes('disabled') && 
                               !classes.includes('inactive') &&
                               style.pointerEvents !== 'none' &&
                               style.opacity !== '0.5';
                    }
                    return false;
                });
                
                if (dateElements.length > 0) {
                    // Click the first enabled date element
                    const dateEl = dateElements[0];
                    dateEl.scrollIntoView({ behavior: 'instant', block: 'center' });
                    dateEl.click();
                    dateEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
                    return true;
                }
                return false;
            }, targetDay, targetMonth, targetYear).catch(() => false);
            
            if (!dateSelected) {
                // Fallback: try direct fill with explicit value setting
                await dateInput.clear();
                await dateInput.fill(date);
                
                // Set value directly and trigger all necessary events
                await dateInput.evaluate((el, dateValue) => {
                    el.value = dateValue;
                    // Trigger multiple events to ensure React/form validation recognizes the change
                    el.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
                    el.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
                    el.dispatchEvent(new Event('blur', { bubbles: true, cancelable: true }));
                    // Also trigger focus to ensure the field is recognized as interacted
                    el.dispatchEvent(new Event('focus', { bubbles: true, cancelable: true }));
                }, date);
                
                // Wait a moment for events to process
                await this.page.waitForTimeout(300);
            } else {
                // Date was selected from calendar, but ensure the input value is set
                // Sometimes calendar selection doesn't update the input value
                await dateInput.evaluate((el, dateValue) => {
                    if (el.value !== dateValue) {
                        el.value = dateValue;
                        el.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
                        el.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
                    }
                }, date);
            }
        } else {
            // Calendar didn't open, use direct fill
            await dateInput.clear();
            await dateInput.fill(date);
            await dateInput.evaluate((el, dateValue) => {
                el.value = dateValue;
                el.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
                el.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
                el.dispatchEvent(new Event('blur', { bubbles: true, cancelable: true }));
            }, date);
        }
        
        // Wait for time slots to appear after date selection
        // The application makes an API call to fetch available time slots
        // First, wait for any API calls related to appointments/time slots
        try {
            await this.page.waitForResponse(
                response => {
                    const url = response.url();
                    return url.includes('/api/') && 
                           (url.includes('appointment') || 
                            url.includes('time') || 
                            url.includes('slot') ||
                            url.includes('availability') ||
                            url.includes('schedule'));
                },
                { timeout: 15000 }
            ).catch(() => {
                console.log('No API response detected for time slots');
            });
        } catch {
            // Continue even if no API response
        }
        
        // Wait for network to be idle
        await this.page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {
            return this.page.waitForLoadState('domcontentloaded');
        });
        
        // Now specifically wait for time slot elements to appear in the DOM
        // Retry multiple times as React might need time to render
        let timeSlotsAppeared = false;
        for (let i = 0; i < 20; i++) {
            try {
                // Check if page navigated (form might have auto-submitted)
                const currentURL = this.page.url();
                if (currentURL.includes('/patient/appointments')) {
                    console.log('Page navigated to appointments - form submitted successfully');
                    return; // Date selection complete, form submitted
                }
            } catch {
                // Page might be closed, break the loop
                break;
            }
            
            try {
                const slotsFound = await this.page.evaluate(() => {
                    // Check for label elements with time pattern
                    const labels = Array.from(document.querySelectorAll('label'));
                    const timeLabels = labels.filter(l => {
                        const text = (l.textContent || '').trim();
                        return /^\d{2}:\d{2}$/.test(text);
                    });
                    
                    // Also check other elements
                    if (timeLabels.length === 0) {
                        const allElements = Array.from(document.querySelectorAll('button, div, span'));
                        return allElements.filter(el => {
                            const text = (el.textContent || '').trim();
                            return /^\d{2}:\d{2}$/.test(text);
                        }).length;
                    }
                    
                    return timeLabels.length;
                }).catch(() => 0);
                
                if (slotsFound > 0) {
                    timeSlotsAppeared = true;
                    console.log(`Time slots appeared: ${slotsFound} slots found after ${(i + 1) * 500}ms`);
                    break;
                }
            } catch (err) {
                // Page might be closed
                if (err.message && err.message.includes('Target closed')) {
                    console.log('Page closed during time slot wait - might have navigated');
                    break;
                }
            }
            
            try {
                await this.page.waitForTimeout(500);
            } catch (err) {
                // Page closed, break
                if (err.message && err.message.includes('Target closed')) {
                    break;
                }
            }
        }
        
        if (!timeSlotsAppeared) {
            console.log(`Warning: Time slots did not appear after date selection. Checked for ${20 * 500}ms`);
            // Take a screenshot to see what's on the page
            await this.page.screenshot({ path: `test-results/no-time-slots-${Date.now()}.png` }).catch(() => {});
        }
        
        // Additional wait to ensure time slots are fully rendered
        await this.page.waitForTimeout(1000);
        
        // Verify date was actually set
        const dateValue = await dateInput.inputValue().catch(() => '');
        if (dateValue && dateValue !== date) {
            console.log(`Warning: Date value mismatch. Expected: ${date}, Got: ${dateValue}`);
        }
    }

    /**
     * Select appointment time
     * @param {string} time - Time in HH:MM format (e.g., "09:00", "14:30")
     */
    async selectTime(time) {
        // Time slots appear as clickable elements after date is selected
        // Wait for time slot to be available, then click
        const timeElement = this.page.getByText(time, { exact: true }).first();
        await timeElement.waitFor({ state: 'visible', timeout: 10000 });
        await timeElement.click();
        // Wait for selection to register in DOM
        await this.page.waitForLoadState('domcontentloaded');
    }

    /**
     * Enter reason for visit
     * @param {string} reason - Reason text
     */
    async enterReason(reason) {
        const reasonInput = this.page.locator(this.reasonInput).first();
        await reasonInput.waitFor({ state: 'visible', timeout: 10000 });
        
        // Clear the field more thoroughly using JavaScript
        await reasonInput.evaluate((el) => {
            el.value = '';
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
        });
        
        // Also use Playwright's clear method
        await reasonInput.clear();
        
        // Wait a moment for clear to register
        await this.page.waitForTimeout(200);
        
        // Fill with the new value
        await reasonInput.fill(reason);
        
        // Trigger input/change events to ensure form validation recognizes the input
        await reasonInput.evaluate((el, value) => {
            el.value = value;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
            el.dispatchEvent(new Event('blur', { bubbles: true }));
        }, reason);
        
        // Wait a moment for validation to process
        await this.page.waitForTimeout(300);
        
        // Verify the value was set correctly
        const inputValue = await reasonInput.inputValue().catch(() => '');
        if (inputValue !== reason) {
            // Try one more time with direct value setting
            await reasonInput.evaluate((el, value) => {
                el.value = value;
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }, reason);
            await this.page.waitForTimeout(200);
            
            const finalValue = await reasonInput.inputValue().catch(() => '');
            if (finalValue !== reason) {
                console.log(`Warning: Reason value mismatch. Expected: ${reason}, Got: ${finalValue}`);
            }
        }
    }

    /**
     * Enter additional notes
     * @param {string} notes - Additional notes
     */
    async enterAdditionalNotes(notes) {
        // Wait for textarea to be ready and fillable
        const textarea = this.page.locator(this.additionalNotesTextarea).first();
        await textarea.waitFor({ state: 'visible', timeout: 10000 });
        await textarea.waitFor({ state: 'attached', timeout: 5000 });
        // Clear and fill
        await textarea.clear();
        await textarea.fill(notes);
        // Wait for value to be set
        await this.page.waitForFunction(
            (sel, expectedText) => {
                const el = document.querySelector(sel);
                return el && el.value === expectedText;
            },
            this.additionalNotesTextarea,
            notes,
            { timeout: 5000 }
        ).catch(() => {
            // Continue if function check times out
        });
    }

    /**
     * Book appointment
     * @param {Object} appointmentData - Appointment data
     */
    async bookAppointment(appointmentData) {
        if (appointmentData.date) {
            await this.selectDate(appointmentData.date);
        }
        
        // Time is required - select first available time slot if not provided
        if (appointmentData.time) {
            await this.selectTime(appointmentData.time);
        } else {
            // Wait for time slots to appear, then select first one
            // Time slots appear in a container after date is selected
            try {
                // Wait for network to be idle first (in case API call is still in progress)
                await this.page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
                    // Continue if networkidle times out
                });
                
                // Wait for any time slot to appear using multiple selector strategies
                // Increase timeout to 20 seconds to account for API delays
                const timeSlotSelectors = [
                    'text=/\\d{2}:\\d{2}/',  // Regex pattern for time format
                    'button:has-text(":")',   // Button with time
                    'div:has-text(":")',     // Div with time
                    '[data-time]',            // Data attribute
                    'button[class*="time"]',  // Button with time class
                    'div[class*="time"]'      // Div with time class
                ];
                
                let timeSlotLocator = null;
                let found = false;
                
                // Try each selector strategy
                for (const selector of timeSlotSelectors) {
                    try {
                        const locator = this.page.locator(selector).first();
                        await locator.waitFor({ state: 'visible', timeout: 5000 });
                        timeSlotLocator = locator;
                        found = true;
                        break;
                    } catch {
                        continue;
                    }
                }
                
                if (!found) {
                    // If no time slot found with specific selectors, try waiting longer
                    // and check for any element containing time pattern
                    await this.page.waitForTimeout(2000);
                    timeSlotLocator = this.page.locator('text=/\\d{2}:\\d{2}/').first();
                    await timeSlotLocator.waitFor({ state: 'visible', timeout: 15000 });
                }
                
                // First, try to find and click time slots using JavaScript evaluation
                // This is more reliable for React apps
                let clicked = false;
                let selectedTime = null;
                
                const timeSlotResult = await this.page.evaluate(() => {
                    // Time slots are LABEL elements in a grid layout
                    // Find all label elements with time pattern
                    const allLabels = Array.from(document.querySelectorAll('label'));
                    const timeSlots = allLabels.filter(label => {
                        const text = (label.textContent || '').trim();
                        // Match time pattern like 09:00, 10:30, etc.
                        const timePattern = /^\d{2}:\d{2}$/;
                        if (timePattern.test(text)) {
                            // Check if it's clickable (has cursor pointer)
                            const style = window.getComputedStyle(label);
                            return style.cursor === 'pointer' || 
                                   style.pointerEvents !== 'none';
                        }
                        return false;
                    });
                    
                    // Also check other elements as fallback
                    let fallbackSlots = [];
                    if (timeSlots.length === 0) {
                        const allElements = Array.from(document.querySelectorAll('button, div, span, a'));
                        fallbackSlots = allElements.filter(el => {
                            const text = (el.textContent || '').trim();
                            const timePattern = /^\d{2}:\d{2}$/;
                            if (timePattern.test(text)) {
                                const style = window.getComputedStyle(el);
                                return style.cursor === 'pointer' || 
                                       el.tagName === 'BUTTON' ||
                                       el.onclick !== null ||
                                       el.getAttribute('role') === 'button';
                            }
                            return false;
                        });
                    }
                    
                    // Use the appropriate slots array
                    const slots = timeSlots.length > 0 ? timeSlots : fallbackSlots;
                    
                    console.log('Found time slots:', slots.length, slots.slice(0, 3).map(s => s.textContent.trim()));
                    
                    if (slots.length > 0) {
                        // Select a random time slot from available slots
                        const randomIndex = Math.floor(Math.random() * slots.length);
                        const selectedSlot = slots[randomIndex];
                        const timeText = selectedSlot.textContent.trim();
                        
                        console.log(`Selecting random time slot: ${timeText} (index ${randomIndex} of ${slots.length})`);
                        
                        // Scroll into view
                        selectedSlot.scrollIntoView({ behavior: 'instant', block: 'center' });
                        
                        // Click the selected time slot with all events
                        selectedSlot.focus();
                        selectedSlot.click();
                        selectedSlot.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
                        selectedSlot.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
                        selectedSlot.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
                        
                        // Also trigger change event for label elements
                        if (selectedSlot.tagName === 'LABEL') {
                            // For label elements, also trigger the associated input if it exists
                            const inputId = selectedSlot.getAttribute('for');
                            if (inputId) {
                                const input = document.getElementById(inputId);
                                if (input) {
                                    input.checked = true;
                                    input.dispatchEvent(new Event('change', { bubbles: true }));
                                }
                            }
                        }
                        
                        // Wait a moment for state to update (using setTimeout in browser context)
                        setTimeout(() => {}, 200);
                        
                        // Check if it got selected
                        const classes = selectedSlot.classList.toString();
                        const style = window.getComputedStyle(selectedSlot);
                        const isSelected = classes.includes('active') || 
                                         classes.includes('selected') ||
                                         selectedSlot.getAttribute('aria-selected') === 'true' ||
                                         (style.backgroundColor !== 'transparent' && style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'white') ||
                                         (style.borderColor !== 'transparent' && style.borderColor !== 'rgba(0, 0, 0, 0)');
                        
                        return {
                            success: true,
                            time: timeText,
                            isSelected: isSelected,
                            className: selectedSlot.className,
                            tagName: selectedSlot.tagName,
                            backgroundColor: style.backgroundColor,
                            borderColor: style.borderColor,
                            totalSlots: slots.length,
                            selectedIndex: randomIndex,
                            allTimes: slots.slice(0, 5).map(s => s.textContent.trim())
                        };
                    }
                    return { success: false, message: 'No time slots found' };
                }).catch((err) => ({ success: false, message: 'Evaluation failed', error: err.message }));
                
                if (timeSlotResult.success) {
                    console.log(`JavaScript click on time slot ${timeSlotResult.time}:`, timeSlotResult);
                    clicked = true;
                    selectedTime = timeSlotResult.time;
                    
                    // Wait for form state to update after time slot selection
                    await this.page.waitForTimeout(1500);
                    
                    // Verify button is now enabled
                    const confirmButton = this.page.locator(this.confirmBookingButton).first();
                    const buttonEnabled = await confirmButton.isEnabled().catch(() => false);
                    if (buttonEnabled) {
                        console.log('Time slot selection successful - button is enabled');
                    } else {
                        console.log('Time slot clicked but button still disabled, waiting a bit more...');
                        await this.page.waitForTimeout(1000);
                    }
                }
                
                // If JavaScript click didn't work, try Playwright methods
                // Include both :00 and :30 times since the form shows 30-minute increments
                const commonTimes = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', 
                                     '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
                                     '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'];
                
                // First, try clicking by exact time text using multiple methods
                for (const time of commonTimes) {
                    try {
                        // Try multiple ways to find the time slot element
                        let timeElement = null;
                        
                        // Method 1: Get by exact text
                        try {
                            timeElement = this.page.getByText(time, { exact: true }).first();
                            const isVisible = await timeElement.isVisible({ timeout: 1000 }).catch(() => false);
                            if (!isVisible) timeElement = null;
                        } catch {
                            timeElement = null;
                        }
                        
                        // Method 2: Try as button role
                        if (!timeElement) {
                            try {
                                timeElement = this.page.getByRole('button', { name: time, exact: true }).first();
                                const isVisible = await timeElement.isVisible({ timeout: 1000 }).catch(() => false);
                                if (!isVisible) timeElement = null;
                            } catch {
                                timeElement = null;
                            }
                        }
                        
                        // Method 3: Try locator with text filter
                        if (!timeElement) {
                            try {
                                timeElement = this.page.locator(`button:has-text("${time}")`).first();
                                const isVisible = await timeElement.isVisible({ timeout: 1000 }).catch(() => false);
                                if (!isVisible) timeElement = null;
                            } catch {
                                timeElement = null;
                            }
                        }
                        
                        if (timeElement) {
                            await timeElement.waitFor({ state: 'visible', timeout: 2000 });
                            // Scroll into view to ensure element is clickable
                            await timeElement.scrollIntoViewIfNeeded();
                            
                            // Try JavaScript click with mouse events (more reliable for React apps)
                            await timeElement.evaluate((el) => {
                                // Trigger multiple events to ensure React recognizes the click
                                el.focus();
                                el.click();
                                el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
                                el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
                                el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
                            });
                            
                            selectedTime = time;
                            clicked = true;
                            
                            // Wait for click to register and form to update
                            await this.page.waitForTimeout(800);
                            
                            // Verify click registered by checking multiple indicators
                            const selectionState = await timeElement.evaluate((el) => {
                                return {
                                    hasActive: el.classList.toString().includes('active'),
                                    hasSelected: el.classList.toString().includes('selected'),
                                    ariaSelected: el.getAttribute('aria-selected') === 'true',
                                    hasBackground: el.style.backgroundColor !== '' && el.style.backgroundColor !== 'transparent' && el.style.backgroundColor !== 'rgba(0, 0, 0, 0)',
                                    hasBorder: el.style.borderColor !== '' && el.style.borderColor !== 'transparent',
                                    className: el.className,
                                    style: el.style.cssText
                                };
                            }).catch(() => ({}));
                            
                            // Also check if button state changed
                            const confirmButton = this.page.locator(this.confirmBookingButton).first();
                            const buttonEnabled = await confirmButton.isEnabled().catch(() => false);
                            
                            if (selectionState.hasActive || selectionState.hasSelected || selectionState.ariaSelected || 
                                selectionState.hasBackground || buttonEnabled) {
                                console.log(`Time slot ${time} selected successfully. State:`, selectionState);
                                break; // Successfully selected
                            }
                            
                            // If still not selected, try regular click with force
                            try {
                                await timeElement.click({ timeout: 3000, force: true });
                                await this.page.waitForTimeout(500);
                                
                                // Check button state again
                                const buttonEnabled2 = await confirmButton.isEnabled().catch(() => false);
                                if (buttonEnabled2) {
                                    console.log(`Time slot ${time} selected with force click`);
                            break;
                        }
                    } catch {
                                // Continue to next time
                            }
                        }
                    } catch (err) {
                        continue;
                    }
                }
                
                // If exact time matching didn't work, try clicking any time slot element using JavaScript
                if (!clicked && timeSlotLocator) {
                    try {
                        // Wait for the locator to be ready
                        await timeSlotLocator.waitFor({ state: 'visible', timeout: 5000 });
                        // Scroll into view
                        await timeSlotLocator.scrollIntoViewIfNeeded();
                        
                        // Try JavaScript click with all events
                        await timeSlotLocator.evaluate((el) => {
                            el.focus();
                            el.click();
                            el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
                            el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
                            el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
                        });
                        
                        clicked = true;
                        await this.page.waitForTimeout(1000);
                        
                        // Verify selection
                        const hasActiveClass = await timeSlotLocator.evaluate((el) => {
                            return el.classList.toString().includes('active') || 
                                   el.classList.toString().includes('selected') ||
                                   el.getAttribute('aria-selected') === 'true' ||
                                   el.style.backgroundColor !== '' ||
                                   el.style.borderColor !== '';
                        }).catch(() => false);
                        
                        if (!hasActiveClass) {
                            // Try regular click as fallback
                            await timeSlotLocator.click({ timeout: 5000, force: true });
                            await this.page.waitForTimeout(500);
                        }
                    } catch (err) {
                        console.log('Failed to click time slot locator:', err.message);
                        // Try one more time with force
                        try {
                            await timeSlotLocator.click({ force: true, timeout: 5000 });
                            clicked = true;
                        } catch {
                            // Last resort failed
                        }
                    }
                }
                
                // Last resort: Try to find and click the first available time slot button directly
                if (!clicked) {
                    try {
                        // First, check if there's a hidden input for time that we can set directly
                        const hasTimeInput = await this.page.evaluate(() => {
                            const timeInput = document.querySelector('input[name="time"], input[name="appointmentTime"], input[type="hidden"][name*="time"]');
                            if (timeInput) {
                                return true;
                            }
                            return false;
                        }).catch(() => false);
                        
                        if (!hasTimeInput) {
                            // Find all buttons with time pattern
                            const allTimeSlots = await this.page.evaluate(() => {
                                const buttons = Array.from(document.querySelectorAll('button'));
                                return buttons
                                    .filter(btn => {
                                        const text = (btn.textContent || '').trim();
                                        return /^\d{2}:\d{2}$/.test(text);
                                    })
                                    .map(btn => ({
                                        text: btn.textContent.trim(),
                                        className: btn.className,
                                        id: btn.id
                                    }));
                            });
                            
                            if (allTimeSlots && allTimeSlots.length > 0) {
                                const firstTime = allTimeSlots[0].text;
                                console.log(`Trying to click first available time slot: ${firstTime}`);
                                console.log(`Found ${allTimeSlots.length} time slots:`, allTimeSlots.slice(0, 3).map(t => t.text));
                                
                                // Try clicking by text
                                const firstTimeElement = this.page.getByText(firstTime, { exact: true }).first();
                                await firstTimeElement.waitFor({ state: 'visible', timeout: 5000 });
                                await firstTimeElement.scrollIntoViewIfNeeded();
                                
                                // Click with all methods
                                await firstTimeElement.evaluate((el) => {
                                    el.focus();
                                    el.click();
                                    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
                                    el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
                                    el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
                                });
                                
                                // Also try Playwright click
                                await firstTimeElement.click({ force: true, timeout: 5000 });
                                
                                clicked = true;
                                await this.page.waitForTimeout(1500);
                                
                                // Verify it worked
                                const buttonEnabled = await this.page.locator(this.confirmBookingButton).first().isEnabled().catch(() => false);
                                console.log(`After clicking ${firstTime}, button enabled: ${buttonEnabled}`);
                            }
                        }
                    } catch (err) {
                        console.log('Last resort time slot click failed:', err.message);
                    }
                }
                
                if (!clicked) {
                    // Take screenshot before throwing error
                    await this.page.screenshot({ path: `test-results/no-time-slots-${Date.now()}.png` }).catch(() => {});
                    throw new Error('No time slots found after waiting. The selected date may not have available time slots.');
                }
                
                // Wait for selection to register - give form time to update state
                await this.page.waitForLoadState('domcontentloaded');
                await this.page.waitForTimeout(1000); // Increased wait for form state to update
                
                // Verify time slot selection by checking multiple indicators
                let selectionVerified = false;
                try {
                    // Check 1: Look for active/selected class
                    const selectedTimeSlot = this.page.locator('[class*="active"], [class*="selected"], button[class*="active"], [aria-selected="true"]').first();
                    const isSelected = await selectedTimeSlot.isVisible({ timeout: 2000 }).catch(() => false);
                    if (isSelected) {
                        selectionVerified = true;
                    }
                    
                    // Check 2: Verify button state changed (if button exists and is now enabled, selection likely worked)
                    const confirmButton = this.page.locator(this.confirmBookingButton).first();
                    const buttonExists = await confirmButton.count() > 0;
                    if (buttonExists) {
                        const buttonEnabled = await confirmButton.isEnabled().catch(() => false);
                        if (buttonEnabled) {
                            selectionVerified = true;
                        }
                    }
                } catch {
                    // Continue even if verification fails - selection might still work
                }
                
                // Log for debugging
                if (!selectionVerified) {
                    console.log('Time slot selection may not have registered properly, but continuing...');
                }
            } catch (error) {
                console.log('Time slot selection error:', error.message);
                // Take a screenshot for debugging
                await this.page.screenshot({ path: `test-results/time-slot-error-${Date.now()}.png` }).catch(() => {});
                throw error;
            }
        }
        
        if (appointmentData.reason) {
            await this.enterReason(appointmentData.reason);
        }
        
        if (appointmentData.notes) {
            await this.enterAdditionalNotes(appointmentData.notes);
        }
        
        // Check if page has already navigated (form might have auto-submitted)
        try {
            const currentURL = this.page.url();
            if (currentURL.includes('/patient/appointments')) {
                // Form already submitted successfully, return early
                console.log('Form already submitted, navigated to appointments page');
                return;
            }
        } catch (err) {
            // Page might be closed or not accessible, continue with button check
        }
        
        // Wait for button to be enabled and clickable
        const confirmButton = this.page.locator(this.confirmBookingButton).first();
        
        // Try to wait for button, but handle case where it might not exist
        try {
        await confirmButton.waitFor({ state: 'visible', timeout: 10000 });
        } catch (err) {
            // Button might not be visible - check if page navigated
            try {
                const currentURL = this.page.url();
                if (currentURL.includes('/patient/appointments')) {
                    console.log('Page navigated during button wait - form submitted successfully');
                    return;
                }
            } catch {
                // Page might be closed
            }
            
            // Check if button exists but is not visible
            let buttonCount = 0;
            try {
                buttonCount = await this.page.locator(this.confirmBookingButton).count();
            } catch (err) {
                if (err.message && err.message.includes('Target closed')) {
                    console.log('Page closed while checking button count - form may have submitted');
                    return; // Exit early if page closed
                }
                throw err;
            }
            
            if (buttonCount === 0) {
                // Check if page navigated
                try {
                    const url = this.page.url();
                    if (url.includes('/patient/appointments')) {
                        console.log('Page navigated to appointments - form submitted successfully');
                        return;
                    }
                } catch {
                    // Page might be closed
                }
                
                // Take screenshot to see what's on the page
                await this.page.screenshot({ path: `test-results/no-button-found-${Date.now()}.png` }).catch(() => {});
                throw new Error('Confirm Booking button not found on the page. The form structure might have changed or the page navigated.');
            }
            
            // Button exists but not visible - might be hidden, try to proceed
            console.log('Button exists but not visible, attempting to proceed...');
        }
        
        // Wait for button to be enabled (not disabled) - give more time for form validation
        // The button might be disabled until all required fields are filled and validated
        let buttonEnabled = false;
        let attempts = 0;
        const maxAttempts = 20; // Increased attempts
        
        // First, wait a bit for form validation to complete
        try {
            await this.page.waitForTimeout(1000);
            } catch (err) {
                // Page might have navigated, check URL
                try {
                    const url = this.page.url();
                    if (url.includes('/patient/appointments')) {
                        return; // Success - form submitted
                    }
                } catch {
                    // Page closed, re-throw original error
                }
                throw err;
            }
        
        while (!buttonEnabled && attempts < maxAttempts) {
            const isEnabled = await confirmButton.isEnabled().catch(() => false);
            const isDisabled = await confirmButton.isDisabled().catch(() => true);
            
            // Also check via JavaScript evaluation for more accurate state
            const jsCheck = await this.page.evaluate((buttonText) => {
                const buttons = Array.from(document.querySelectorAll('button'));
                const button = buttons.find(btn => btn.textContent && btn.textContent.includes(buttonText));
                if (button) {
                    return {
                        exists: true,
                        disabled: button.disabled,
                        ariaDisabled: button.getAttribute('aria-disabled') === 'true',
                        classes: button.className,
                        style: button.style.pointerEvents
                    };
                }
                return { exists: false };
            }, 'Confirm Booking').catch(() => ({ exists: false }));
            
            if (isEnabled && !isDisabled && (!jsCheck.exists || (!jsCheck.disabled && jsCheck.ariaDisabled !== true))) {
                buttonEnabled = true;
                break;
            }
            
            // Log debugging info every 5 attempts
            if (attempts % 5 === 0) {
                console.log(`Button enablement check attempt ${attempts + 1}/${maxAttempts}: enabled=${isEnabled}, disabled=${isDisabled}, jsCheck=${JSON.stringify(jsCheck)}`);
            }
            
            // Wait a bit and check again - form validation might be async
            try {
                await this.page.waitForTimeout(500);
            } catch (err) {
                // Page might have navigated, check URL
                try {
                    const url = this.page.url();
                    if (url.includes('/patient/appointments')) {
                        return; // Success - form submitted
                    }
                } catch {
                    // Page closed, break the loop
                }
                // If page closed for other reason, break the loop
                break;
            }
            attempts++;
        }
        
        // Also try waiting for the button state via waitForFunction as additional check
        try {
        await this.page.waitForFunction(
            (buttonText) => {
                const buttons = Array.from(document.querySelectorAll('button'));
                    const button = buttons.find(btn => btn.textContent && btn.textContent.includes(buttonText));
                    if (!button) return false;
                    return !button.disabled && button.getAttribute('aria-disabled') !== 'true' && button.style.pointerEvents !== 'none';
            },
            'Confirm Booking',
            { timeout: 10000 }
            );
            buttonEnabled = true; // If waitForFunction succeeds, button is enabled
        } catch {
            // If function check fails, continue with other checks
        }
        
        // Final check - verify button is enabled before clicking
        const finalCheck = await confirmButton.isEnabled().catch(() => false);
        const finalDisabled = await confirmButton.isDisabled().catch(() => true);
        
        if (!finalCheck || finalDisabled) {
            // Check if page is still open before trying to interact
            let pageClosed = false;
            try {
                const url = this.page.url();
                // If we can get the URL, page is still open
            } catch (err) {
                if (err.message && err.message.includes('Target closed')) {
                    pageClosed = true;
                    console.log('Page closed while checking button state - form may have submitted');
                    return; // Exit early if page closed
                }
            }
            
            // Check for validation errors on the page (only if page is still open)
            let validationErrors = [];
            let errorMessages = [];
            if (!pageClosed) {
                try {
                    validationErrors = await this.page.locator('.error, .alert-danger, .alert.alert-error, [class*="error"], .invalid-feedback, .text-danger').all();
                    for (const error of validationErrors) {
                        const text = await error.textContent().catch(() => '');
                        if (text && text.trim()) {
                            errorMessages.push(text.trim());
                        }
                    }
                } catch (err) {
                    if (err.message && err.message.includes('Target closed')) {
                        console.log('Page closed while checking validation errors - form may have submitted');
                        return; // Exit early if page closed
                    }
                    // Continue with other checks
                }
            }
            
            // Check form field states with better error handling
            let formState = { error: 'Page evaluation failed' };
            try {
                // First check if page is still open
                const url = this.page.url();
                if (url.includes('/patient/appointments')) {
                    console.log('Page navigated to appointments - form submitted successfully');
                    return; // Success - form submitted
                }
                
                formState = await this.page.evaluate(() => {
                    try {
                        const dateInput = document.querySelector('input[type="date"], input[name="appointmentDate"]');
                        const reasonInput = document.querySelector('input[name="reason"], input[placeholder*="checkup"], input[placeholder*="Follow-up"]');
                        
                        // Find all time slot elements - check labels first (they are the actual time slots)
                        const allLabels = Array.from(document.querySelectorAll('label'));
                        let timeSlots = allLabels.filter(label => {
                            const text = (label.textContent || '').trim();
                            const timePattern = /^\d{2}:\d{2}$/;
                            if (timePattern.test(text)) {
                                const style = window.getComputedStyle(label);
                                return style.cursor === 'pointer' || style.pointerEvents !== 'none';
                            }
                            return false;
                        });
                        
                        // Fallback to other elements if no labels found
                        if (timeSlots.length === 0) {
                            const allElements = Array.from(document.querySelectorAll('button, div, span, a'));
                            timeSlots = allElements.filter(el => {
                                const text = (el.textContent || '').trim();
                                const timePattern = /^\d{2}:\d{2}$/;
                                if (timePattern.test(text)) {
                                    const style = window.getComputedStyle(el);
                                    return style.cursor === 'pointer' || 
                                           el.tagName === 'BUTTON' ||
                                           el.onclick !== null ||
                                           el.getAttribute('role') === 'button';
                                }
                                return false;
                            });
                        }
                        
                        const selectedTimeSlot = timeSlots.find(slot => {
                            const classes = slot.classList.toString();
                            return classes.includes('active') || 
                                   classes.includes('selected') ||
                                   slot.getAttribute('aria-selected') === 'true' ||
                                   slot.style.backgroundColor !== '' ||
                                   slot.style.borderColor !== '';
                        });
                        
                        return {
                            dateValue: dateInput ? dateInput.value : null,
                            dateValid: dateInput ? dateInput.validity.valid : false,
                            reasonValue: reasonInput ? reasonInput.value : null,
                            reasonValid: reasonInput ? reasonInput.validity.valid : false,
                            timeSlotsCount: timeSlots.length,
                            timeSlotsText: timeSlots.slice(0, 5).map(s => s.textContent.trim()), // First 5 for debugging
                            hasSelectedTime: selectedTimeSlot !== undefined,
                            selectedTimeText: selectedTimeSlot ? selectedTimeSlot.textContent.trim() : null,
                            selectedTimeClasses: selectedTimeSlot ? selectedTimeSlot.className : null
                        };
                    } catch (err) {
                        return { error: err.message };
                    }
                });
            } catch (err) {
                // Page might be closed
                if (err.message && err.message.includes('Target closed')) {
                    console.log('Page closed while checking form state - form may have submitted');
                    return; // Exit early if page closed
                }
                formState = { error: err.message };
            }
            
            // Take screenshot for debugging
            await this.page.screenshot({ path: `test-results/button-not-enabled-${Date.now()}.png` }).catch(() => {});
            
            // Get more debugging info (only if page is still open)
            let buttonInfo = null;
            try {
                buttonInfo = await this.page.evaluate((buttonText) => {
                    const buttons = Array.from(document.querySelectorAll('button'));
                    const button = buttons.find(btn => btn.textContent && btn.textContent.includes(buttonText));
                    if (button) {
                        return {
                            text: button.textContent,
                            disabled: button.disabled,
                            ariaDisabled: button.getAttribute('aria-disabled'),
                            classes: button.className,
                            style: button.style.cssText,
                            parent: button.parentElement ? button.parentElement.className : null
                        };
                    }
                    return null;
                }, 'Confirm Booking');
            } catch (err) {
                if (err.message && err.message.includes('Target closed')) {
                    console.log('Page closed while checking button info - form may have submitted');
                    return; // Exit early if page closed
                }
                // Continue with null buttonInfo
            }
            
            console.log('Button state info:', JSON.stringify(buttonInfo, null, 2));
            console.log('Form state:', JSON.stringify(formState, null, 2));
            if (errorMessages.length > 0) {
                console.log('Validation errors:', errorMessages);
            }
            
            const errorDetails = {
                buttonInfo,
                formState,
                validationErrors: errorMessages
            };
            
            throw new Error(`Confirm Booking button is not enabled after ${maxAttempts} attempts. Details: ${JSON.stringify(errorDetails, null, 2)}`);
        }
        
        // Ensure button is in view before clicking
        await confirmButton.scrollIntoViewIfNeeded();
        await confirmButton.click({ timeout: 10000 });
    }

    /**
     * Get doctor name from summary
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
}

module.exports = BookAppointmentPage;
