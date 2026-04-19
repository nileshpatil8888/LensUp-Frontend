package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

/**
 * Page Object for the LensUp Sign-In page (/signin).
 *
 * Observed HTML (from React source — no id/data-testid attributes):
 *   <input type="email" placeholder="you@example.com" />
 *   <input type="password" placeholder="••••••••" />
 *   <button type="submit">Sign In</button>
 *   <a href="/signup">Create an account</a>
 */
public class SignInPage extends BasePage {

    // ---- Locators ----
    private static final SelfHealingLocator EMAIL_INPUT = new SelfHealingLocator(
            By.cssSelector("input[type='email']"),
            By.xpath("//input[@type='email']"),
            "email input"
    );

    private static final SelfHealingLocator PASSWORD_INPUT = new SelfHealingLocator(
            By.cssSelector("input[type='password']"),
            By.xpath("//input[@type='password']"),
            "password input"
    );

    private static final SelfHealingLocator SIGN_IN_BUTTON = new SelfHealingLocator(
            By.cssSelector("button[type='submit']"),
            By.xpath("//button[@type='submit' and normalize-space()='Sign In']"),
            "sign in button"
    );

    private static final SelfHealingLocator CREATE_ACCOUNT_LINK = new SelfHealingLocator(
            By.cssSelector("a[href='/signup']"),
            By.xpath("//a[contains(normalize-space(),'Create')]"),
            "create account link"
    );

    private static final SelfHealingLocator ERROR_MESSAGE = new SelfHealingLocator(
            By.cssSelector("[role='alert'], .text-red-500, .text-destructive"),
            By.xpath("//*[contains(@class,'error') or contains(@class,'alert')]"),
            "error message"
    );

    // ---- Constructor ----

    public SignInPage(WebDriver driver) {
        super(driver);
    }

    // ---- Actions ----

    public SignInPage open(String baseUrl) {
        navigateTo(baseUrl + "/signin");
        log.info("Opened Sign-In page");
        return this;
    }

    public SignInPage enterEmail(String email) {
        type(EMAIL_INPUT, email);
        return this;
    }

    public SignInPage enterPassword(String password) {
        type(PASSWORD_INPUT, password);
        return this;
    }

    public void clickSignIn() {
        click(SIGN_IN_BUTTON);
        log.info("Sign In button clicked");
    }

    public void clickCreateAccount() {
        click(CREATE_ACCOUNT_LINK);
    }

    // ---- Compound actions ----

    /**
     * Fills in credentials and submits the sign-in form.
     *
     * @param email    user email
     * @param password user password
     */
    public void signIn(String email, String password) {
        enterEmail(email);
        enterPassword(password);
        clickSignIn();
    }

    // ---- Assertions helpers ----

    public boolean isSignInButtonPresent() {
        return isDisplayed(SIGN_IN_BUTTON);
    }

    public boolean isErrorMessageDisplayed() {
        return isDisplayed(ERROR_MESSAGE);
    }

    public String getErrorMessage() {
        return getText(ERROR_MESSAGE);
    }

    /**
     * Waits for the URL to change away from /signin (indicating successful redirect).
     * Covers all known post-login destinations:
     *   /bookings            — CLIENT redirect
     *   /photographer-dashboard — PHOTOGRAPHER redirect
     *   /Home                — fallback / intended-path redirect
     */
    public boolean waitForSuccessfulLogin(int timeoutSeconds) {
        return wait.waitForUrlContains("/bookings", timeoutSeconds)
                || wait.waitForUrlContains("/photographer-dashboard", timeoutSeconds)
                || wait.waitForUrlContains("/Home", timeoutSeconds);
    }
}
