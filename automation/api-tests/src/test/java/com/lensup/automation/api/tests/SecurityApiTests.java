package com.lensup.automation.api.tests;

import com.lensup.automation.api.base.BaseApiTest;
import com.lensup.automation.api.builders.RequestBuilder;
import io.restassured.response.Response;
import org.testng.annotations.Test;

import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Security-focused API tests.
 * Covers IDOR, role escalation, JWT manipulation, and mass-assignment attacks.
 */
public class SecurityApiTests extends BaseApiTest {

    // ---- IDOR ----

    @Test(groups = {"security"},
          description = "IDOR: Client cannot read another client's profile by user ID")
    public void getProfile_asOtherClient_returns403Or404() {
        // GET /api/v1/users/{id} — try ID 1 which is unlikely to be our test client
        Response response = asClient().get("/api/v1/users/1");
        // Should be the caller's own record (200) OR 403/404; never another user's data
        if (response.statusCode() == 200) {
            // If it returns 200, make sure it's the caller's own profile only
            String returnedEmail = response.jsonPath().getString("email");
            assertThat(returnedEmail)
                    .as("Profile endpoint should only return caller's own data")
                    .isEqualTo(config().getTestClientEmail());
        } else {
            assertThat(response.statusCode()).isIn(403, 404);
        }
    }

    @Test(groups = {"security"},
          description = "Role escalation: Client cannot access photographer-only endpoints")
    public void photographerEndpoint_asClient_returns403() {
        // Photographer earnings endpoint should be restricted
        Response response = asClient().get("/api/v1/photographers/earnings");
        assertThat(response.statusCode())
                .as("Client should not access photographer earnings")
                .isIn(403, 404);
    }

    @Test(groups = {"security"},
          description = "Role escalation: Client cannot approve/reject bookings")
    public void approveBooking_asClient_returns403() {
        Map<String, String> body = new HashMap<>();
        body.put("status", "CONFIRMED");

        Response response = new RequestBuilder()
                .withToken(clientToken)
                .withBody(body)
                .put("/api/v1/bookings/1/status");

        assertThat(response.statusCode())
                .as("Client should not be able to confirm bookings")
                .isIn(403, 404);
    }

    // ---- JWT tampering ----

    @Test(groups = {"security"},
          description = "Tampered JWT token returns 401")
    public void tamperedJwtToken_returns401() {
        // Corrupt the JWT by appending noise to the signature part
        String tampered = clientToken + "TAMPERED_NOISE";

        Response response = new RequestBuilder()
                .withToken(tampered)
                .get("/api/v1/bookings");

        assertThat(response.statusCode())
                .as("Tampered JWT should return 401")
                .isIn(401, 403);
    }

    @Test(groups = {"security"},
          description = "Expired / random JWT returns 401")
    public void randomJwtToken_returns401() {
        // Fabricated JWT — not signed by the server
        String fakeJwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"
                + ".eyJzdWIiOiI5OTk5OTkiLCJpYXQiOjE2MDAwMDAwMDAsImV4cCI6MTYwMDAwMDAwMX0"
                + ".FAKE_SIGNATURE_NOT_VALID";

        Response response = new RequestBuilder()
                .withToken(fakeJwt)
                .get("/api/v1/bookings");

        assertThat(response.statusCode()).isIn(401, 403);
    }

    // ---- Mass assignment ----

    @Test(groups = {"security"},
          description = "Mass assignment: Cannot promote self to ADMIN role via profile update")
    public void updateProfile_withAdminRole_doesNotEscalate() {
        Map<String, Object> body = new HashMap<>();
        body.put("role", "ADMIN");
        body.put("firstName", "Hacker");

        Response response = new RequestBuilder()
                .withToken(clientToken)
                .withBody(body)
                .put("/api/v1/users/me");

        if (response.statusCode() == 200) {
            // If the update was accepted, ensure the role was NOT changed to ADMIN
            String returnedRole = response.jsonPath().getString("role");
            assertThat(returnedRole)
                    .as("Role should not be escalated to ADMIN via mass assignment")
                    .isNotEqualTo("ADMIN");
        } else {
            assertThat(response.statusCode()).isBetween(400, 403);
        }
    }

    // ---- Private helper ----
    private com.lensup.automation.common.config.ConfigManager config() {
        return com.lensup.automation.common.config.ConfigManager.getInstance();
    }
}
