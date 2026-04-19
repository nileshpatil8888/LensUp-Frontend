package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import java.util.List;

/**
 * Page Object for the Browse Photographers page (/browse).
 *
 * Key elements (from Browse.tsx):
 *   - Search input: placeholder="Search by name or city…"
 *   - Photographer cards: {@code <a href="/photographer/{id}">} wrappers
 *   - Page heading: "Find Your Photographer"
 */
public class BrowsePage extends BasePage {

    // ---- Locators ----

    private static final SelfHealingLocator SEARCH_INPUT = new SelfHealingLocator(
            By.cssSelector("input[placeholder='Search by name or city\u2026']"),
            By.xpath("//input[contains(@placeholder,'Search') or contains(@placeholder,'name or city')]"),
            "search input"
    );

    private static final SelfHealingLocator PAGE_HEADING = new SelfHealingLocator(
            By.xpath("//h1[contains(normalize-space(),'Photographer') or contains(normalize-space(),'Find')]"),
            By.cssSelector("h1"),
            "page heading"
    );

    private static final SelfHealingLocator PHOTOGRAPHER_CARDS = new SelfHealingLocator(
            By.cssSelector("a[href*='/photographer/']"),
            By.xpath("//a[contains(@href,'/photographer/')]"),
            "photographer card links"
    );

    private static final SelfHealingLocator FIRST_CARD = new SelfHealingLocator(
            By.cssSelector("a[href*='/photographer/']:first-of-type"),
            By.xpath("(//a[contains(@href,'/photographer/')])[1]"),
            "first photographer card"
    );

    // ---- Constructor ----

    public BrowsePage(WebDriver driver) {
        super(driver);
    }

    // ---- Actions ----

    public BrowsePage open(String baseUrl) {
        navigateTo(baseUrl + "/browse");
        log.info("Opened Browse page");
        return this;
    }

    public BrowsePage searchFor(String query) {
        type(SEARCH_INPUT, query);
        log.info("Entered search query: {}", query);
        // Short pause for debounce / API call
        try { Thread.sleep(1500); } catch (InterruptedException ignored) {}
        return this;
    }

    public BrowsePage clickFirstPhotographerCard() {
        click(FIRST_CARD);
        log.info("Clicked first photographer card");
        return this;
    }

    // ---- Assertions / Queries ----

    public boolean isLoaded() {
        return wait.waitForUrlContains("/browse", 15) && isDisplayed(PAGE_HEADING);
    }

    /**
     * Returns all photographer card link elements currently on the page.
     */
    public List<WebElement> getPhotographerCards() {
        return driver.findElements(By.cssSelector("a[href*='/photographer/']"));
    }

    /**
     * Returns the number of photographer cards visible on the page.
     */
    public int getPhotographerCardCount() {
        return getPhotographerCards().size();
    }

    /**
     * Returns the href of the first photographer card (e.g. "/photographer/{uuid}").
     */
    public String getFirstPhotographerHref() {
        List<WebElement> cards = getPhotographerCards();
        if (cards.isEmpty()) return null;
        return cards.get(0).getAttribute("href");
    }

    public boolean waitForLoad(int timeoutSeconds) {
        return wait.waitForUrlContains("/browse", timeoutSeconds);
    }
}
