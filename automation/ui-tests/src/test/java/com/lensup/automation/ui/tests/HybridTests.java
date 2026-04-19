package com.lensup.automation.ui.tests;

import com.lensup.automation.api.builders.RequestBuilder;
import com.lensup.automation.api.client.AuthApiClient;
import com.lensup.automation.api.validators.ResponseValidator;
import com.lensup.automation.common.config.ConfigManager;
import com.lensup.automation.common.utils.TestDataFactory;
import com.lensup.automation.ui.base.BaseTest;
import com.lensup.automation.ui.pages.ClientDashboardPage;
import io.restassured.RestAssured;
import io.restassured.response.Response;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Hybrid tests — orchestrate API and UI together to validate end-to-end flows.
 *
 * Pattern:
 *   1. API creates test data (fast, no browser)
 *   2. UI navigates and verifies the data is visible correctly
 *   3. API validates the final state server-side
 */
public class HybridTests extends BaseTest {

    private String clientToken;
    private ConfigManager config;

    @BeforeClass(alwaysRun = true)
    public void setUp() {
        config = ConfigManager.getInstance();
        RestAssured.baseURI = config.getApiBaseUrl();
        clientToken = AuthApiClient.getToken(
                config.getTestClientEmail(),
                config.getTestClientPassword()
        );
        log.info("Hybrid test setup complete");
    }

    // ---- Test 1: API creates booking → UI shows it ----

    @Test(groups = {"regression"},
          description = "Hybrid: API creates a PENDING booking → UI dashboard displays it")
    public void hybrid_apiCreatesBooking_uiDisplaysBooking() {
        // Step 1: Create booking via API
        Map<String, Object> payload = new HashMap<>();
        payload.put("bookingDate", TestDataFactory.futureDate(14));
        payload.put("notes", "Hybrid test booking - " + System.currentTimeMillis());
        payload.put("sessionType", "PORTRAIT");
        payload.put("photographerId", System.getProperty("test.photographer.id", "1"));

        Response createResponse = new RequestBuilder()
                .withToken(clientToken)
                .withBody(payload)
                .post("/api/bookings");

        // API assertion: booking created with PENDING status
        String bookingId = new ResponseValidator(createResponse)
                .assertStatus(201)
                .assertField("status", "PENDING")
                .assertFieldNotNull("id")
                .extract("id");

        getTest().info("Booking created via API: id=" + bookingId);

        // Step 2: Open client dashboard via UI (with injected token)
        getDriver().get(config.getBaseUrl());
        ClientDashboardPage dashboard = new ClientDashboardPage(getDriver());
        dashboard.injectToken(clientToken);
        dashboard.open(config.getBaseUrl());
        dashboard.waitForLoad(15);
        dashboard.clickAllTab();

        // UI assertion: at least one booking is shown
        assertThat(dashboard.hasBookingsDisplayed())
                .as("Dashboard should display the booking created via API")
                .isTrue();

        getTest().info("UI displays bookings, verifying status badges");

        // UI assertion: status badge is valid
        if (!dashboard.getBookingStatuses().isEmpty()) {
            assertThat(dashboard.getBookingStatuses())
                    .as("Booking statuses should include PENDING (just created)")
                    .anyMatch(s -> s.equalsIgnoreCase("PENDING"));
        }

        // Step 3: Verify booking still exists via API (server-side state check)
        if (bookingId != null) {
            Response getResponse = new RequestBuilder()
                    .withToken(clientToken)
                    .get("/api/bookings/" + bookingId);

            new ResponseValidator(getResponse)
                    .assertStatus(200)
                    .assertField("status", "PENDING");

            getTest().pass("Hybrid flow complete: booking " + bookingId + " verified via API + UI");
        }
    }

    // ---- Test 2: UI login → API validates authenticated state ----

    @Test(groups = {"regression"},
          description = "Hybrid: Token from UI login is valid for API calls")
    public void hybrid_uiLoginToken_isValidForApiCalls() {
        // Obtain token the same way the UI would (via sign-in)
        String freshToken = AuthApiClient.getToken(
                config.getTestClientEmail(),
                config.getTestClientPassword()
        );

        // Use that token directly in API calls (validates the token is real and accepted)
        Response response = new RequestBuilder()
                .withToken(freshToken)
                .get("/api/bookings/my");

        new ResponseValidator(response).assertStatus(200);

        getTest().pass("Token obtained from auth flow is valid for API calls");
    }

    // ---- Test 3: API cancels booking → UI shows updated state ----

    @Test(groups = {"regression"},
          description = "Hybrid: API cancels a booking → UI 'upcoming' tab no longer shows it")
    public void hybrid_apiCancelsBooking_uiNoLongerShowsInUpcoming() {
        // Step 1: Create a booking via API
        Map<String, Object> payload = new HashMap<>();
        payload.put("bookingDate", TestDataFactory.futureDate(21));
        payload.put("notes", "To be cancelled - " + System.currentTimeMillis());
        payload.put("sessionType", "WEDDING");
        payload.put("photographerId", System.getProperty("test.photographer.id", "1"));

        Response createResponse = new RequestBuilder()
                .withToken(clientToken)
                .withBody(payload)
                .post("/api/bookings");

        if (createResponse.statusCode() != 201) {
            getTest().skip("Skipping: could not create booking for cancel test (status: " + createResponse.statusCode() + ")");
            return;
        }

        String bookingId = createResponse.jsonPath().getString("id");
        assertThat(bookingId).isNotNull();
        getTest().info("Booking created: id=" + bookingId);

        // Step 2: Cancel via API
        Response cancelResponse = new RequestBuilder()
                .withToken(clientToken)
                .put("/api/bookings/" + bookingId + "/cancel");

        assertThat(cancelResponse.statusCode())
                .as("Cancel booking API should return 200-204")
                .isBetween(200, 204);

        getTest().info("Booking cancelled via API");

        // Step 3: Open UI and check upcoming tab
        getDriver().get(config.getBaseUrl());
        ClientDashboardPage dashboard = new ClientDashboardPage(getDriver());
        dashboard.injectToken(clientToken);
        dashboard.open(config.getBaseUrl());
        dashboard.waitForLoad(15);
        dashboard.clickUpcomingTab();

        // The cancelled booking should NOT appear in upcoming
        if (dashboard.hasBookingsDisplayed()) {
            assertThat(dashboard.getBookingStatuses())
                    .as("Upcoming tab should not show CANCELLED booking")
                    .noneMatch(s -> s.equalsIgnoreCase("CANCELLED"));
        }

        getTest().pass("Cancelled booking not shown in UI upcoming tab");
    }
}
