package com.lensup.automation.api.client;

import com.lensup.automation.common.config.ConfigManager;
import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import io.restassured.response.Response;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import java.util.HashMap;
import java.util.Map;

/**
 * Reusable HTTP client for LensUp authentication endpoints.
 * Used by both api-tests (BaseApiTest) and ui-tests (BaseTest token injection).
 */
public class AuthApiClient {

    private static final Logger log = LogManager.getLogger(AuthApiClient.class);
    private static final String SIGN_IN_PATH = "/api/v1/auth/signin";
    private static final String SIGN_UP_PATH = "/api/v1/auth/signup";
    private static final String SIGN_OUT_PATH = "/api/v1/auth/signout";

    private AuthApiClient() {}

    /**
     * Authenticates with the LensUp backend and returns the JWT access token.
     *
     * @param email    user email
     * @param password user password
     * @return JWT token string from the "token" field in the response body
     * @throws RuntimeException if sign-in fails (non-200 response)
     */
    public static String getToken(String email, String password) {
        log.info("Authenticating as: {}", email);
        Map<String, String> body = new HashMap<>();
        body.put("email", email);
        body.put("password", password);

        Response response = RestAssured
                .given()
                .baseUri(ConfigManager.getInstance().getApiBaseUrl())
                .contentType(ContentType.JSON)
                .body(body)
                .post(SIGN_IN_PATH);

        if (response.statusCode() != 200) {
            log.error("Sign-in failed for '{}': status={}, body={}", email, response.statusCode(), response.asString());
            throw new RuntimeException("Authentication failed for " + email + ": HTTP " + response.statusCode());
        }

        String token = response.jsonPath().getString("token");
        if (token == null || token.isBlank()) {
            throw new RuntimeException("No token in sign-in response for: " + email);
        }
        log.info("Token obtained for: {}", email);
        return token;
    }

    /**
     * Registers a new user and returns the raw Response for caller inspection.
     */
    public static Response signUp(String firstName, String lastName, String email, String password, String role) {
        log.info("Signing up new user: {} {} <{}> role={}", firstName, lastName, email, role);
        Map<String, String> body = new HashMap<>();
        body.put("firstName", firstName);
        body.put("lastName", lastName);
        body.put("email", email);
        body.put("password", password);
        body.put("role", role);

        return RestAssured
                .given()
                .baseUri(ConfigManager.getInstance().getApiBaseUrl())
                .contentType(ContentType.JSON)
                .body(body)
                .post(SIGN_UP_PATH);
    }

    /**
     * Signs out the current session (invalidates the HttpOnly refresh cookie server-side).
     */
    public static Response signOut(String token) {
        return RestAssured
                .given()
                .baseUri(ConfigManager.getInstance().getApiBaseUrl())
                .header("Authorization", "Bearer " + token)
                .post(SIGN_OUT_PATH);
    }

    /**
     * Attempts sign-in and returns the raw Response (for negative test scenarios).
     */
    public static Response signInRaw(String email, String password) {
        Map<String, String> body = new HashMap<>();
        body.put("email", email);
        body.put("password", password);

        return RestAssured
                .given()
                .baseUri(ConfigManager.getInstance().getApiBaseUrl())
                .contentType(ContentType.JSON)
                .body(body)
                .post(SIGN_IN_PATH);
    }
}
