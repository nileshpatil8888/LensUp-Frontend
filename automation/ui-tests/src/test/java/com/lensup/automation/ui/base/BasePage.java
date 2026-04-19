package com.lensup.automation.ui.base;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lensup.automation.common.utils.WaitUtils;
import com.lensup.automation.ui.healing.SelfHealingLocator;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.Keys;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

/**
 * Base Page Object providing shared interaction primitives.
 * All page objects extend this class.
 *
 * Key operations:
 * - {@link #find(SelfHealingLocator)} — self-healing element lookup
 * - {@link #click(SelfHealingLocator)} — wait-until-clickable + click
 * - {@link #type(SelfHealingLocator, String)} — clear + sendKeys
 * - {@link #injectToken(String)} — inject JWT into localStorage for fast login
 * - {@link #navigateTo(String)} — absolute or relative URL navigation
 */
public abstract class BasePage {

    protected final Logger log = LogManager.getLogger(getClass());
    protected final WebDriver driver;
    protected final WaitUtils wait;

    protected BasePage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WaitUtils(driver);
    }

    // ---- Element interaction ----

    /**
     * Finds an element using the self-healing locator.
     */
    protected WebElement find(SelfHealingLocator locator) {
        return locator.find(driver);
    }

    /**
     * Waits for the element to be clickable then clicks it.
     */
    protected void click(SelfHealingLocator locator) {
        WebElement el = find(locator);
        wait.waitForClickability(By.cssSelector("*"));  // ensure DOM is stable
        el.click();
        log.debug("Clicked: {}", locator);
    }

    /**
     * Clears the field and types the given text.
     */
    protected void type(SelfHealingLocator locator, String text) {
        WebElement el = find(locator);
        el.clear();
        el.sendKeys(text);
        log.debug("Typed '{}' into: {}", maskIfSensitive(text), locator);
    }

    /**
     * Types text into the field and submits by pressing ENTER.
     */
    protected void typeAndSubmit(SelfHealingLocator locator, String text) {
        WebElement el = find(locator);
        el.clear();
        el.sendKeys(text, Keys.RETURN);
    }

    /**
     * Returns the visible text of the located element.
     */
    protected String getText(SelfHealingLocator locator) {
        return find(locator).getText();
    }

    /**
     * Returns true if the element exists and is displayed.
     */
    protected boolean isDisplayed(SelfHealingLocator locator) {
        try {
            return find(locator).isDisplayed();
        } catch (Exception e) {
            return false;
        }
    }

    // ---- Navigation ----

    protected void navigateTo(String url) {
        log.info("Navigating to: {}", url);
        driver.get(url);
    }

    protected String getCurrentUrl() {
        return driver.getCurrentUrl();
    }

    protected String getPageTitle() {
        return driver.getTitle();
    }

    // ---- Auth injection (bypass slow UI login) ----

    /**
     * Injects a JWT + user metadata into localStorage and reloads the page.
     * The app reads these keys on startup to restore the authenticated session.
     *
     * @param token     JWT access token
     * @param userJson  JSON string of the user object (e.g. {"userId":"1","role":"CLIENT",...})
     */
    public void injectToken(String token, String userJson) {
        JavascriptExecutor js = (JavascriptExecutor) driver;
        js.executeScript(
                "window.localStorage.setItem('auth_token', arguments[0]);" +
                "window.localStorage.setItem('auth_user', arguments[1]);",
                token, userJson
        );
        log.info("Auth token injected into localStorage");
        driver.navigate().refresh();
    }

    /**
     * Simplified token injection: decodes the JWT payload to extract userId, email, role
     * and injects both auth_token and a minimal auth_user JSON into localStorage.
     * This allows the React app to hydrate the auth context on refresh.
     */
    public void injectToken(String token) {
        String userJson = buildUserJsonFromJwt(token);
        JavascriptExecutor js = (JavascriptExecutor) driver;
        js.executeScript(
                "window.localStorage.setItem('auth_token', arguments[0]);" +
                "window.localStorage.setItem('auth_user', arguments[1]);",
                token, userJson
        );
        log.info("Auth token + user injected into localStorage");
        driver.navigate().refresh();
    }

    /**
     * Decodes the JWT payload (base64url, second segment) and constructs the auth_user
     * JSON object matching the TypeScript User interface: {userId, email, firstName, lastName, role}.
     */
    private String buildUserJsonFromJwt(String token) {
        try {
            String[] parts = token.split("\\.");
            // Pad for standard Base64
            String b64 = parts[1];
            int padLen = (4 - b64.length() % 4) % 4;
            b64 = b64 + "=".repeat(padLen);
            byte[] decoded = java.util.Base64.getUrlDecoder().decode(b64);
            JsonNode payload = new ObjectMapper().readTree(decoded);

            long userId = payload.has("userId") ? payload.get("userId").asLong() : 0L;
            String email = payload.has("sub") ? payload.get("sub").asText("") : "";
            String role  = payload.has("role") ? payload.get("role").asText("CLIENT") : "CLIENT";

            return String.format(
                    "{\"userId\":%d,\"email\":\"%s\",\"firstName\":\"Test\",\"lastName\":\"User\",\"role\":\"%s\"}",
                    userId, escapeJsonString(email), role);
        } catch (Exception e) {
            log.warn("Failed to decode JWT for user JSON, using empty defaults: {}", e.getMessage());
            return "{\"userId\":0,\"email\":\"\",\"firstName\":\"Test\",\"lastName\":\"User\",\"role\":\"CLIENT\"}";
        }
    }

    private static String escapeJsonString(String s) {
        return s == null ? "" : s.replace("\"", "\\\"");
    }

    /**
     * Clears localStorage and sessionStorage (full sign-out at storage level).
     */
    public void clearAuthStorage() {
        JavascriptExecutor js = (JavascriptExecutor) driver;
        js.executeScript("window.localStorage.clear(); window.sessionStorage.clear();");
        log.info("Auth storage cleared");
    }

    // ---- JS helpers ----

    protected Object executeScript(String script, Object... args) {
        return ((JavascriptExecutor) driver).executeScript(script, args);
    }

    protected void scrollToElement(WebElement el) {
        executeScript("arguments[0].scrollIntoView({block:'center'});", el);
    }

    // ---- Private ----

    private String maskIfSensitive(String text) {
        if (text != null && text.length() > 4) {
            return text.substring(0, 2) + "*".repeat(text.length() - 2);
        }
        return "****";
    }
}
