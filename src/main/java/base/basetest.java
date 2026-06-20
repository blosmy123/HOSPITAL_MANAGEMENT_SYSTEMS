package base;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.AfterMethod;
import java.util.concurrent.TimeUnit;

public class basetest {
    protected WebDriver driver;

    @BeforeMethod // 🟢 Tells TestNG to execute this automatically BEFORE every single test
    public void setUp() {
        // Create ChromeOptions to configure browser behavior
        ChromeOptions options = new ChromeOptions();

        // Detect if the test is running locally or inside GitHub Actions CI/CD
        if (System.getenv("GITHUB_ACTIONS") != null) {
            System.out.println("Running inside CI/CD Pipeline - Enabling Headless Mode...");
            options.addArguments("--headless=new");
            options.addArguments("--no-sandbox");
            options.addArguments("--disable-dev-shm-usage");
        } else {
            System.out.println("Running locally on your computer - Displaying Browser UI...");
            // Only set the local driver path if running on your machine
            System.setProperty("webdriver.chrome.driver", "D:\\automation\\chromedriver-win64\\chromedriver.exe");
        }

        // Pass the options configuration directly into your ChromeDriver constructor
        driver = new ChromeDriver(options);

        driver.manage().timeouts().implicitlyWait(10, TimeUnit.SECONDS);
        driver.manage().window().maximize();
    }

    @AfterMethod // 🟢 Tells TestNG to execute this automatically AFTER every single test (even if it fails!)
    public void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }
}git --version