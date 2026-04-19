package com.lensup.automation.common.config;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

/**
 * Singleton configuration manager. Reads config/config-{env}.properties from the classpath.
 * Environment is controlled via -Denv=dev|staging|ci  (default: dev).
 */
public class ConfigManager {

    private static final Logger log = LogManager.getLogger(ConfigManager.class);
    private static volatile ConfigManager instance;
    private final Properties props = new Properties();

    private ConfigManager() {
        String env = System.getProperty("env", "dev");
        String configFile = "config-" + env + ".properties";
        try (InputStream is = getClass().getClassLoader().getResourceAsStream(configFile)) {
            if (is == null) {
                throw new RuntimeException("Configuration file not found on classpath: " + configFile);
            }
            props.load(is);
            log.info("Loaded configuration from: {}", configFile);
        } catch (IOException e) {
            throw new RuntimeException("Failed to load configuration file: " + configFile, e);
        }
    }

    public static ConfigManager getInstance() {
        if (instance == null) {
            synchronized (ConfigManager.class) {
                if (instance == null) {
                    instance = new ConfigManager();
                }
            }
        }
        return instance;
    }

    public String getProperty(String key) {
        String value = props.getProperty(key);
        if (value == null) {
            throw new RuntimeException("Configuration property not found: " + key);
        }
        return value.trim();
    }

    public String getProperty(String key, String defaultValue) {
        return props.getProperty(key, defaultValue).trim();
    }

    public int getIntProperty(String key, int defaultValue) {
        String value = props.getProperty(key);
        if (value == null) return defaultValue;
        try {
            return Integer.parseInt(value.trim());
        } catch (NumberFormatException e) {
            log.warn("Could not parse integer for key '{}', using default {}", key, defaultValue);
            return defaultValue;
        }
    }

    // --- Convenience accessors ---

    public String getBaseUrl() {
        return getProperty("base.url");
    }

    public String getApiBaseUrl() {
        return getProperty("api.base.url");
    }

    public boolean isGridEnabled() {
        return Boolean.parseBoolean(getProperty("grid.enabled", "false"));
    }

    public String getGridUrl() {
        return getProperty("grid.url", "http://localhost:4444/wd/hub");
    }

    public int getExplicitWaitSeconds() {
        return getIntProperty("wait.explicit.seconds", 20);
    }

    public int getPageLoadTimeoutSeconds() {
        return getIntProperty("wait.page.load.seconds", 30);
    }

    public String getTestClientEmail() {
        return getProperty("test.client.email");
    }

    public String getTestClientPassword() {
        return getProperty("test.client.password");
    }

    public String getTestPhotographerEmail() {
        return getProperty("test.photographer.email");
    }

    public String getTestPhotographerPassword() {
        return getProperty("test.photographer.password");
    }
}
