package com.lensup.automation.common.driver;

import com.lensup.automation.common.config.ConfigManager;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.remote.RemoteWebDriver;

import java.net.MalformedURLException;
import java.net.URL;
import java.time.Duration;

/**
 * Thread-safe WebDriver factory using ThreadLocal storage.
 * Supports local Chrome and Selenium Grid (remote) execution.
 * Grid mode is enabled via -Dgrid.enabled=true.
 */
public class DriverFactory {

    private static final Logger log = LogManager.getLogger(DriverFactory.class);
    private static final ThreadLocal<WebDriver> driverHolder = new ThreadLocal<>();

    private DriverFactory() {}

    /**
     * Initializes the WebDriver for the current thread.
     * Must be called before {@link #getDriver()}.
     */
    public static void initDriver() {
        ConfigManager config = ConfigManager.getInstance();
        ChromeOptions options = buildChromeOptions(config);

        WebDriver driver;
        if (config.isGridEnabled()) {
            driver = createRemoteDriver(config, options);
            log.info("Initialized RemoteWebDriver on grid: {}", config.getGridUrl());
        } else {
            WebDriverManager.chromedriver().setup();
            driver = new ChromeDriver(options);
            log.info("Initialized local ChromeDriver");
        }

        driver.manage().timeouts()
                .pageLoadTimeout(Duration.ofSeconds(config.getPageLoadTimeoutSeconds()))
                .implicitlyWait(Duration.ofSeconds(0)); // explicit waits used throughout
        driver.manage().window().maximize();

        driverHolder.set(driver);
    }

    /**
     * Returns the WebDriver bound to the current thread.
     *
     * @throws IllegalStateException if {@link #initDriver()} was not called first
     */
    public static WebDriver getDriver() {
        WebDriver driver = driverHolder.get();
        if (driver == null) {
            throw new IllegalStateException("WebDriver not initialized. Call DriverFactory.initDriver() first.");
        }
        return driver;
    }

    /**
     * Quits the WebDriver and removes it from the ThreadLocal.
     * Should be called in @AfterMethod / @AfterClass.
     */
    public static void quitDriver() {
        WebDriver driver = driverHolder.get();
        if (driver != null) {
            try {
                driver.quit();
                log.info("WebDriver quit successfully");
            } catch (Exception e) {
                log.warn("Exception while quitting WebDriver: {}", e.getMessage());
            } finally {
                driverHolder.remove();
            }
        }
    }

    // ---- Private helpers ----

    private static ChromeOptions buildChromeOptions(ConfigManager config) {
        ChromeOptions options = new ChromeOptions();
        options.addArguments(
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--disable-extensions",
                "--disable-gpu",
                "--remote-allow-origins=*"
        );

        // Run headless in CI / Grid environments
        if (config.isGridEnabled() || Boolean.parseBoolean(System.getProperty("headless", "false"))) {
            options.addArguments("--headless=new", "--window-size=1920,1080");
        }
        return options;
    }

    private static WebDriver createRemoteDriver(ConfigManager config, ChromeOptions options) {
        try {
            return new RemoteWebDriver(new URL(config.getGridUrl()), options);
        } catch (MalformedURLException e) {
            throw new RuntimeException("Invalid Selenium Grid URL: " + config.getGridUrl(), e);
        }
    }
}
