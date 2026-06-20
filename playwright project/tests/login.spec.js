const { test } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { RegistrationPage } = require('../pages/RegistrationPage');

test('Verify User Login followed by Patient Registration Flow', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const registrationPage = new RegistrationPage(page);

    // 1. Navigate directly to your application
    await page.goto('http://192.168.1.89:8080/life/Login.jsf');

    // 2. Perform Login actions safely
    console.log("Starting authentication process...");
    await loginPage.login('admin', '12345');

    // 3. Navigate into the Patient Registration Section
    console.log("Login successful! Moving to Patient Registration module...");
    await registrationPage.clickMainDashboardRegistration();
    await registrationPage.navigateToNewRegistrationForm();

    // 4. Test dataset payload configuration
    const patientData = {
        prefix: "Mr.",
        firstName: "Rahul",
        lastName: "Kumar",
        mobile: "9876543210",
        dob: "25-06-1995",
        gender: "Male",
        houseName: "Green Villa",
        locality: "Kochi",
        district: "Ernakulam",
        department: "CARDIOLOGY",
        consultant: "DR. KHALEEL V K",
        consultantType: "NORMAL",
        tokenNumber: "5"
    };

    // 5. Complete form automation sequence and capture metrics
    const finalCapturedMRN = await registrationPage.fillPatientRegistrationForm(patientData);
    console.log(`Execution complete! Successfully captured System MRN Record: ${finalCapturedMRN}`);
});