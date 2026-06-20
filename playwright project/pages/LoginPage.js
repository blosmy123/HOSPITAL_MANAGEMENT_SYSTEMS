class LoginPage {
    /**
     * @param {import('@playwright/test').Page} page
     */
    constructor(page) {
        this.page = page;

        // Locators targeting IDs ending with the keyword to handle JSF prefixes safely
        this.usernameField = page.locator('input[id$="username"], #username');
        this.passwordField = page.locator('input[type="password"], input[id$="password"], #password');
        this.loginButton = page.locator('input[id$="submit"], #submit, button[id$="submit"], input[type="submit"], input[value="Login"], input[value="Submit"]');
    }

    async enterUsername(user) {
        console.log(`Attempting to fill username with: ${user}`);
        await this.usernameField.waitFor({ state: 'visible', timeout: 15000 });
        await this.usernameField.fill(user);
    }

    async enterPassword(pass) {
        console.log("Waiting for username processing and network idle...");
        await this.page.waitForLoadState('networkidle').catch(() => {});

        console.log(`Attempting to fill password field...`);
        await this.passwordField.waitFor({ state: 'visible', timeout: 15000 });
        await this.passwordField.focus();
        await this.passwordField.fill(pass);
    }

    async clickLogin() {
        console.log("Attempting to click the login button...");
        await this.page.waitForLoadState('networkidle').catch(() => {});

        try {
            // Using .first() avoids strict mode errors if multiple matches exist
            await this.loginButton.first().waitFor({ state: 'visible', timeout: 5000 });
            await this.loginButton.first().click();
            console.log("Login button clicked successfully.");
        } catch (e) {
            console.log("Standard selectors blocked. Using text-based fallback click...");
            const textFallback = this.page.locator(
                'button:has-text("Login"), input[value*="Login"], button:has-text("Submit"), a:has-text("Login")'
            );
            await textFallback.first().waitFor({ state: 'visible', timeout: 5000 });
            await textFallback.first().click();
        }
    }

    /**
     * Shorthand workflow strategy to perform a complete login sequence
     */
    async login(user, pass) {
        await this.enterUsername(user);
        await this.enterPassword(pass);
        await this.clickLogin();
    }
}

module.exports = { LoginPage };