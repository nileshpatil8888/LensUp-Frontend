package com.lensup.automation.common.utils;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Screenshot capture utility.
 * Saves PNG files to target/screenshots/ and returns byte[] for embedding in ExtentReports.
 */
public class ScreenshotUtils {

    private static final Logger log = LogManager.getLogger(ScreenshotUtils.class);
    private static final String SCREENSHOT_DIR = "target/screenshots";
    private static final DateTimeFormatter TIMESTAMP_FMT =
            DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss_SSS");

    private ScreenshotUtils() {}

    /**
     * Captures a screenshot, saves it to disk, and returns the raw bytes
     * for embedding directly into an ExtentReports entry.
     *
     * @param driver   the active WebDriver
     * @param testName name used in the file name (spaces replaced with underscores)
     * @return byte[] of the PNG screenshot, or an empty array if capture failed
     */
    public static byte[] captureScreenshot(WebDriver driver, String testName) {
        try {
            byte[] screenshotBytes = ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES);
            saveToDisk(screenshotBytes, testName);
            return screenshotBytes;
        } catch (Exception e) {
            log.error("Failed to capture screenshot for test '{}': {}", testName, e.getMessage());
            return new byte[0];
        }
    }

    /**
     * Captures and saves a screenshot to disk only (no byte[] returned).
     * Useful for non-failure logging.
     */
    public static String captureAndSave(WebDriver driver, String testName) {
        try {
            byte[] bytes = ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES);
            return saveToDisk(bytes, testName);
        } catch (Exception e) {
            log.error("Screenshot save failed for '{}': {}", testName, e.getMessage());
            return null;
        }
    }

    // ---- Private ----

    private static String saveToDisk(byte[] bytes, String testName) throws IOException {
        Path dir = Paths.get(SCREENSHOT_DIR);
        Files.createDirectories(dir);

        String safeName = testName.replaceAll("[^a-zA-Z0-9_\\-]", "_");
        String timestamp = LocalDateTime.now().format(TIMESTAMP_FMT);
        String fileName = safeName + "_" + timestamp + ".png";
        Path filePath = dir.resolve(fileName);

        Files.write(filePath, bytes);
        log.info("Screenshot saved: {}", filePath.toAbsolutePath());
        return filePath.toString();
    }
}
