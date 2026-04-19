package com.lensup.automation.ui.tests;

import com.lensup.automation.api.client.AuthApiClient;
import com.lensup.automation.common.config.ConfigManager;
import com.lensup.automation.common.utils.TestDataFactory;
import com.lensup.automation.ui.base.BaseTest;
import com.lensup.automation.ui.pages.ClientDashboardPage;
import com.lensup.automation.ui.pages.HomePage;
import com.lensup.automation.ui.pages.PhotographerDashboardPage;
import com.lensup.automation.ui.pages.SignInPage;
import com.lensup.automation.ui.pages.SignUpPage;
import org.testng.annotations.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Authentication UI tests — sign-in, sign-up, sign-out flows.
 * Groups: smoke (fast path happy cases)
 */
public class AuthUiTests extends BaseTest {

    private ConfigManager config() {
        return ConfigManager.getInstance();
    }

    // ---- Sign-In: happy paths ----

    @Test(groups = {"smoke", "regression"},
          description = "Client can sign in with valid credentials and is redirected to dashboard")
    public void signIn_withValidClientCredentials_redirectsToDashboard() {
        String baseUrl = config().getBaseUrl();

        SignInPage signInPage = new SignInPage(getDriver()).open(baseUrl);
        assertThat(signInPage.isSignInButtonPresent())
                .as("Sign In button should be visible on /signin page")
                .isTrue();

        signInPage.signIn(config().getTestClientEmail(), config().getTestClientPassword());

        boolean redirected = signInPage.waitForSuccessfulLogin(15);
        assertThat(redirected)
                .as("Should redirect to dashboard after successful sign-in. Current URL: %s",
                        getDriver().getCurrentUrl())
                .isTrue();

        getTest().pass("Client signed in and redirected to: " + getDriver().getCurrentUrl());
    }

    @Test(groups = {"smoke", "regression"},
          description = "Photographer can sign in with valid credentials")
    public void signIn_withValidPhotographerCredentials_redirectsToDashboard() {
        SignInPage signInPage = new SignInPage(getDriver()).open(config().getBaseUrl());
        signInPage.signIn(config().getTestPhotographerEmail(), config().getTestPhotographerPassword());

        boolean redirected = new SignInPage(getDriver()).waitForSuccessfulLogin(15);
        assertThat(redirected).as("Photographer should be redirected to dashboard").isTrue();
    }

    // ---- Sign-In: negative paths ----

    @Test(groups = {"regression"},
          description = "Sign-in with wrong password shows an error message")
    public void signIn_withWrongPassword_showsErrorMessage() {
        SignInPage signInPage = new SignInPage(getDriver()).open(config().getBaseUrl());
        signInPage.signIn(config().getTestClientEmail(), "WrongPass1234!");

        // Error should appear without URL change
        assertThat(signInPage.isErrorMessageDisplayed())
                .as("Error message should be shown for invalid credentials")
                .isTrue();

        getTest().info("Error message displayed: " + signInPage.getErrorMessage());
    }

    // ---- Sign-Up ----

    @Test(groups = {"smoke", "regression"},
          description = "New CLIENT user can register via the sign-up form")
    public void signUp_asClient_createsAccountAndRedirects() {
        String email = TestDataFactory.randomEmail();
        String password = TestDataFactory.randomPassword();

        SignUpPage signUpPage = new SignUpPage(getDriver()).open(config().getBaseUrl());
        signUpPage.registerAsClient(
                TestDataFactory.randomFirstName(),
                TestDataFactory.randomLastName(),
                email,
                password
        );

        // Should redirect to dashboard or show success state
        boolean success = new SignInPage(getDriver()).waitForSuccessfulLogin(15);
        assertThat(success)
                .as("New client should be redirected after successful registration. URL: %s",
                        getDriver().getCurrentUrl())
                .isTrue();

        getTest().pass("New client registered: " + email);
    }

    @Test(groups = {"regression"},
          description = "Sign-up page has a link back to sign-in")
    public void signUpPage_hasSignInLink() {
        SignUpPage signUpPage = new SignUpPage(getDriver()).open(config().getBaseUrl());
        signUpPage.clickSignInLink();

        assertThat(getDriver().getCurrentUrl())
                .as("Should navigate to /signin after clicking link")
                .contains("signin");
    }

    // ---- Token injection: bypass UI login for faster setup ----

    @Test(groups = {"regression"},
          description = "Injected JWT allows direct access to client dashboard without UI login")
    public void tokenInjection_allowsDirectDashboardAccess() {
        String token = AuthApiClient.getToken(
                config().getTestClientEmail(),
                config().getTestClientPassword()
        );

        // Navigate to base URL first so localStorage is on the right origin
        getDriver().get(config().getBaseUrl());

        ClientDashboardPage dashboardPage = new ClientDashboardPage(getDriver());
        dashboardPage.injectToken(token);
        dashboardPage.open(config().getBaseUrl());

        assertThat(dashboardPage.waitForLoad(10))
                .as("Dashboard should load after token injection")
                .isTrue();

        getTest().pass("Token injected successfully, dashboard accessible");
    }
}
