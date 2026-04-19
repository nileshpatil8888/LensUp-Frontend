package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

/**
 * Page Object for the LensUp Home / Landing page (/).
 * Covers the marketing hero section and navigation links.
 */
public class HomePage extends BasePage {

    // ---- Locators ----

    private static final SelfHealingLocator SIGN_IN_NAV_LINK = new SelfHealingLocator(
            By.cssSelector("a[href='/signin'], nav a[href*='signin']"),
            By.xpath("//a[normalize-space()='Sign In' or contains(@href,'signin')]"),
            "sign in navigation link"
    );

    private static final SelfHealingLocator SIGN_UP_NAV_LINK = new SelfHealingLocator(
            By.cssSelector("a[href='/signup'], nav a[href*='signup']"),
            By.xpath("//a[normalize-space()='Sign Up' or contains(@href,'signup')]"),
            "sign up navigation link"
    );

    private static final SelfHealingLocator HERO_CTA_BUTTON = new SelfHealingLocator(
            By.cssSelector("section button, .hero button, main > div:first-child button"),
            By.xpath("//main//button[1] | //section[1]//button[1]"),
            "hero call to action button"
    );

    private static final SelfHealingLocator PAGE_HEADING = new SelfHealingLocator(
            By.cssSelector("h1"),
            By.xpath("//h1"),
            "main heading"
    );

    // ---- Constructor ----

    public HomePage(WebDriver driver) {
        super(driver);
    }

    // ---- Actions ----

    public HomePage open(String baseUrl) {
        navigateTo(baseUrl + "/");
        log.info("Opened Home page");
        return this;
    }

    public SignInPage clickSignIn() {
        click(SIGN_IN_NAV_LINK);
        return new SignInPage(driver);
    }

    public SignUpPage clickSignUp() {
        click(SIGN_UP_NAV_LINK);
        return new SignUpPage(driver);
    }

    public void clickHeroCta() {
        click(HERO_CTA_BUTTON);
    }

    // ---- Assertion helpers ----

    public String getHeadingText() {
        return getText(PAGE_HEADING);
    }

    public boolean isSignInLinkVisible() {
        return isDisplayed(SIGN_IN_NAV_LINK);
    }

    public boolean isSignUpLinkVisible() {
        return isDisplayed(SIGN_UP_NAV_LINK);
    }

    /**
     * Waits for the home page to be fully loaded by checking for the H1 heading.
     */
    public boolean waitForLoad(int timeoutSeconds) {
        return wait.waitForVisibility(By.cssSelector("h1"), timeoutSeconds) != null;
    }
}
