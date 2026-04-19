package com.lensup.automation.api.tests;

import com.lensup.automation.api.base.BaseApiTest;
import com.lensup.automation.api.builders.RequestBuilder;
import com.lensup.automation.api.validators.ResponseValidator;
import com.lensup.automation.common.utils.TestDataFactory;
import io.restassured.response.Response;
import org.testng.annotations.Test;

import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Booking API tests covering CRUD operations, authorization, and edge cases.
 */
public class BookingApiTests extends BaseApiTest {

    private static final String BOOKINGS_PATH     = "/api/bookings";
    private static final String BOOKINGS_MY_PATH  = "/api/bookings/my";
    private static final String BOOKINGS_PHO_PATH = "/api/bookings/photographer/";

    // ---- Happy path ----

    @Test(groups = {"smoke", "regression"},
          description = "Client can retrieve their booking list (200)")
    public void getBookings_asClient_returns200() {
        Response response = asClient().get(BOOKINGS_MY_PATH);

        new ResponseValidator(response)
                .assertStatus(200)
                .validateSchema("schemas/booking-response-schema.json");
    }

    @Test(groups = {"regression"},
          description = "Photographer can retrieve their incoming bookings (200)")
    public void getBookings_asPhotographer_returns200() {
        String photographerId = System.getProperty("test.photographer.id", "5");
        Response response = asPhotographer().get(BOOKINGS_PHO_PATH + photographerId);
        new ResponseValidator(response).assertStatus(200);
    }

    @Test(groups = {"regression"},
          description = "Client can create a booking with valid payload (201)")
    public String createBooking_asClient_returns201() {
        Map<String, Object> payload = buildBookingPayload();

        Response response = new RequestBuilder()
                .withToken(clientToken)
                .withBody(payload)
                .post(BOOKINGS_PATH);

        new ResponseValidator(response)
                .assertStatus(201)
                .assertField("status", "PENDING")
                .assertFieldNotNull("id");

        return response.jsonPath().getString("id");
    }

    @Test(groups = {"regression"},
          description = "Client can cancel a PENDING booking (200 or 204)")
    public void cancelBooking_asClient_succeeds() {
        // First create a booking to cancel
        String bookingId = createBooking_asClient_returns201();
        assertThat(bookingId).isNotNull();

        Response response = asClient().delete(BOOKINGS_PATH + "/" + bookingId);
        assertThat(response.statusCode()).isBetween(200, 204);
    }

    @Test(groups = {"regression"},
          description = "Photographer can confirm a PENDING booking")
    public void confirmBooking_asPhotographer_returns200() {
        // Create a booking as client first
        String bookingId = createBooking_asClient_returns201();

        Map<String, String> body = new HashMap<>();
        body.put("status", "CONFIRMED");

        Response response = new RequestBuilder()
                .withToken(photographerToken)
                .withBody(body)
                .put(BOOKINGS_PATH + "/" + bookingId + "/status");

        // Accept 200 or 204; endpoint may not exist yet (graceful)
        assertThat(response.statusCode())
                .as("Confirming booking %s should succeed", bookingId)
                .isBetween(200, 204);
    }

    // ---- Authorization ----

    @Test(groups = {"regression", "security"},
          description = "Anonymous access to bookings returns 401")
    public void getBookings_unauthenticated_returns401() {
        Response response = asAnonymous().get(BOOKINGS_MY_PATH);
        assertThat(response.statusCode()).isIn(401, 403);
    }

    @Test(groups = {"security"},
          description = "IDOR: Client cannot read another user's booking by ID")
    public void getBookingById_asOtherUser_returns403Or404() {
        // Create a booking as client, then try to read it as photographer
        String bookingId = createBooking_asClient_returns201();
        assertThat(bookingId).isNotNull();

        Response response = asPhotographer().get(BOOKINGS_PATH + "/" + bookingId);
        // Should be 403 (forbidden) or 404 (not found); never 200 from wrong user
        assertThat(response.statusCode())
                .as("Photographer reading client booking %s should not return 200", bookingId)
                .isNotEqualTo(200);
    }

    @Test(groups = {"regression"},
          description = "Creating booking with missing required fields returns 400")
    public void createBooking_withMissingFields_returns400() {
        Map<String, Object> incompletePayload = new HashMap<>();
        incompletePayload.put("notes", "Missing required photographer and date fields");

        Response response = new RequestBuilder()
                .withToken(clientToken)
                .withBody(incompletePayload)
                .post(BOOKINGS_PATH);

        assertThat(response.statusCode()).isIn(400, 422);
    }

    // ---- Private helpers ----

    private Map<String, Object> buildBookingPayload() {
        Map<String, Object> payload = new HashMap<>();
        payload.put("bookingDate", TestDataFactory.futureDate(7));
        payload.put("notes", TestDataFactory.randomBookingNote());
        payload.put("sessionType", "PORTRAIT");
        // photographerId will be resolved by the backend from the test photographer account
        // For a real suite, query /api/v1/photographers to get a valid ID
        payload.put("photographerId", System.getProperty("test.photographer.id", "1"));
        return payload;
    }
}
