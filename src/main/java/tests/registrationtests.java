package tests;

import base.basetest;
import pages.loginpage;
import pages.registrationpage;
import org.testng.annotations.Test;

public class registrationtests extends basetest {

    @Test
    public void verifyNavigationToNewPatientForm() throws InterruptedException {
        // Step 1: Login
        driver.get("http://192.168.1.89:8080/life/Login.jsf");
        loginpage loginPage = new loginpage(driver);
        loginPage.enterUsername("admin");
        loginPage.enterPassword("12345");
        loginPage.clickLogin();

        // Step 2: Navigate to Registration
        registrationpage regPage = new registrationpage(driver);
        System.out.println("Clicking main Registration dashboard tile...");
        regPage.clickMainDashboardRegistration();
        Thread.sleep(4000);

        regPage.navigateToNewRegistrationForm();
        Thread.sleep(3000);

        // Step 3: Fill Form in Order: Prefix, FirstName, LastName, Mobile, DOB, Gender
        regPage.fillPatientRegistrationForm(
                "Mr.", "riya", "DOE", "917736405311", "25-06-1995", "Male",
                "Green Villa", "Tripunithura", "ERNAKULAM",
                "CARDIOLOGY", "DR. KHALEEL V K", "NORMAL", "5"
        );

        System.out.println("Form process complete!");
        Thread.sleep(5000);
    }
}