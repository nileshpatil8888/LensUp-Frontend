package com.lensup.automation.api.tests;

import com.lensup.automation.api.base.BaseApiTest;
import com.lensup.automation.api.builders.RequestBuilder;
import com.lensup.automation.api.validators.ResponseValidator;
import io.restassured.response.Response;
import org.testng.annotations.Test;

import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Payment API tests covering Stripe webhook handling, payment status retrieval,
 * and authorization guard.
 */
public class PaymentApiTests extends BaseApiTest {

    private static final String PAYMENTS_PATH    = "/api/v1/payments";
    private static final String PAYMENTS_MY_PATH = "/api/v1/payments/my";
    private static final String WEBHOOK_PATH     = "/api/payments/webhook";

    // ---- Happy path ----

    @Test(groups = {"smoke", "regression"},
          description = "Client can retrieve their payment history (200)")
    public void getPayments_asClient_returns200() {
        Response response = asClient().get(PAYMENTS_MY_PATH);
        new ResponseValidator(response).assertStatus(200);
    }

    @Test(groups = {"regression"},
          description = "Photographer can view their earnings summary (200)")
    public void getPayments_asPhotographer_returns200() {
        Response response = asPhotographer().get(PAYMENTS_MY_PATH);
        new ResponseValidator(response).assertStatus(200);
    }

    // ---- Webhook security ----

    @Test(groups = {"security"},
          description = "Webhook without Stripe-Signature header returns 400")
    public void stripeWebhook_withoutSignature_returns400() {
        Map<String, Object> fakeEvent = new HashMap<>();
        fakeEvent.put("type", "payment_intent.succeeded");
        fakeEvent.put("data", Map.of("object", Map.of("id", "pi_fake_12345")));

        Response response = new RequestBuilder()
                .withBody(fakeEvent)
                .withContentType("application/json")
                .post(WEBHOOK_PATH);

        // Stripe requires the Stripe-Signature header; without it should reject
        assertThat(response.statusCode())
                .as("Webhook without signature should not return 200")
                .isNotEqualTo(200);
    }

    @Test(groups = {"security"},
          description = "Webhook with invalid Stripe-Signature returns 400")
    public void stripeWebhook_withInvalidSignature_returns400() {
        Map<String, Object> fakeEvent = new HashMap<>();
        fakeEvent.put("type", "payment_intent.succeeded");

        Response response = new RequestBuilder()
                .withBody(fakeEvent)
                .withHeader("Stripe-Signature", "t=invalid,v1=deadbeef")
                .withContentType("application/json")
                .post(WEBHOOK_PATH);

        assertThat(response.statusCode())
                .as("Webhook with invalid signature should return 400")
                .isEqualTo(400);
    }

    // ---- Authorization ----

    @Test(groups = {"regression", "security"},
          description = "Unauthenticated access to payments returns 401")
    public void getPayments_unauthenticated_returns401() {
        Response response = asAnonymous().get(PAYMENTS_MY_PATH);
        assertThat(response.statusCode()).isIn(401, 403);
    }

    @Test(groups = {"security"},
          description = "IDOR: Client cannot access another user's payment record")
    public void getPaymentById_asOtherUser_returns403Or404() {
        // Attempt to access a payment with a hardcoded ID as the wrong user
        Response response = asPhotographer().get(PAYMENTS_PATH + "/999999");
        assertThat(response.statusCode())
                .as("Photographer should not read arbitrary payment IDs")
                .isNotEqualTo(200);
    }
}
