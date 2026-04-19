package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

/**
 * Page Object for the public Photographer Profile page (/photographer/:id).
 *
 * Key elements (from PhotographerProfile.tsx):
 *   - Profile heading (photographer name)
 *   - "Book Now" button → links to /book/{photographerId}
 *   - Portfolio gallery
 *   - Follow / Message buttons
 */
public class PhotographerProfilePage extends BasePage {

    // ---- Locators ----

    private static final SelfHealingLocator BOOK_NOW_BUTTON = new SelfHealingLocator(
            By.xpath("//button[contains(normalize-space(),'Book Now') or contains(normalize-space(),'Book')]"),
            By.xpath("//a[contains(@href,'/book/')]/button | //a[contains(@href,'/book/')]"),
            "Book Now button"
    );

    private static final SelfHealingLocator BOOK_NOW_LINK = new SelfHealingLocator(
            By.cssSelector("a[href*='/book/']"),
            By.xpath("//a[contains(@href,'/book/')]"),
            "Book Now link"
    );

    private static final SelfHealingLocator PROFILE_HEADING = new SelfHealingLocator(
            By.cssSelector("h1, h2"),
            By.xpath("//h1 | //h2"),
            "photographer name heading"
    );

    private static final SelfHealingLocator PORTFOLIO_SECTION = new SelfHealingLocator(
            By.xpath("//*[contains(normalize-space(),'Portfolio') or contains(@class,'portfolio')]"),
            By.xpath("//section | //div[contains(@class,'portfolio')]"),
            "portfolio section"
    );

    // ---- Constructor ----

    public PhotographerProfilePage(WebDriver driver) {
        super(driver);
    }

    // ---- Actions ----

    /**
     * Navigates directly to a photographer profile by their UUID.
     */
    public PhotographerProfilePage open(String baseUrl, String photographerProfileId) {
        navigateTo(baseUrl + "/photographer/" + photographerProfileId);
        log.info("Opened photographer profile: {}", photographerProfileId);
        return this;
    }

    /**
     * Clicks the "Book Now" button / link to navigate to the booking request page.
     */
    public void clickBookNow() {
        try {
            click(BOOK_NOW_LINK);
            log.info("Clicked Book Now link");
        } catch (Exception e) {
            log.warn("Book Now link not clickable, trying button: {}", e.getMessage());
            click(BOOK_NOW_BUTTON);
        }
    }

    // ---- Assertions / Queries ----

    public boolean isLoaded() {
        return wait.waitForUrlContains("/photographer/", 15)
                && isDisplayed(PROFILE_HEADING);
    }

    public String getPhotographerName() {
        return getText(PROFILE_HEADING);
    }

    public boolean hasBookNowButton() {
        return isDisplayed(BOOK_NOW_LINK) || isDisplayed(BOOK_NOW_BUTTON);
    }

    /**
     * Returns the Book Now href (e.g. "/book/{uuid}") or null if not present.
     */
    public String getBookNowHref() {
        try {
            return find(BOOK_NOW_LINK).getAttribute("href");
        } catch (Exception e) {
            return null;
        }
    }

    public boolean waitForLoad(int timeoutSeconds) {
        return wait.waitForUrlContains("/photographer/", timeoutSeconds);
    }
}
