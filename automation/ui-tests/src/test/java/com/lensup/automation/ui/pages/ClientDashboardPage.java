package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import java.util.List;

/**
 * Page Object for the Client Dashboard (/dashboard or /client-dashboard).
 *
 * Observed HTML tabs: "all" | "upcoming" | "completed"
 * Booking status badges: PENDING | CONFIRMED | COMPLETED | CANCELLED
 */
public class ClientDashboardPage extends BasePage {

    // ---- Tab locators ----

    private static final SelfHealingLocator TAB_ALL = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='All' or @data-value='all']"),
            By.xpath("//button[contains(normalize-space(),'All')]"),
            "all bookings tab"
    );

    private static final SelfHealingLocator TAB_UPCOMING = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Upcoming' or @data-value='upcoming']"),
            By.xpath("//button[contains(normalize-space(),'Upcoming')]"),
            "upcoming bookings tab"
    );

    private static final SelfHealingLocator TAB_COMPLETED = new SelfHealingLocator(
            By.xpath("//button[normalize-space()='Completed' or @data-value='completed']"),
            By.xpath("//button[contains(normalize-space(),'Completed')]"),
            "completed bookings tab"
    );

    // ---- Booking list locators ----

    private static final SelfHealingLocator BOOKING_LIST = new SelfHealingLocator(
            By.cssSelector("[data-testid='booking-list'], .booking-list, ul[class*='booking']"),
            By.xpath("//*[contains(@class,'booking') and (self::ul or self::div)]"),
            "booking list container"
    );

    private static final SelfHealingLocator BOOKING_STATUS_BADGE = new SelfHealingLocator(
            By.cssSelector(".badge, [class*='status'], [class*='badge']"),
            By.xpath("//*[contains(@class,'badge') or contains(@class,'status')]"),
            "booking status badge"
    );

    private static final SelfHealingLocator BOOK_PHOTOGRAPHER_BUTTON = new SelfHealingLocator(
            By.xpath("//button[contains(normalize-space(),'Book') or contains(normalize-space(),'New Booking')]"),
            By.cssSelector("button[class*='book'], a[href*='book']"),
            "book photographer button"
    );

    private static final SelfHealingLocator PAGE_HEADING = new SelfHealingLocator(
            By.cssSelector("h1, h2"),
            By.xpath("//h1 | //h2"),
            "dashboard heading"
    );

    // ---- Constructor ----

    public ClientDashboardPage(WebDriver driver) {
        super(driver);
    }

    // ---- Navigation ----

    public ClientDashboardPage open(String baseUrl) {
        navigateTo(baseUrl + "/bookings");
        return this;
    }

    // ---- Tab actions ----

    public ClientDashboardPage clickAllTab() {
        click(TAB_ALL);
        log.info("Clicked 'All' bookings tab");
        return this;
    }

    public ClientDashboardPage clickUpcomingTab() {
        click(TAB_UPCOMING);
        log.info("Clicked 'Upcoming' bookings tab");
        return this;
    }

    public ClientDashboardPage clickCompletedTab() {
        click(TAB_COMPLETED);
        log.info("Clicked 'Completed' bookings tab");
        return this;
    }

    // ---- Booking actions ----

    public void clickBookPhotographer() {
        click(BOOK_PHOTOGRAPHER_BUTTON);
    }

    // ---- Assertion helpers ----

    public boolean isDashboardLoaded() {
        return isDisplayed(TAB_ALL) || isDisplayed(PAGE_HEADING);
    }

    public boolean hasBookingsDisplayed() {
        // React renders each booking card with a "Booking ID:" paragraph
        List<WebElement> cards = driver.findElements(
                By.xpath("//p[contains(text(),'Booking ID:')]"));
        return !cards.isEmpty();
    }

    /**
     * Returns all visible booking status badge texts (e.g. ["PENDING", "CONFIRMED"]).
     * The React UI renders status as lowercase text: "pending", "confirmed", etc.
     */
    public List<String> getBookingStatuses() {
        return driver.findElements(By.xpath(
                "//*[normalize-space()='pending' or normalize-space()='confirmed' " +
                "or normalize-space()='completed' or normalize-space()='cancelled']"))
                .stream()
                .map(el -> el.getText().trim().toUpperCase())
                .filter(t -> !t.isBlank())
                .toList();
    }

    public String getDashboardHeading() {
        return getText(PAGE_HEADING);
    }

    /**
     * Waits for the client dashboard to become accessible.
     * After token injection + navigation, URL should be /bookings.
     */
    public boolean waitForLoad(int timeoutSeconds) {
        return wait.waitForUrlContains("/bookings", timeoutSeconds)
                || wait.waitForUrlContains("/Home", timeoutSeconds);
    }
}
