const { test } = require('@playwright/test');
const { RegistrationPage } = require('../pages/RegistrationPage');

test('Verify New Patient Registration and Capture MRN', async ({ page }) => {
    // 1. Navigate to your app
    await page.goto('http://192.168.1.89:8080/life/Login.jsf');

    // 2. Initialize POM class
    const registration = new RegistrationPage(page);

    // 3. Define dataset match structure
    const patientData = {
        prefix: "Mr.",
        firstName: "Rahul",
        lastName: "Kumar",
        mobile: "917736405311",
        dob: "20-06-1995",
        gender: "Male",
        houseName: "Green Villa",
        locality: "Kochi",
        district: "Ernakulam",
        landline :"919895971460",
        department: "CARDIOLOGY",
        consultant: "DR. KHALEEL V K",
        consultantType: "NORMAL",
        tokenNumber: "5"
    };

    // 4. Run execution blocks
    await registration.clickMainDashboardRegistration();
    await registration.navigateToNewRegistrationForm();
    await registration.fillPatientRegistrationForm(patientData);
});