package com.lensup.automation.ui.pages;

import com.lensup.automation.ui.base.BasePage;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import java.util.List;

/**
 * Page Object for the Reels page (/reels).
 *
 * Reels are short video posts from photographers.
 * This page uses a vertical snap-scroll layout with one reel per screen.
 */
public class ReelsPage extends BasePage {

    // ---- Locators ----

    private static final SelfHealingLocator REEL_CONTAINER = new SelfHealingLocator(
            By.cssSelector("[class*='reel'], video, [class*='snap']"),
            By.xpath("//*[contains(@class,'reel') or self::video]"),
            "reel container / video element"
    );

    private static final SelfHealingLocator NAVBAR = new SelfHealingLocator(
            By.cssSelector("nav"),
            By.xpath("//nav"),
            "navbar"
    );

    // ---- Constructor ----

    public ReelsPage(WebDriver driver) {
        super(driver);
    }

    // ---- Actions ----

    public ReelsPage open(String baseUrl) {
        navigateTo(baseUrl + "/reels");
        log.info("Opened Reels page");
        return this;
    }

    // ---- Assertions / Queries ----

    public boolean isLoaded() {
        boolean urlOk = wait.waitForUrlContains("/reels", 15);
        boolean hasNav  = isDisplayed(NAVBAR);
        log.info("Reels page loaded: urlOk={}, hasNav={}", urlOk, hasNav);
        return urlOk && hasNav;
    }

    /**
     * Returns all reel-related elements (video tags or reel-card wrappers) currently in the DOM.
     */
    public List<WebElement> getReelElements() {
        return driver.findElements(
                By.cssSelector("video, [class*='reel-card'], [class*='ReelCard'], [class*='reel-item']"));
    }

    public int getReelCount() {
        return getReelElements().size();
    }

    public boolean hasReels() {
        return getReelCount() > 0;
    }

    public boolean waitForLoad(int timeoutSeconds) {
        return wait.waitForUrlContains("/reels", timeoutSeconds);
    }
}
