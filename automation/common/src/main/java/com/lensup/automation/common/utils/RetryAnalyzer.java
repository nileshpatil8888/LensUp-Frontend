package com.lensup.automation.common.utils;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.testng.IRetryAnalyzer;
import org.testng.ITestResult;

/**
 * TestNG retry analyzer. Retries a failed test up to {@code MAX_RETRY} times.
 * Attach to a test via: @Test(retryAnalyzer = RetryAnalyzer.class)
 * or configure globally in the TestNG listener.
 */
public class RetryAnalyzer implements IRetryAnalyzer {

    private static final Logger log = LogManager.getLogger(RetryAnalyzer.class);
    private static final int MAX_RETRY = 2;

    // ThreadLocal ensures parallel tests don't share retry counters
    private final ThreadLocal<Integer> retryCount = ThreadLocal.withInitial(() -> 0);

    @Override
    public boolean retry(ITestResult result) {
        int count = retryCount.get();
        if (count < MAX_RETRY) {
            retryCount.set(count + 1);
            log.warn("Retrying test '{}' (attempt {}/{})",
                    result.getName(), count + 1, MAX_RETRY);
            return true;
        }
        retryCount.remove(); // reset for reuse
        return false;
    }
}
