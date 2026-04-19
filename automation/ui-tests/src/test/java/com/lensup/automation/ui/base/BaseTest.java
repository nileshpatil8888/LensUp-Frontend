package com.lensup.automation.ui.base;

import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.MediaEntityBuilder;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;
import com.aventstack.extentreports.reporter.configuration.Theme;
import com.lensup.automation.common.driver.DriverFactory;
import com.lensup.automation.common.utils.RetryAnalyzer;
import com.lensup.automation.common.utils.ScreenshotUtils;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.openqa.selenium.WebDriver;
import org.testng.ITestResult;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.AfterSuite;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.BeforeSuite;

import java.lang.reflect.Method;

/**
 * Base class for all Selenium UI tests.
 * Manages WebDriver lifecycle, ExtentReports, and screenshot capture on failure.
 */
public class BaseTest {

    protected static final Logger log = LogManager.getLogger(BaseTest.class);

    // ---- ExtentReports (suite-scoped singleton) ----
    private static ExtentReports extent;
    protected static final ThreadLocal<ExtentTest> extentTest = new ThreadLocal<>();

    @BeforeSuite(alwaysRun = true)
    public void setUpSuite() {
        String reportPath = "target/extent-reports/lensup-ui-report.html";
        ExtentSparkReporter spark = new ExtentSparkReporter(reportPath);
        spark.config().setTheme(Theme.DARK);
        spark.config().setDocumentTitle("LensUp UI Automation Report");
        spark.config().setReportName("LensUp UI Test Results");
        spark.config().setTimeStampFormat("yyyy-MM-dd HH:mm:ss");

        extent = new ExtentReports();
        extent.attachReporter(spark);
        extent.setSystemInfo("Environment", System.getProperty("env", "dev"));
        extent.setSystemInfo("Browser", "Chrome");
        extent.setSystemInfo("Grid", System.getProperty("grid.enabled", "false"));

        log.info("ExtentReports initialized → {}", reportPath);
    }

    @BeforeMethod(alwaysRun = true)
    public void setUpTest(Method method) {
        // Read test annotation description if available
        String testName = method.getName();
        String description = "";
        org.testng.annotations.Test annotation = method.getAnnotation(org.testng.annotations.Test.class);
        if (annotation != null && !annotation.description().isEmpty()) {
            description = annotation.description();
        }

        ExtentTest test = extent.createTest(testName, description);
        extentTest.set(test);

        DriverFactory.initDriver();
        log.info("Test started: {}", testName);
    }

    @AfterMethod(alwaysRun = true)
    public void tearDownTest(ITestResult result) {
        WebDriver driver = null;
        try {
            driver = DriverFactory.getDriver();
        } catch (IllegalStateException e) {
            // Driver was never initialized (e.g., @BeforeMethod threw)
        }

        ExtentTest test = extentTest.get();

        if (result.getStatus() == ITestResult.FAILURE) {
            log.error("Test FAILED: {}", result.getName(), result.getThrowable());
            if (driver != null && test != null) {
                byte[] screenshot = ScreenshotUtils.captureScreenshot(driver, result.getName());
                if (screenshot.length > 0) {
                    try {
                        test.fail(result.getThrowable(),
                                MediaEntityBuilder.createScreenCaptureFromBase64String(
                                        java.util.Base64.getEncoder().encodeToString(screenshot)
                                ).build());
                    } catch (Exception e) {
                        test.fail(result.getThrowable());
                        log.warn("Could not attach screenshot to report: {}", e.getMessage());
                    }
                } else {
                    test.fail(result.getThrowable());
                }
            } else if (test != null) {
                test.fail(result.getThrowable());
            }
        } else if (result.getStatus() == ITestResult.SUCCESS) {
            log.info("Test PASSED: {}", result.getName());
            if (test != null) test.pass("Test passed");
        } else if (result.getStatus() == ITestResult.SKIP) {
            log.warn("Test SKIPPED: {}", result.getName());
            if (test != null) test.skip("Test skipped: " + result.getThrowable());
        }

        DriverFactory.quitDriver();
        extentTest.remove();
    }

    @AfterSuite(alwaysRun = true)
    public void tearDownSuite() {
        if (extent != null) {
            extent.flush();
            log.info("ExtentReports flushed");
        }
    }

    /** Convenience accessor for the current thread's WebDriver. */
    protected WebDriver getDriver() {
        return DriverFactory.getDriver();
    }

    /** Convenience accessor for the current ExtentTest log entry. */
    protected ExtentTest getTest() {
        return extentTest.get();
    }
}
