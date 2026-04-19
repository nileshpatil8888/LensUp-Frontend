package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

/**
 * Page Object for the LensUp Sign-Up page (/signup).
 *
 * Observed HTML (from React source):
 *   <button type="button">Client</button>      — role selector
 *   <button type="button">Photographer</button>
 *   <input placeholder="John" />               — first name
 *   <input placeholder="Doe" />                — last name
 *   <input type="email" placeholder="you@example.com" />
 *   <input type="password" placeholder="Min 8 characters" />
 *   <button type="submit">Create Account</button>
 */
public class SignUpPage extends BasePage {

    // ---- Locators ----

    private static final SelfHealingLocator ROLE_CLIENT = new SelfHealingLocator(
            By.xpath("//button[@type='button' and normalize-space()='Client']"),
            By.xpath("//button[contains(normalize-space(),'Client')]"),
            "client role button"
    );

    private static final SelfHealingLocator ROLE_PHOTOGRAPHER = new SelfHealingLocator(
            By.xpath("//button[@type='button' and normalize-space()='Photographer']"),
            By.xpath("//button[contains(normalize-space(),'Photographer')]"),
            "photographer role button"
    );

    private static final SelfHealingLocator FIRST_NAME_INPUT = new SelfHealingLocator(
            By.cssSelector("input[placeholder='John']"),
            By.xpath("//input[@placeholder='John']"),
            "first name input"
    );

    private static final SelfHealingLocator LAST_NAME_INPUT = new SelfHealingLocator(
            By.cssSelector("input[placeholder='Doe']"),
            By.xpath("//input[@placeholder='Doe']"),
            "last name input"
    );

    private static final SelfHealingLocator EMAIL_INPUT = new SelfHealingLocator(
            By.cssSelector("input[type='email']"),
            By.xpath("//input[@type='email']"),
            "email input"
    );

    private static final SelfHealingLocator PASSWORD_INPUT = new SelfHealingLocator(
            By.cssSelector("input[type='password']"),
            By.xpath("//input[@type='password' or @placeholder='Min 8 characters']"),
            "password input"
    );

    private static final SelfHealingLocator CREATE_ACCOUNT_BUTTON = new SelfHealingLocator(
            By.cssSelector("button[type='submit']"),
            By.xpath("//button[@type='submit' and contains(normalize-space(),'Create Account')]"),
            "create account button"
    );

    private static final SelfHealingLocator SIGN_IN_LINK = new SelfHealingLocator(
            By.cssSelector("a[href='/signin']"),
            By.xpath("//a[contains(normalize-space(),'Sign In') or contains(@href,'signin')]"),
            "sign in link"
    );

    private static final SelfHealingLocator ERROR_MESSAGE = new SelfHealingLocator(
            By.cssSelector("[role='alert'], .text-red-500, .text-destructive"),
            By.xpath("//*[contains(@class,'error') or @role='alert']"),
            "error message"
    );

    // ---- Constructor ----

    public SignUpPage(WebDriver driver) {
        super(driver);
    }

    // ---- Actions ----

    public SignUpPage open(String baseUrl) {
        navigateTo(baseUrl + "/signup");
        log.info("Opened Sign-Up page");
        return this;
    }

    public SignUpPage selectRoleClient() {
        click(ROLE_CLIENT);
        return this;
    }

    public SignUpPage selectRolePhotographer() {
        click(ROLE_PHOTOGRAPHER);
        return this;
    }

    public SignUpPage enterFirstName(String firstName) {
        type(FIRST_NAME_INPUT, firstName);
        return this;
    }

    public SignUpPage enterLastName(String lastName) {
        type(LAST_NAME_INPUT, lastName);
        return this;
    }

    public SignUpPage enterEmail(String email) {
        type(EMAIL_INPUT, email);
        return this;
    }

    public SignUpPage enterPassword(String password) {
        type(PASSWORD_INPUT, password);
        return this;
    }

    public void clickCreateAccount() {
        click(CREATE_ACCOUNT_BUTTON);
        log.info("Create Account button clicked");
    }

    // ---- Compound actions ----

    /**
     * Completes the full sign-up form for a CLIENT user.
     */
    public void registerAsClient(String firstName, String lastName, String email, String password) {
        selectRoleClient();
        enterFirstName(firstName);
        enterLastName(lastName);
        enterEmail(email);
        enterPassword(password);
        clickCreateAccount();
    }

    /**
     * Completes the full sign-up form for a PHOTOGRAPHER user.
     */
    public void registerAsPhotographer(String firstName, String lastName, String email, String password) {
        selectRolePhotographer();
        enterFirstName(firstName);
        enterLastName(lastName);
        enterEmail(email);
        enterPassword(password);
        clickCreateAccount();
    }

    // ---- Assertion helpers ----

    public boolean isCreateAccountButtonPresent() {
        return isDisplayed(CREATE_ACCOUNT_BUTTON);
    }

    public boolean isErrorMessageDisplayed() {
        return isDisplayed(ERROR_MESSAGE);
    }

    public String getErrorMessage() {
        return getText(ERROR_MESSAGE);
    }

    public void clickSignInLink() {
        click(SIGN_IN_LINK);
    }
}
