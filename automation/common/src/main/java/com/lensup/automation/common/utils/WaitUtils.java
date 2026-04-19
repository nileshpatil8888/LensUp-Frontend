package com.lensup.automation.common.utils;

import com.lensup.automation.common.config.ConfigManager;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.FluentWait;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;
import java.util.NoSuchElementException;

/**
 * Typed wait utility wrappers used throughout the UI test layer.
 * All methods use explicit waits configured from config-{env}.properties.
 */
public class WaitUtils {

    private static final Logger log = LogManager.getLogger(WaitUtils.class);

    private final WebDriver driver;
    private final int defaultTimeoutSeconds;

    public WaitUtils(WebDriver driver) {
        this.driver = driver;
        this.defaultTimeoutSeconds = ConfigManager.getInstance().getExplicitWaitSeconds();
    }

    // ---- Standard WebDriverWait wrappers ----

    /**
     * Waits until the element located by the given locator is visible in the DOM.
     */
    public WebElement waitForVisibility(By locator) {
        return waitForVisibility(locator, defaultTimeoutSeconds);
    }

    public WebElement waitForVisibility(By locator, int timeoutSeconds) {
        log.debug("Waiting {}s for visibility of: {}", timeoutSeconds, locator);
        return new WebDriverWait(driver, Duration.ofSeconds(timeoutSeconds))
                .until(ExpectedConditions.visibilityOfElementLocated(locator));
    }

    /**
     * Waits until the element is both visible and enabled (clickable).
     */
    public WebElement waitForClickability(By locator) {
        return waitForClickability(locator, defaultTimeoutSeconds);
    }

    public WebElement waitForClickability(By locator, int timeoutSeconds) {
        log.debug("Waiting {}s for clickability of: {}", timeoutSeconds, locator);
        return new WebDriverWait(driver, Duration.ofSeconds(timeoutSeconds))
                .until(ExpectedConditions.elementToBeClickable(locator));
    }

    /**
     * Waits until the element's text contains the expected string.
     */
    public boolean waitForText(By locator, String expectedText) {
        return waitForText(locator, expectedText, defaultTimeoutSeconds);
    }

    public boolean waitForText(By locator, String expectedText, int timeoutSeconds) {
        log.debug("Waiting {}s for text '{}' in element: {}", timeoutSeconds, expectedText, locator);
        return new WebDriverWait(driver, Duration.ofSeconds(timeoutSeconds))
                .until(ExpectedConditions.textToBePresentInElementLocated(locator, expectedText));
    }

    /**
     * Waits until the browser URL contains the expected fragment.
     */
    public boolean waitForUrlContains(String urlFragment) {
        return waitForUrlContains(urlFragment, defaultTimeoutSeconds);
    }

    public boolean waitForUrlContains(String urlFragment, int timeoutSeconds) {
        log.debug("Waiting {}s for URL to contain: {}", timeoutSeconds, urlFragment);
        try {
            return new WebDriverWait(driver, Duration.ofSeconds(timeoutSeconds))
                    .until(ExpectedConditions.urlContains(urlFragment));
        } catch (org.openqa.selenium.TimeoutException e) {
            log.debug("URL did not contain '{}' within {}s. Current URL: {}",
                    urlFragment, timeoutSeconds, driver.getCurrentUrl());
            return false;
        }
    }

    /**
     * Waits until the element located by the locator is invisible / removed from DOM.
     */
    public boolean waitForInvisibility(By locator) {
        return waitForInvisibility(locator, defaultTimeoutSeconds);
    }

    public boolean waitForInvisibility(By locator, int timeoutSeconds) {
        log.debug("Waiting {}s for invisibility of: {}", timeoutSeconds, locator);
        return new WebDriverWait(driver, Duration.ofSeconds(timeoutSeconds))
                .until(ExpectedConditions.invisibilityOfElementLocated(locator));
    }

    // ---- FluentWait for polling scenarios (e.g., async UI updates) ----

    /**
     * Polls every 500ms for up to 30 seconds, ignoring NoSuchElementException.
     * Use when an element appears asynchronously (e.g., React state update).
     */
    public WebElement fluentWaitForVisibility(By locator) {
        log.debug("FluentWait for visibility of: {}", locator);
        return new FluentWait<>(driver)
                .withTimeout(Duration.ofSeconds(30))
                .pollingEvery(Duration.ofMillis(500))
                .ignoring(NoSuchElementException.class)
                .until(d -> {
                    WebElement el = d.findElement(locator);
                    return el.isDisplayed() ? el : null;
                });
    }
}
