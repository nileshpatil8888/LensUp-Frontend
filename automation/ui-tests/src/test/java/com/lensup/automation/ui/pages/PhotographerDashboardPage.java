package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import java.util.List;

/**
 * Page Object for the Photographer Dashboard (/photographer-dashboard or /dashboard).
 *
 * Observed NAV_ITEMS from React source:
 *   overview | portfolio | reels | bookings | earnings | availability
 *
 * Booking filter tabs: all | pending | confirmed | completed
 */
public class PhotographerDashboardPage extends BasePage {

    // ---- Nav tab locators ----

    private static final SelfHealingLocator NAV_OVERVIEW = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Overview' or normalize-space()='overview']"),
            By.xpath("//nav//button[1] | //button[@value='overview']"),
            "overview tab"
    );

    private static final SelfHealingLocator NAV_PORTFOLIO = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Portfolio' or normalize-space()='portfolio']"),
            By.xpath("//button[contains(normalize-space(),'Portfolio')]"),
            "portfolio tab"
    );

    private static final SelfHealingLocator NAV_REELS = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Reels' or normalize-space()='reels']"),
            By.xpath("//button[contains(normalize-space(),'Reel')]"),
            "reels tab"
    );

    private static final SelfHealingLocator NAV_BOOKINGS = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Bookings' or normalize-space()='bookings']"),
            By.xpath("//button[contains(normalize-space(),'Booking')]"),
            "bookings tab"
    );

    private static final SelfHealingLocator NAV_EARNINGS = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Earnings' or normalize-space()='earnings']"),
            By.xpath("//button[contains(normalize-space(),'Earning')]"),
            "earnings tab"
    );

    private static final SelfHealingLocator NAV_AVAILABILITY = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Availability' or normalize-space()='availability']"),
            By.xpath("//button[contains(normalize-space(),'Availab')]"),
            "availability tab"
    );

    // ---- Booking filter tabs (inside Bookings section) ----

    private static final SelfHealingLocator FILTER_PENDING = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Pending' or @data-value='pending']"),
            By.xpath("//button[contains(normalize-space(),'Pending')]"),
            "pending bookings filter"
    );

    private static final SelfHealingLocator FILTER_CONFIRMED = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Confirmed' or @data-value='confirmed']"),
            By.xpath("//button[contains(normalize-space(),'Confirmed')]"),
            "confirmed bookings filter"
    );

    // ---- Content area ----

    private static final SelfHealingLocator DASHBOARD_HEADING = new SelfHealingLocator(
            By.cssSelector("h1, h2"),
            By.xpath("//h1 | //h2"),
            "dashboard heading"
    );

    private static final SelfHealingLocator UPLOAD_PHOTO_BUTTON = new SelfHealingLocator(
            By.xpath("//button[contains(normalize-space(),'Upload') or contains(normalize-space(),'Add Photo')]"),
            By.cssSelector("button[class*='upload']"),
            "upload photo button"
    );

    // ---- Constructor ----

    public PhotographerDashboardPage(WebDriver driver) {
        super(driver);
    }

    // ---- Navigation ----

    public PhotographerDashboardPage open(String baseUrl) {
        navigateTo(baseUrl + "/photographer-dashboard");
        return this;
    }

    // ---- Tab actions ----

    public PhotographerDashboardPage clickOverview() {
        click(NAV_OVERVIEW);
        return this;
    }

    public PhotographerDashboardPage clickPortfolio() {
        click(NAV_PORTFOLIO);
        return this;
    }

    public PhotographerDashboardPage clickReels() {
        click(NAV_REELS);
        return this;
    }

    public PhotographerDashboardPage clickBookings() {
        click(NAV_BOOKINGS);
        return this;
    }

    public PhotographerDashboardPage clickEarnings() {
        click(NAV_EARNINGS);
        return this;
    }

    public PhotographerDashboardPage clickAvailability() {
        click(NAV_AVAILABILITY);
        return this;
    }

    public PhotographerDashboardPage filterPending() {
        click(FILTER_PENDING);
        return this;
    }

    public PhotographerDashboardPage filterConfirmed() {
        click(FILTER_CONFIRMED);
        return this;
    }

    // ---- Assertion helpers ----

    public boolean isDashboardLoaded() {
        return isDisplayed(NAV_OVERVIEW) || isDisplayed(NAV_BOOKINGS);
    }

    public String getDashboardHeading() {
        return getText(DASHBOARD_HEADING);
    }

    /**
     * Returns counts of bookings shown in the current filter view.
     */
    public int getVisibleBookingCount() {
        List<WebElement> items = driver.findElements(
                By.cssSelector(".card, [class*='booking-item'], [class*='booking-card']"));
        return items.size();
    }

    public boolean waitForLoad(int timeoutSeconds) {
        return wait.waitForUrlContains("/photographer-dashboard", timeoutSeconds);
    }
}
