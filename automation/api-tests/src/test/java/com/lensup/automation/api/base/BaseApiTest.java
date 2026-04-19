package com.lensup.automation.api.base;

import com.lensup.automation.api.client.AuthApiClient;
import com.lensup.automation.common.config.ConfigManager;
import io.restassured.RestAssured;
import io.restassured.filter.log.RequestLoggingFilter;
import io.restassured.filter.log.ResponseLoggingFilter;
import io.restassured.specification.RequestSpecification;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.testng.annotations.BeforeSuite;

import java.io.FileOutputStream;
import java.io.PrintStream;

import static io.restassured.RestAssured.given;

/**
 * Base class for all API test classes.
 * Sets up RestAssured base URI and obtains tokens for the two test users
 * (client and photographer) once per suite run.
 */
public class BaseApiTest {

    protected static final Logger log = LogManager.getLogger(BaseApiTest.class);

    /** JWT token for the pre-seeded CLIENT test user. */
    protected static String clientToken;

    /** JWT token for the pre-seeded PHOTOGRAPHER test user. */
    protected static String photographerToken;

    @BeforeSuite(alwaysRun = true)
    public void setUpSuite() {
        ConfigManager config = ConfigManager.getInstance();
        RestAssured.baseURI = config.getApiBaseUrl();
        RestAssured.enableLoggingOfRequestAndResponseIfValidationFails();

        // Optionally write full request/response logs to disk for CI artefacts
        if (Boolean.parseBoolean(System.getProperty("api.log.all", "false"))) {
            try {
                PrintStream logStream = new PrintStream(new FileOutputStream("target/rest-assured.log"));
                RestAssured.filters(new RequestLoggingFilter(logStream), new ResponseLoggingFilter(logStream));
            } catch (Exception e) {
                log.warn("Could not open REST Assured log file: {}", e.getMessage());
            }
        }

        log.info("Base API URL: {}", config.getApiBaseUrl());

        // Authenticate both test personas
        clientToken = AuthApiClient.getToken(
                config.getTestClientEmail(),
                config.getTestClientPassword()
        );
        photographerToken = AuthApiClient.getToken(
                config.getTestPhotographerEmail(),
                config.getTestPhotographerPassword()
        );

        log.info("Test tokens obtained for client and photographer personas");
    }

    /**
     * Returns a pre-configured RequestSpecification with the client Bearer token.
     */
    protected RequestSpecification asClient() {
        return given()
                .header("Authorization", "Bearer " + clientToken)
                .contentType("application/json");
    }

    /**
     * Returns a pre-configured RequestSpecification with the photographer Bearer token.
     */
    protected RequestSpecification asPhotographer() {
        return given()
                .header("Authorization", "Bearer " + photographerToken)
                .contentType("application/json");
    }

    /**
     * Returns a pre-configured RequestSpecification with no authentication
     * (for unauthenticated / negative scenarios).
     */
    protected RequestSpecification asAnonymous() {
        return given().contentType("application/json");
    }
}
