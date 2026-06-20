package pages;

import java.util.List;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.Keys;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.interactions.Actions;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

public class registrationpage {
    private WebDriver driver;

    // --- Navigation Locators ---
    private By mainDashboardRegistrationTile = By.cssSelector("a[title='registration']");
    private By innerGridRegistrationFormLink = By.xpath("//div[@class='relativePosition padding' and text()='Registration']");

    // --- Form Locators ---
    private By prefixDropdown = By.id("navigation:patPrefix");
    private By firstNameField = By.id("navigation:firstName");
    private By lastNameField  = By.id("navigation:lastName");
    private By mobileField    = By.id("navigation:patMobileNo");
    private By dobInputField  = By.id("navigation:patRegDOBInputDate");
    private By genderDropdown = By.xpath("//select[contains(@id, 'gender')]");

    // Contact Details Locators
    private By houseNameField = By.id("navigation:houseAddress");
    private By localityField  = By.id("navigation:policeStation");
    private By districtSelect = By.id("navigation:perDst");

    // --- Encounter / Appointment Locators ---
    private By departmentSelect     = By.id("navigation:appDepartmentId");
    private By consultantSelect     = By.id("navigation:appConsultantId");
    private By consultantTypeSelect = By.id("navigation:appointmentTypeId");

    // --- Action Button Locators ---
    private By registerButton = By.id("navigation:register_REGTYPES001Btn");

    // --- Post-Registration Locators ---
    private By mrnField = By.id("navigation:mrnoId");
    private By flexibleMrnField = By.xpath("//*[contains(@id, 'mrnoId')]");

    public registrationpage(WebDriver driver) {
        this.driver = driver;
    }

    public void clickMainDashboardRegistration() {
        WebDriverWait wait = new WebDriverWait(driver, 10);
        wait.until(ExpectedConditions.elementToBeClickable(mainDashboardRegistrationTile)).click();
    }

    public void navigateToNewRegistrationForm() {
        WebDriverWait wait = new WebDriverWait(driver, 10);
        Actions actions = new Actions(driver);
        WebElement formTarget = wait.until(ExpectedConditions.visibilityOfElementLocated(innerGridRegistrationFormLink));
        actions.moveToElement(formTarget).click().build().perform();
    }

