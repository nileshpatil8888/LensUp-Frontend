package com.lensup.automation.api.builders;

import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import java.util.HashMap;
import java.util.Map;

import static io.restassured.RestAssured.given;

/**
 * Fluent builder for REST Assured requests.
 *
 * Example usage:
 * <pre>
 *   Response resp = new RequestBuilder()
 *       .withToken(clientToken)
 *       .withBody(bookingPayload)
 *       .post("/api/v1/bookings");
 * </pre>
 */
public class RequestBuilder {

    private static final Logger log = LogManager.getLogger(RequestBuilder.class);

    private String token;
    private Object body;
    private final Map<String, Object> queryParams = new HashMap<>();
    private final Map<String, String> headers = new HashMap<>();
    private String contentType = "application/json";

    public RequestBuilder withToken(String token) {
        this.token = token;
        return this;
    }

    public RequestBuilder withBody(Object body) {
        this.body = body;
        return this;
    }

    public RequestBuilder withQueryParam(String name, Object value) {
        this.queryParams.put(name, value);
        return this;
    }

    public RequestBuilder withHeader(String name, String value) {
        this.headers.put(name, value);
        return this;
    }

    public RequestBuilder withContentType(String contentType) {
        this.contentType = contentType;
        return this;
    }

    // ---- HTTP verbs ----

    public Response get(String path) {
        log.debug("GET {}", path);
        return buildSpec().get(path);
    }

    public Response post(String path) {
        log.debug("POST {}", path);
        return buildSpec().post(path);
    }

    public Response put(String path) {
        log.debug("PUT {}", path);
        return buildSpec().put(path);
    }

    public Response patch(String path) {
        log.debug("PATCH {}", path);
        return buildSpec().patch(path);
    }

    public Response delete(String path) {
        log.debug("DELETE {}", path);
        return buildSpec().delete(path);
    }

    // ---- Private ----

    private RequestSpecification buildSpec() {
        RequestSpecification spec = given().contentType(contentType);

        if (token != null && !token.isBlank()) {
            spec.header("Authorization", "Bearer " + token);
        }

        headers.forEach(spec::header);
        queryParams.forEach(spec::queryParam);

        if (body != null) {
            spec.body(body);
        }

        return spec;
    }
}
