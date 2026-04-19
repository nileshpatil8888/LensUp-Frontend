package com.lensup.automation.api.tests;

import com.lensup.automation.api.base.BaseApiTest;
import com.lensup.automation.api.client.AuthApiClient;
import com.lensup.automation.api.validators.ResponseValidator;
import com.lensup.automation.common.utils.TestDataFactory;
import io.restassured.response.Response;
import org.testng.annotations.Test;

import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Authentication API tests covering sign-in, sign-up, sign-out, and negative scenarios.
 * Groups: smoke (fast path) + regression (full suite) + security (auth attacks)
 */
public class AuthApiTests extends BaseApiTest {

    // ---- Smoke: happy path auth ----

    @Test(groups = {"smoke", "regression"},
          description = "Sign in with valid client credentials returns 200 + token")
    public void signIn_withValidClientCredentials_returns200AndToken() {
        String email = config().getTestClientEmail();
        String password = config().getTestClientPassword();

        Response response = AuthApiClient.signInRaw(email, password);

        new ResponseValidator(response)
                .assertStatus(200)
                .assertFieldNotNull("token")
                .assertFieldNotNull("userId")
                .assertField("role", "CLIENT")
                .validateSchema("schemas/signin-response-schema.json");
    }

    @Test(groups = {"smoke", "regression"},
          description = "Sign in with valid photographer credentials returns 200 + token")
    public void signIn_withValidPhotographerCredentials_returns200AndToken() {
        String email = config().getTestPhotographerEmail();
        String password = config().getTestPhotographerPassword();

        Response response = AuthApiClient.signInRaw(email, password);

        new ResponseValidator(response)
                .assertStatus(200)
                .assertFieldNotNull("token")
                .assertField("role", "PHOTOGRAPHER");
    }

    // ---- Registration ----

    @Test(groups = {"regression"},
          description = "Sign up as a new CLIENT user returns 201")
    public void signUp_withValidClientData_returns201() {
        String email = TestDataFactory.randomEmail();
        String password = TestDataFactory.randomPassword();

        Response response = AuthApiClient.signUp(
                TestDataFactory.randomFirstName(),
                TestDataFactory.randomLastName(),
                email,
                password,
                "CLIENT"
        );

        new ResponseValidator(response)
                .assertStatus(201)
                .assertFieldNotNull("token")
                .assertField("role", "CLIENT");
    }

    @Test(groups = {"regression"},
          description = "Sign up as a new PHOTOGRAPHER user returns 201")
    public void signUp_withValidPhotographerData_returns201() {
        Response response = AuthApiClient.signUp(
                TestDataFactory.randomFirstName(),
                TestDataFactory.randomLastName(),
                TestDataFactory.randomEmail(),
                TestDataFactory.randomPassword(),
                "PHOTOGRAPHER"
        );

        new ResponseValidator(response)
                .assertStatus(201)
                .assertField("role", "PHOTOGRAPHER");
    }

    @Test(groups = {"regression"},
          description = "Sign up with duplicate email returns 409 Conflict")
    public void signUp_withDuplicateEmail_returns409() {
        // Use the pre-seeded client email which already exists
        Response response = AuthApiClient.signUp(
                "Duplicate",
                "User",
                config().getTestClientEmail(),
                TestDataFactory.randomPassword(),
                "CLIENT"
        );

        assertThat(response.statusCode()).isIn(400, 409);
    }

    // ---- Negative: invalid credentials ----

    @Test(groups = {"regression", "security"},
          description = "Sign in with wrong password returns 401")
    public void signIn_withWrongPassword_returns401() {
        Response response = AuthApiClient.signInRaw(
                config().getTestClientEmail(),
                "DefiitelyWrongPassword!999"
        );

        new ResponseValidator(response).assertStatus(401);
    }

    @Test(groups = {"regression", "security"},
          description = "Sign in with non-existent email returns 401")
    public void signIn_withNonExistentEmail_returns401() {
        Response response = AuthApiClient.signInRaw(
                "ghost_" + System.currentTimeMillis() + "@nobody.example.com",
                "SomePassword1!"
        );

        new ResponseValidator(response).assertStatus(401);
    }

    @Test(groups = {"regression", "security"},
          description = "Sign in with empty body returns 400")
    public void signIn_withEmptyBody_returns400() {
        Response response = asAnonymous().post("/api/v1/auth/signin");
        assertThat(response.statusCode()).isIn(400, 415);
    }

    // ---- Security: injection in auth fields ----

    @Test(groups = {"security"},
          description = "SQL injection in email field does not cause 500")
    public void signIn_sqlInjectionInEmail_doesNotCause500() {
        Map<String, String> body = new HashMap<>();
        body.put("email", "' OR '1'='1");
        body.put("password", "password");

        Response response = asAnonymous().body(body).post("/api/v1/auth/signin");
        assertThat(response.statusCode())
                .as("SQL injection should return 4xx, not 500")
                .isBetween(400, 499);
    }

    @Test(groups = {"security"},
          description = "Accessing protected endpoint without token returns 401")
    public void accessProtectedEndpoint_withoutToken_returns401() {
        Response response = asAnonymous().get("/api/v1/bookings");
        assertThat(response.statusCode()).isIn(401, 403);
    }

    @Test(groups = {"regression"},
          description = "Sign out with valid token succeeds")
    public void signOut_withValidToken_succeedsOrReturns200() {
        // Obtain a fresh token and immediately sign out
        String freshToken = AuthApiClient.getToken(
                config().getTestClientEmail(),
                config().getTestClientPassword()
        );
        Response response = AuthApiClient.signOut(freshToken);
        assertThat(response.statusCode()).isBetween(200, 204);
    }

    // ---- Helper ----
    private com.lensup.automation.common.config.ConfigManager config() {
        return com.lensup.automation.common.config.ConfigManager.getInstance();
    }
}
