class RegistrationPage {
    /**
     * @param {import('@playwright/test').Page} page
     */
    constructor(page) {
        this.page = page;

        // --- Navigation Locators ---
        this.mainDashboardRegistrationTile = page.locator("a[title='registration']");
        this.innerGridRegistrationFormLink = page.locator("//div[@class='relativePosition padding' and text()='Registration']");

        // --- Form Locators ---
        this.prefixDropdown = page.locator('[id="navigation:patPrefix"]');
        this.firstNameField = page.locator('[id="navigation:firstName"]');
        this.lastNameField  = page.locator('[id="navigation:lastName"]');
        this.mobileField    = page.locator('[id="navigation:patMobileNo"]');
        this.dobInputField  = page.locator('[id="navigation:patRegDOBInputDate"]');
        this.genderDropdown = page.locator("//select[contains(@id, 'gender')]");

        // Contact Details Locators
        this.houseNameField = page.locator('[id="navigation:houseAddress"]');
        this.localityField  = page.locator('[id="navigation:policeStation"]');
        this.districtSelect = page.locator('[id="navigation:perDst"]');
        this.phone1Field    = page.locator('[id="navigation:phone1"]');

        // --- Encounter / Appointment Locators ---
        this.departmentSelect     = page.locator('[id="navigation:appDepartmentId"]');
        this.consultantSelect     = page.locator('[id="navigation:appConsultantId"]');
        this.consultantTypeSelect = page.locator('[id="navigation:appointmentTypeId"]');

        // --- Action Button Locators ---
        this.registerButton = page.locator('[id="navigation:register_REGTYPES001Btn"]');

        // --- Post-Registration Locators ---
        this.flexibleMrnField = page.locator('//*[contains(@id, "mrnoId")]');

        // Popup Modal Specific Locators
        this.popupMessageContainer = page.locator("//div[contains(@class, 'modal') or contains(@class, 'popup') or contains(@id, 'msg') or contains(@id, 'alert')]");
        this.popupOkButton        = page.locator("//input[@value='OK' or @value='Ok' or text()='OK' or text()='Ok' or contains(@id, 'msgHibernateBtn') or contains(@id, 'popupOk')]");
    }

    async clickMainDashboardRegistration() {
        await this.mainDashboardRegistrationTile.waitFor({ state: 'visible', timeout: 10000 });
        await this.mainDashboardRegistrationTile.click();
    }

    async navigateToNewRegistrationForm() {
        await this.innerGridRegistrationFormLink.waitFor({ state: 'visible', timeout: 10000 });
        await this.innerGridRegistrationFormLink.hover();
        await this.innerGridRegistrationFormLink.click();
    }

    /**
     * Helper method to handle dynamic RichFaces select components via fast DOM injection
     */
    async injectSelectOption(locator, targetText) {
        await locator.waitFor({ state: 'attached', timeout: 10000 });

        const locatorString = locator.toString();
        const idMatch = locatorString.match(/id=["']([^"']+)["']/);
        const rawId = idMatch ? idMatch[1] : null;

        if (rawId) {
            await this.page.waitForFunction((targetId) => {
                const el = document.getElementById(targetId);
                return el && el.options.length > 1;
            }, rawId, { timeout: 5000 }).catch(() => {});
        } else {
            await this.page.waitForTimeout(1000);
        }

        const elementHandle = await locator.elementHandle();
        const cleanVal = targetText.replace('.', '').trim().toUpperCase();

        await this.page.evaluate(([el, val, clean]) => {
            let targetOption = Array.from(el.options).find(opt => {
                const optText = opt.text.trim().toUpperCase();
                return optText === val.toUpperCase() || optText === clean || optText.includes(clean) || clean.includes(optText);
            });

            if (targetOption) {
                el.value = targetOption.value;
            } else if (el.options.length > 1) {
                el.selectedIndex = 1;
            }
            el.dispatchEvent(new Event('change', { bubbles: true }));
        }, [elementHandle, targetText, cleanVal]);

        await locator.press('Tab');
    }

