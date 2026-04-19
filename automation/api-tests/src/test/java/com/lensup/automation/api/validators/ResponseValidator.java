package com.lensup.automation.api.validators;

import io.restassured.module.jsv.JsonSchemaValidator;
import io.restassured.response.Response;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Fluent response validator for REST Assured responses.
 *
 * Example usage:
 * <pre>
 *   new ResponseValidator(response)
 *       .assertStatus(201)
 *       .assertField("status", "PENDING")
 *       .assertFieldNotNull("id")
 *       .validateSchema("schemas/booking-response-schema.json");
 * </pre>
 */
public class ResponseValidator {

    private static final Logger log = LogManager.getLogger(ResponseValidator.class);

    private final Response response;

    public ResponseValidator(Response response) {
        this.response = response;
        log.debug("Validating response: status={}", response.statusCode());
    }

    /**
     * Asserts the HTTP status code.
     */
    public ResponseValidator assertStatus(int expected) {
        assertThat(response.statusCode())
                .as("Expected HTTP status %d but got %d. Body: %s",
                        expected, response.statusCode(), response.asString())
                .isEqualTo(expected);
        return this;
    }

    /**
     * Asserts that a JSON field has the expected string value.
     *
     * @param jsonPath dot-notation path, e.g. "data.status" or "status"
     */
    public ResponseValidator assertField(String jsonPath, String expectedValue) {
        String actual = response.jsonPath().getString(jsonPath);
        assertThat(actual)
                .as("JSON field '%s': expected '%s' but got '%s'", jsonPath, expectedValue, actual)
                .isEqualTo(expectedValue);
        return this;
    }

    /**
     * Asserts that a JSON field is not null and not blank.
     */
    public ResponseValidator assertFieldNotNull(String jsonPath) {
        String actual = response.jsonPath().getString(jsonPath);
        assertThat(actual)
                .as("JSON field '%s' should not be null/blank", jsonPath)
                .isNotNull()
                .isNotBlank();
        return this;
    }

    /**
     * Asserts that a JSON field contains the given substring.
     */
    public ResponseValidator assertFieldContains(String jsonPath, String substring) {
        String actual = response.jsonPath().getString(jsonPath);
        assertThat(actual)
                .as("JSON field '%s' should contain '%s' but was '%s'", jsonPath, substring, actual)
                .contains(substring);
        return this;
    }

    /**
     * Asserts that a JSON array field has the expected size.
     */
    public ResponseValidator assertListSize(String jsonPath, int expectedSize) {
        int actual = response.jsonPath().getList(jsonPath).size();
        assertThat(actual)
                .as("JSON list '%s': expected size %d but got %d", jsonPath, expectedSize, actual)
                .isEqualTo(expectedSize);
        return this;
    }

    /**
     * Asserts the response body contains the given string.
     */
    public ResponseValidator assertBodyContains(String text) {
        assertThat(response.asString())
                .as("Response body should contain: %s", text)
                .contains(text);
        return this;
    }

    /**
     * Validates the response body against a JSON Schema file on the classpath.
     *
     * @param schemaClasspathResource path relative to classpath,
     *                                e.g. "schemas/booking-response-schema.json"
     */
    public ResponseValidator validateSchema(String schemaClasspathResource) {
        log.debug("Validating JSON schema: {}", schemaClasspathResource);
        response.then().assertThat().body(JsonSchemaValidator.matchesJsonSchemaInClasspath(schemaClasspathResource));
        return this;
    }

    /**
     * Returns the raw Response for further custom assertions.
     */
    public Response getResponse() {
        return response;
    }

    /** Convenience: extract a String field from the response. */
    public String extract(String jsonPath) {
        return response.jsonPath().getString(jsonPath);
    }

    /** Convenience: extract an int field from the response. */
    public int extractInt(String jsonPath) {
        return response.jsonPath().getInt(jsonPath);
    }
}
