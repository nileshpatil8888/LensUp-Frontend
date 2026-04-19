package com.lensup.automation.ui.healing;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.openqa.selenium.By;
import org.openqa.selenium.NoSuchElementException;
import org.openqa.selenium.TimeoutException;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;

import java.time.Duration;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * AI-powered self-healing locator with three tiers of fallback.
 *
 * <p>Tier 1 — Primary locator (CSS): fast, 5 s timeout.</p>
 * <p>Tier 2 — Secondary locator (XPath): 3 s timeout.</p>
 * <p>Tier 3 — Jaccard DOM similarity: scans interactive elements
 *             and scores each against the human-readable description.
 *             Attribute sources: text, aria-label, placeholder, title,
 *             name, value, data-testid, class tokens.</p>
 *
 * <p>Usage:</p>
 * <pre>
 *   SelfHealingLocator signInBtn = new SelfHealingLocator(
 *       By.cssSelector("button[type='submit']"),
 *       By.xpath("//button[@type='submit']"),
 *       "sign in button"
 *   );
 *   WebElement el = signInBtn.find(driver);
 * </pre>
 */
public class SelfHealingLocator {

    private static final Logger log = LogManager.getLogger(SelfHealingLocator.class);

    /** Minimum Jaccard similarity score to accept a healed candidate. */
    private static final double HEALING_THRESHOLD = 0.30;

    /** CSS selectors queried during tier-3 DOM scan. */
    private static final String CANDIDATE_SELECTOR =
            "a, button, input, textarea, select, [role='button'], [role='link'], [type='submit']";

    private final By primary;
    private final By secondary;
    private final String description;

    /**
     * @param primary     CSS or ID locator (fastest)
     * @param secondary   XPath fallback
     * @param description human-readable description used for Jaccard healing
     */
    public SelfHealingLocator(By primary, By secondary, String description) {
        this.primary = primary;
        this.secondary = secondary;
        this.description = description.toLowerCase();
    }

    /**
     * Attempts to find the element using three tiers.
     *
     * @param driver active WebDriver
     * @return the resolved WebElement (always non-null)
     * @throws HealingFailedException if all three tiers fail
     */
    public WebElement find(WebDriver driver) {
        // ---- Tier 1: primary locator ----
        WebElement el = tryLocator(driver, primary, 5);
        if (el != null) {
            log.debug("[SelfHeal] Tier-1 hit for: {}", description);
            return el;
        }

        // ---- Tier 2: secondary locator ----
        log.warn("[SelfHeal] Tier-1 miss for '{}', trying tier-2: {}", description, secondary);
        el = tryLocator(driver, secondary, 3);
        if (el != null) {
            log.warn("[SelfHeal] Tier-2 healed '{}' via: {}", description, secondary);
            return el;
        }

        // ---- Tier 3: Jaccard DOM similarity ----
        log.warn("[SelfHeal] Tier-2 miss for '{}', starting DOM scan (tier-3)", description);
        el = jaccardHeal(driver);
        if (el != null) {
            return el;
        }

        throw new HealingFailedException(
                "All three healing tiers failed for element: '" + description + "'");
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private WebElement tryLocator(WebDriver driver, By locator, int timeoutSeconds) {
        try {
            return new WebDriverWait(driver, Duration.ofSeconds(timeoutSeconds))
                    .until(ExpectedConditions.visibilityOfElementLocated(locator));
        } catch (TimeoutException | NoSuchElementException e) {
            return null;
        }
    }

    /**
     * Scans all interactive DOM elements and returns the best Jaccard match.
     */
    private WebElement jaccardHeal(WebDriver driver) {
        List<WebElement> candidates;
        try {
            candidates = driver.findElements(By.cssSelector(CANDIDATE_SELECTOR));
        } catch (Exception e) {
            log.error("[SelfHeal] DOM scan failed: {}", e.getMessage());
            return null;
        }

        WebElement best = null;
        double bestScore = 0.0;

        for (WebElement candidate : candidates) {
            try {
                double score = scoreElement(candidate);
                if (score > bestScore) {
                    bestScore = score;
                    best = candidate;
                }
            } catch (Exception ignored) {
                // Stale element during scan — skip
            }
        }

        if (best != null && bestScore >= HEALING_THRESHOLD) {
            log.warn("[SelfHeal] Tier-3 healed '{}' (score={:.2f}) using element: {}",
                    description, bestScore, describeElement(best));
            return best;
        }

        log.error("[SelfHeal] Tier-3 failed for '{}'. Best score={:.2f} (threshold={})",
                description, bestScore, HEALING_THRESHOLD);
        return null;
    }

    /**
     * Scores a DOM element against the target description using Jaccard similarity
     * across multiple attribute sources.
     */
    private double scoreElement(WebElement el) {
        double max = 0.0;

        String[] attributes = {
                safeAttr(el, "text"),        // element text content
                safeAttr(el, "aria-label"),
                safeAttr(el, "placeholder"),
                safeAttr(el, "title"),
                safeAttr(el, "name"),
                safeAttr(el, "value"),
                safeAttr(el, "data-testid"),
                safeClassTokens(el)
        };

        for (String attr : attributes) {
            if (attr != null && !attr.isBlank()) {
                double score = jaccard(attr.toLowerCase(), description);
                if (score > max) max = score;
            }
        }
        return max;
    }

    /**
     * Jaccard similarity between two strings treated as bags of whitespace-split tokens.
     * J(A,B) = |A ∩ B| / |A ∪ B|
     */
    static double jaccard(String a, String b) {
        if (a == null || b == null || a.isBlank() || b.isBlank()) return 0.0;
        Set<String> setA = new HashSet<>(Arrays.asList(a.split("\\s+")));
        Set<String> setB = new HashSet<>(Arrays.asList(b.split("\\s+")));
        Set<String> union = new HashSet<>(setA);
        union.addAll(setB);
        if (union.isEmpty()) return 0.0;
        Set<String> intersection = new HashSet<>(setA);
        intersection.retainAll(setB);
        return (double) intersection.size() / union.size();
    }

    private String safeAttr(WebElement el, String attrName) {
        if ("text".equals(attrName)) {
            try {
                return el.getText();
            } catch (Exception e) { return null; }
        }
        try {
            return el.getAttribute(attrName);
        } catch (Exception e) { return null; }
    }

    private String safeClassTokens(WebElement el) {
        try {
            String cls = el.getAttribute("class");
            return cls != null ? cls.replace("-", " ").replace("_", " ") : null;
        } catch (Exception e) { return null; }
    }

    private String describeElement(WebElement el) {
        try {
            return String.format("<%s class='%s' text='%s'>",
                    el.getTagName(), el.getAttribute("class"), el.getText());
        } catch (Exception e) { return "<unknown>"; }
    }

    // -------------------------------------------------------------------------
    // Exception
    // -------------------------------------------------------------------------

    public static class HealingFailedException extends RuntimeException {
        public HealingFailedException(String message) {
            super(message);
        }
    }
}
