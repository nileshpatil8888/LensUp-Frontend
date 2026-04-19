package com.lensup.automation.common.logger;

import org.apache.logging.log4j.Logger;

/**
 * Slim facade over Log4j2.
 * Returns a named logger bound to the supplied class.
 *
 * Usage:
 * <pre>
 *   private static final Logger log = LogManager.getLogger(MyClass.class);
 * </pre>
 * All classes in the framework may use Log4j2 directly, but this class is provided
 * as a single import point and to support future log-level overrides.
 */
public final class LogManager {

    private LogManager() {}

    /**
     * Returns a Log4j2 {@link Logger} for the given class.
     *
     * @param clazz the class requesting the logger
     * @return a Log4j2 Logger instance
     */
    public static Logger getLogger(Class<?> clazz) {
        return org.apache.logging.log4j.LogManager.getLogger(clazz);
    }

    /**
     * Returns a Log4j2 {@link Logger} for the given name.
     *
     * @param name the logger name
     * @return a Log4j2 Logger instance
     */
    public static Logger getLogger(String name) {
        return org.apache.logging.log4j.LogManager.getLogger(name);
    }
}