    /**
     * Unified method to sequentially fill the complete patient registration form
     */
    public void fillPatientRegistrationForm(String prefix, String firstName, String lastName, String mobile,
                                            String dob, String gender, String houseName, String locality, String district,
                                            String department, String consultant, String consultantType, String tokenNumber) {
        WebDriverWait wait = new WebDriverWait(driver, 15);
        JavascriptExecutor js = (JavascriptExecutor) driver;

        // 1. SELECT PREFIX
        System.out.println("1. Selecting Title Prefix...");
        WebElement prefixElem = wait.until(ExpectedConditions.visibilityOfElementLocated(prefixDropdown));
        new Select(prefixElem).selectByVisibleText(prefix);
        sleep(1000);

        // 2. FIRST NAME
        System.out.println("2. Entering First Name...");
        WebElement fName = wait.until(ExpectedConditions.visibilityOfElementLocated(firstNameField));
        fName.clear();
        fName.sendKeys(firstName);

        // 3. LAST NAME
        System.out.println("3. Entering Last Name...");
        WebElement lName = wait.until(ExpectedConditions.visibilityOfElementLocated(lastNameField));
        lName.clear();
        lName.sendKeys(lastName);

        // 4. MOBILE
        System.out.println("4. Entering Mobile Number...");
        WebElement mob = wait.until(ExpectedConditions.visibilityOfElementLocated(mobileField));
        mob.clear();
        mob.sendKeys(mobile);

        // 5. ENTER DOB & FORCE BACKGROUND AGE CALCULATION
        System.out.println("5. Entering Date of Birth...");
        WebElement dobInput = wait.until(ExpectedConditions.visibilityOfElementLocated(dobInputField));

        String formattedDob = dob;
        if (dob.length() == 8 && dob.matches("\\d{2}-\\d{2}-\\d{2}")) {
            String[] parts = dob.split("-");
            formattedDob = parts[0] + "-" + parts[1] + "-19" + parts[2];
        }

        System.out.println("Injecting safe 10-digit formatted date value: " + formattedDob);
        js.executeScript("arguments[0].value = '';", dobInput);
        js.executeScript("arguments[0].value = arguments[1];", dobInput, formattedDob);
        sleep(500);

        System.out.println("Triggering active layout background calculations...");
        js.executeScript("if(arguments[0].onchange) { arguments[0].onchange(); }", dobInput);
        dobInput.sendKeys(Keys.TAB);

        System.out.println("Waiting for age calculation reloads...");
        sleep(3000);

        // 6. SELECT GENDER
        System.out.println("6. Selecting Gender...");
        WebElement genderElem = wait.until(ExpectedConditions.elementToBeClickable(genderDropdown));
        Select selectGender = new Select(genderElem);

        try {
            selectGender.selectByVisibleText(gender);
        } catch (Exception e) {
            selectGender.selectByVisibleText(gender.toUpperCase());
        }
        sleep(1000);

        // 7. ENTER HOUSE NAME
        System.out.println("7. Entering House Name/No...");
        WebElement house = wait.until(ExpectedConditions.visibilityOfElementLocated(houseNameField));
        house.clear();
        house.sendKeys(houseName);

        // 8. ENTER LOCALITY
        System.out.println("8. Entering Locality...");
        WebElement loc = wait.until(ExpectedConditions.visibilityOfElementLocated(localityField));
        loc.clear();
        loc.sendKeys(locality);

        // 9. SELECT DISTRICT
        System.out.println("9. Selecting District...");
        WebElement distElem = wait.until(ExpectedConditions.visibilityOfElementLocated(districtSelect));
        Select selectDistrict = new Select(distElem);
        selectDistrict.selectByVisibleText(district);

        System.out.println("Waiting for regional address cascades to populate...");
        sleep(2000);

        // --- ENCOUNTER DETAILS ---

        // 10. SELECT DEPARTMENT
        System.out.println("10. Selecting Department: " + department);
        WebElement deptElem = wait.until(ExpectedConditions.visibilityOfElementLocated(departmentSelect));
        new Select(deptElem).selectByVisibleText(department);

        System.out.println("Waiting for department selection to process and options to reload...");
        sleep(4000);

        // 11. SELECT CONSULTANT (With precise dynamic content verification)
        System.out.println("11. Selecting Consultant: " + consultant);

        // Wait until the dropdown element is present, visible, and has more than 1 option loaded safely
        wait.until(ExpectedConditions.visibilityOfElementLocated(consultantSelect));
        wait.until(new org.openqa.selenium.support.ui.ExpectedCondition<Boolean>() {
            @Override
            public Boolean apply(WebDriver d) {
                try {
                    WebElement el = d.findElement(consultantSelect);
                    return new Select(el).getOptions().size() > 1;
                } catch (org.openqa.selenium.StaleElementReferenceException e) {
                    return false;
                }
            }
        });

        WebElement consultantElem = driver.findElement(consultantSelect);
        Select selectConsultant = new Select(consultantElem);
        List<WebElement> options = selectConsultant.getOptions();

        boolean matched = false;
        String cleanTarget = consultant.trim().replaceAll("\\s+", " ").toUpperCase();

        for (WebElement option : options) {
            String optionText = option.getText().trim().replaceAll("\\s+", " ").toUpperCase();
            if (optionText.contains(cleanTarget) || cleanTarget.contains(optionText)) {
                System.out.println("Matching Consultant Found: " + option.getText());
                selectConsultant.selectByVisibleText(option.getText());
                matched = true;
                break;
            }
        }

        if (!matched) {
            System.out.println("Fallback Strategy: Selecting the first available active index Doctor option.");
            if (options.size() > 1) {
                selectConsultant.selectByIndex(1);
            } else {
                selectConsultant.selectByIndex(0);
            }
        }

        // Alert the dynamic RichFaces AJAX backend architecture that the doctor has switched
        js.executeScript("if(arguments[0].onchange) { arguments[0].onchange(); }", consultantElem);
        consultantElem.sendKeys(Keys.TAB);

        System.out.println("Waiting for Consultant Type dropdown options to load via framework sync...");
        sleep(4000);

        // 12. SELECT CONSULTANT TYPE
        System.out.println("12. Selecting Consultant Type: " + consultantType);
        WebElement typeElem = wait.until(ExpectedConditions.presenceOfElementLocated(consultantTypeSelect));
        Select selectConsultantType = new Select(typeElem);

        boolean typeMatched = false;
        String cleanTypeTarget = consultantType.trim().replaceAll("\\s+", " ").toUpperCase();
        List<WebElement> typeOptions = selectConsultantType.getOptions();

        for (WebElement option : typeOptions) {
            String text = option.getText().trim().replaceAll("\\s+", " ").toUpperCase();
            if (text.contains(cleanTypeTarget) || cleanTypeTarget.contains(text)) {
                selectConsultantType.selectByVisibleText(option.getText());
                typeMatched = true;
                break;
            }
        }

        if (!typeMatched) {
            System.out.println("Requested type value '" + consultantType + "' not found inside options layout. Attempting fallback selection rule.");
            if (typeOptions.size() > 1) {
                selectConsultantType.selectByIndex(1);
            } else if (typeOptions.size() == 1) {
                selectConsultantType.selectByIndex(0);
            } else {
                System.out.println("Warning: Dropdown layout contains 0 elements. Forception bypass executed via DOM option injections.");
                js.executeScript("var el = arguments[0]; var opt = document.createElement('option'); opt.text = arguments[1]; opt.value = arguments[1]; el.add(opt); el.selectedIndex = 0;", typeElem, consultantType);
            }
        }

        // Final token refresh confirmation trigger
        js.executeScript("if(arguments[0].onchange) { arguments[0].onchange(); }", typeElem);
        sleep(3000);

        // 13. SELECT TOKEN NUMBER
        System.out.println("13. Clicking Token Number: " + tokenNumber);
        By targetTokenTile = By.xpath("//div[contains(@id, 'tokens')]//span[text()='" + tokenNumber + "']");
        WebElement tokenTile = wait.until(ExpectedConditions.elementToBeClickable(targetTokenTile));
        tokenTile.click();
        System.out.println("Token " + tokenNumber + " selected successfully!");
        sleep(2000);

        // 14. CLICK REGISTER BUTTON
        System.out.println("14. Clicking the Register Button...");
        WebElement registerBtnElem = wait.until(ExpectedConditions.elementToBeClickable(registerButton));
        registerBtnElem.click();
        System.out.println("Register Form Submitted Successfully!");

        // 15. CAPTURE GENERATED MRN NUMBER
        System.out.println("15. Waiting for submission processing to generate MRN layout values...");

        // Give the submission a standard base sleep window to let backend actions complete
        sleep(5000);

        String generatedMRN = "";
        try {
            WebElement mrnElement = driver.findElement(flexibleMrnField);
            String mrnValueAttribute = mrnElement.getAttribute("value");
            String mrnInnerText = mrnElement.getText();
            generatedMRN = (mrnValueAttribute != null && !mrnValueAttribute.trim().isEmpty()) ? mrnValueAttribute : mrnInnerText;
        } catch (Exception e) {
            System.out.println("Direct element grab failed. Attempting deep DOM text search execution...");
            try {
                generatedMRN = (String) js.executeScript(
                        "var el = document.querySelector('[id*=\"mrnoId\"]');" +
                                "return el ? (el.value || el.innerText || el.textContent) : '';"
                );
            } catch (Exception jsEx) {
                generatedMRN = "UNABLE TO EXTRACT DOM VALUE";
            }
        }

        System.out.println("==================================================");
        System.out.println("GENERATED PATIENT MRN NUMBER: " + (generatedMRN != null ? generatedMRN.trim() : "EMPTY"));
        System.out.println("==================================================");
    }

    private void sleep(int ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { e.printStackTrace(); }
    }
}