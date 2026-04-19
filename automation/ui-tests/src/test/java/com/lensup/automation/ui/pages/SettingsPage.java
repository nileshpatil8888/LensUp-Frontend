package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

/**
 * Page Object for the Settings page (/settings).
 *
 * Key form fields (from Settings.tsx):
 *   - First name: placeholder="Enter your first name"
 *   - Last name:  placeholder="Enter your last name"
 *   - Phone:      placeholder="Enter your phone number"
 *   - Bio:        placeholder="Tell us about yourself..."
 *   - Save button for profile section
 */
public class SettingsPage extends BasePage {

    // ---- Locators ----

    private static final SelfHealingLocator FIRST_NAME_INPUT = new SelfHealingLocator(
            By.cssSelector("input[placeholder='Enter your first name']"),
            By.xpath("//input[@placeholder='Enter your first name']"),
            "first name input"
    );

    private static final SelfHealingLocator LAST_NAME_INPUT = new SelfHealingLocator(
            By.cssSelector("input[placeholder='Enter your last name']"),
            By.xpath("//input[@placeholder='Enter your last name']"),
            "last name input"
    );

    private static final SelfHealingLocator BIO_INPUT = new SelfHealingLocator(
            By.cssSelector("textarea[placeholder='Tell us about yourself...']"),
            By.xpath("//textarea[contains(@placeholder,'about yourself')]"),
            "bio textarea"
    );

    /** The 'Save Changes' button in the profile section (first save button on page). */
    private static final SelfHealingLocator SAVE_PROFILE_BUTTON = new SelfHealingLocator(
            By.xpath("(//button[@type='submit' or (contains(normalize-space(),'Save') and not(contains(normalize-space(),'Password')))])[1]"),
            By.xpath("//button[contains(normalize-space(),'Save Changes')]"),
            "save profile button"
    );

    private static final SelfHealingLocator PAGE_HEADING = new SelfHealingLocator(
            By.xpath("//h1[contains(normalize-space(),'Settings') or contains(normalize-space(),'Profile')]"),
            By.cssSelector("h1, h2"),
            "settings heading"
    );

    private static final SelfHealingLocator SUCCESS_TOAST = new SelfHealingLocator(
            By.cssSelector("[role='status'], [data-sonner-toast], .toast, [class*='toast']"),
            By.xpath("//*[@role='status' or contains(@class,'toast')]"),
            "success toast"
    );

    // ---- Constructor ----

    public SettingsPage(WebDriver driver) {
        super(driver);
    }

    // ---- Actions ----

    public SettingsPage open(String baseUrl) {
        navigateTo(baseUrl + "/settings");
        log.info("Opened Settings page");
        return this;
    }

    public SettingsPage setFirstName(String firstName) {
        type(FIRST_NAME_INPUT, firstName);
        return this;
    }

    public SettingsPage setLastName(String lastName) {
        type(LAST_NAME_INPUT, lastName);
        return this;
    }

    public SettingsPage setBio(String bio) {
        try {
            type(BIO_INPUT, bio);
        } catch (Exception e) {
            log.warn("Bio textarea not found or not interactable: {}", e.getMessage());
        }
        return this;
    }

    public SettingsPage clickSaveProfile() {
        click(SAVE_PROFILE_BUTTON);
        log.info("Clicked Save Profile");
        return this;
    }

    // ---- Assertions / Queries ----

    public boolean isLoaded() {
        return wait.waitForUrlContains("/settings", 15);
    }

    public boolean waitForLoad(int timeoutSeconds) {
        return wait.waitForUrlContains("/settings", timeoutSeconds);
    }

    public boolean isSuccessToastVisible() {
        try {
            Thread.sleep(1000);
        } catch (InterruptedException ignored) {}
        return isDisplayed(SUCCESS_TOAST);
    }
}
