package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import java.util.List;

/**
 * Page Object for the Feed page (/feed).
 *
 * The Feed shows photo/video posts from photographers.
 * Each post is rendered as a card. This page object provides
 * simple assertions to verify the feed is loaded and contains posts.
 */
public class FeedPage extends BasePage {

    // ---- Locators ----

    private static final SelfHealingLocator PAGE_HEADING = new SelfHealingLocator(
            By.xpath("//h1[contains(normalize-space(),'Feed') or contains(normalize-space(),'feed')]"),
            By.cssSelector("h1, h2"),
            "feed page heading"
    );

    private static final SelfHealingLocator FEED_POSTS = new SelfHealingLocator(
            By.cssSelector(".card, [class*='post'], article, [class*='feed-item']"),
            By.xpath("//*[contains(@class,'card') or contains(@class,'post')]"),
            "feed post cards"
    );

    private static final SelfHealingLocator NAVBAR = new SelfHealingLocator(
            By.cssSelector("nav"),
            By.xpath("//nav"),
            "navbar"
    );

    // ---- Constructor ----

    public FeedPage(WebDriver driver) {
        super(driver);
    }

    // ---- Actions ----

    public FeedPage open(String baseUrl) {
        navigateTo(baseUrl + "/feed");
        log.info("Opened Feed page");
        return this;
    }

    // ---- Assertions / Queries ----

    public boolean isLoaded() {
        boolean urlOk = wait.waitForUrlContains("/feed", 15);
        // Check that the page has some content (navbar at minimum)
        boolean hasContent = isDisplayed(NAVBAR);
        log.info("Feed page loaded: urlOk={}, hasContent={}", urlOk, hasContent);
        return urlOk && hasContent;
    }

    /**
     * Returns all post card elements visible in the feed.
     */
    public List<WebElement> getFeedPosts() {
        return driver.findElements(
                By.cssSelector(".card, article, [class*='post-card'], [class*='feed-card']"));
    }

    public int getFeedPostCount() {
        return getFeedPosts().size();
    }

    public boolean hasPosts() {
        return getFeedPostCount() > 0;
    }

    public boolean waitForLoad(int timeoutSeconds) {
        return wait.waitForUrlContains("/feed", timeoutSeconds);
    }
}