    /**
     * Unified method to sequentially fill the complete patient registration form
     */
    async fillPatientRegistrationForm(patientData) {
        const { prefix, firstName, lastName, mobile, dob, gender, houseName, locality, district, phone1, department, consultant, consultantType, tokenNumber } = patientData;

        await this.page.waitForLoadState('domcontentloaded');

        // 1. SELECT PREFIX
        console.log(`1. Selecting Title Prefix: ${prefix}...`);
        await this.prefixDropdown.waitFor({ state: 'visible', timeout: 15000 });
        await this.injectSelectOption(this.prefixDropdown, prefix);
        await this.page.waitForTimeout(500);

        // 2. FIRST NAME
        console.log("2. Entering First Name...");
        await this.firstNameField.waitFor({ state: 'visible', timeout: 10000 });
        await this.firstNameField.focus();
        await this.firstNameField.fill(firstName);

        // 3. LAST NAME
        console.log("3. Entering Last Name...");
        await this.lastNameField.waitFor({ state: 'visible', timeout: 5000 });
        await this.lastNameField.fill(lastName);

        // 4. MOBILE (Updated to natural sequence typing to bypass input validation masks)
        console.log("4. Entering Mobile Number with keystroke simulation...");
        await this.mobileField.waitFor({ state: 'visible', timeout: 5000 });
        await this.mobileField.focus();
        await this.mobileField.click({ clickCount: 3 });
        await this.page.keyboard.press('Backspace');
        await this.page.waitForTimeout(200);

        const cleanMobile = mobile.toString().replace(/\D/g, '');
        await this.mobileField.pressSequentially(cleanMobile, { delay: 50 });
        await this.mobileField.press('Tab');
        await this.page.waitForTimeout(300);

        // 5. ENTER DOB
        console.log("5. Entering Date of Birth...");
        await this.dobInputField.waitFor({ state: 'visible', timeout: 5000 });
        await this.dobInputField.focus();
        await this.dobInputField.click({ clickCount: 3 });
        await this.page.keyboard.press('Backspace');
        await this.page.waitForTimeout(200);

        const rawDigitsDob = dob.replace(/\D/g, '');
        console.log(`Typing raw digits to let input mask format naturally: ${rawDigitsDob}`);

        await this.dobInputField.pressSequentially(rawDigitsDob, { delay: 60 });
        await this.page.waitForTimeout(200);

        await this.dobInputField.press('Tab');
        console.log("Waiting for age calculation reloads...");
        await this.page.waitForTimeout(3000);

        // 6. SELECT GENDER
        console.log(`6. Selecting Gender: ${gender}...`);
        await this.injectSelectOption(this.genderDropdown, gender);
        await this.page.waitForTimeout(500);

        // 7. ENTER HOUSE NAME
        console.log("7. Entering House Name/No...");
        await this.houseNameField.waitFor({ state: 'visible', timeout: 5000 });
        await this.houseNameField.fill(houseName);

        // 8. ENTER LOCALITY
        console.log("8. Entering Locality...");
        await this.localityField.waitFor({ state: 'visible', timeout: 5000 });
        await this.localityField.focus();
        await this.localityField.fill(locality);
        await this.localityField.press('Tab');
        await this.page.waitForTimeout(2000);

        // 9. SELECT DISTRICT
        console.log(`9. Selecting District: ${district}...`);
        await this.injectSelectOption(this.districtSelect, district);
        await this.page.waitForTimeout(1000);

        // 9b. ENTER SECONDARY PHONE (Updated to simulate natural keystroke sequences)
        if (phone1) {
            console.log(`9b. Entering Secondary Phone field: ${phone1}`);
            await this.phone1Field.waitFor({ state: 'visible', timeout: 5000 });
            await this.phone1Field.focus();
            await this.phone1Field.click({ clickCount: 3 });
            await this.page.keyboard.press('Backspace');
            await this.page.waitForTimeout(200);

            const cleanPhone1 = phone1.toString().replace(/\D/g, '');
            await this.phone1Field.pressSequentially(cleanPhone1, { delay: 50 });
            await this.phone1Field.press('Tab');
            await this.page.waitForTimeout(500);
        }

        // --- ENCOUNTER DETAILS ---

        // 10. SELECT DEPARTMENT
        console.log(`10. Selecting Department: ${department}`);
        await this.injectSelectOption(this.departmentSelect, department);
        await this.page.waitForTimeout(2000);

        // 11. SELECT CONSULTANT
        console.log(`11. Selecting Consultant: ${consultant}`);
        await this.injectSelectOption(this.consultantSelect, consultant);
        await this.page.waitForTimeout(2000);

        // 12. SELECT CONSULTANT TYPE
        console.log(`12. Selecting Consultant Type: ${consultantType}`);
        await this.injectSelectOption(this.consultantTypeSelect, consultantType);
        await this.page.waitForTimeout(1000);

        // 13. SELECT TOKEN NUMBER
        console.log(`13. Clicking Token Number: ${tokenNumber}`);
        const targetTokenTile = this.page.locator(`//div[contains(@id, 'tokens')]//span[text()='${tokenNumber}']`);
        await targetTokenTile.waitFor({ state: 'visible', timeout: 5000 });
        await targetTokenTile.click();
        console.log(`Token ${tokenNumber} selected successfully!`);
        await this.page.waitForTimeout(1500);

        // 14. CLICK REGISTER BUTTON
        console.log("14. Clicking the Register Button...");
        await this.registerButton.waitFor({ state: 'visible', timeout: 5000 });
        await this.registerButton.click();
        console.log("Register Form Submitted Successfully!");

        // 15. CAPTURE POPUP AND COPY MRN VALUE
        console.log("15. Waiting dynamically for success confirmation popup window layers...");

        let generatedMRN = "EMPTY";

        // Added dynamic wait for the popup container instead of a fixed timer sleep
        try {
            await this.popupMessageContainer.waitFor({ state: 'visible', timeout: 12000 });
            console.log("Success confirmation popup container layer detected!");
        } catch (waitErr) {
            console.log("Popup container did not appear dynamically within 12 seconds. Proceeding to direct extraction options...");
        }

        try {
            const entirePageText = await this.page.innerText('body');
            const mrnMatch = entirePageText.match(/(?:MRN|MR No|Patient ID)[:\s]*([A-Za-z0-9\/_-]+)/i);

            if (mrnMatch && mrnMatch[1]) {
                generatedMRN = mrnMatch[1].trim();
                console.log(`Successfully parsed MRN from Page/Popup Layer Text: ${generatedMRN}`);
            }
        } catch (popupErr) {
            console.log("Standard string expression regex check bypassed.");
        }

        // Close the popup window dynamically if an OK button exists
        try {
            if (await this.popupOkButton.count() > 0) {
                console.log("Dismissing success dialogue box modal layer...");
                await this.popupOkButton.first().click();
                await this.page.waitForTimeout(1500);
            }
        } catch (btnErr) {
            console.log("No floating overlay closing actions required.");
        }

        if (generatedMRN === "EMPTY") {
            try {
                await this.flexibleMrnField.waitFor({ state: 'visible', timeout: 4000 });
                const mrnValueAttribute = await this.flexibleMrnField.getAttribute("value");
                const mrnInnerText = await this.flexibleMrnField.innerText();
                generatedMRN = (mrnValueAttribute && mrnValueAttribute.trim() !== "") ? mrnValueAttribute : mrnInnerText;
            } catch (e) {
                try {
                    generatedMRN = await this.page.evaluate(() => {
                        var el = document.querySelector('[id*="mrnoId"]');
                        return el ? (el.value || el.innerText || el.textContent) : 'EMPTY';
                    });
                } catch (jsEx) {
                    generatedMRN = "UNABLE TO EXTRACT DOM VALUE";
                }
            }
        }

        console.log("==================================================");
        console.log(`GENERATED PATIENT MRN NUMBER: ${generatedMRN ? generatedMRN.trim() : "EMPTY"}`);
        console.log("==================================================");

        return generatedMRN ? generatedMRN.trim() : "EMPTY";
    }
}

module.exports = { RegistrationPage };