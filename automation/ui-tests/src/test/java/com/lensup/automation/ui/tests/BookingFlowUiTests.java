package com.lensup.automation.ui.tests;

import com.lensup.automation.api.client.AuthApiClient;
import com.lensup.automation.common.config.ConfigManager;
import com.lensup.automation.ui.base.BaseTest;
import com.lensup.automation.ui.pages.ClientDashboardPage;
import com.lensup.automation.ui.pages.PhotographerDashboardPage;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * End-to-end booking flow UI tests.
 * Uses token injection for fast login (avoids repeating UI sign-in steps).
 */
public class BookingFlowUiTests extends BaseTest {

    private String clientToken;
    private String photographerToken;

    @BeforeClass(alwaysRun = true)
    public void obtainTokens() {
        ConfigManager config = ConfigManager.getInstance();
        clientToken = AuthApiClient.getToken(
                config.getTestClientEmail(),
                config.getTestClientPassword()
        );
        photographerToken = AuthApiClient.getToken(
                config.getTestPhotographerEmail(),
                config.getTestPhotographerPassword()
        );
        log.info("Tokens obtained for booking flow tests");
    }

    @Test(groups = {"smoke", "regression"},
          description = "Client dashboard loads with booking tabs after token injection")
    public void clientDashboard_loadWithBookingTabs() {
        ConfigManager config = ConfigManager.getInstance();
        String baseUrl = config.getBaseUrl();

        getDriver().get(baseUrl);
        ClientDashboardPage dashboard = new ClientDashboardPage(getDriver());
        dashboard.injectToken(clientToken);
        dashboard.open(baseUrl);

        assertThat(dashboard.waitForLoad(15))
                .as("Client dashboard should load after token injection")
                .isTrue();

        // Verify tab navigation works
        dashboard.clickAllTab();
        getTest().info("All tab clicked, current URL: " + getDriver().getCurrentUrl());

        dashboard.clickUpcomingTab();
        getTest().info("Upcoming tab clicked");

        dashboard.clickCompletedTab();
        getTest().info("Completed tab clicked");

        getTest().pass("Client dashboard tabs navigated successfully");
    }

    @Test(groups = {"regression"},
          description = "Photographer dashboard loads with nav items after token injection")
    public void photographerDashboard_loadWithNavItems() {
        ConfigManager config = ConfigManager.getInstance();
        String baseUrl = config.getBaseUrl();

        getDriver().get(baseUrl);
        PhotographerDashboardPage dashboard = new PhotographerDashboardPage(getDriver());
        dashboard.injectToken(photographerToken);
        dashboard.open(baseUrl);

        assertThat(dashboard.waitForLoad(15))
                .as("Photographer dashboard should load")
                .isTrue();

        assertThat(dashboard.isDashboardLoaded())
                .as("Dashboard nav items should be visible")
                .isTrue();

        getTest().pass("Photographer dashboard loaded with nav items");
    }

    @Test(groups = {"regression"},
          description = "Photographer can switch between dashboard sections")
    public void photographerDashboard_tabNavigation() {
        ConfigManager config = ConfigManager.getInstance();
        String baseUrl = config.getBaseUrl();

        getDriver().get(baseUrl);
        PhotographerDashboardPage dashboard = new PhotographerDashboardPage(getDriver());
        dashboard.injectToken(photographerToken);
        dashboard.open(baseUrl);

        dashboard.waitForLoad(15);

        // Navigate through all main sections
        dashboard.clickBookings();
        getTest().info("Bookings section opened");

        dashboard.clickPortfolio();
        getTest().info("Portfolio section opened");

        dashboard.clickEarnings();
        getTest().info("Earnings section opened");

        dashboard.clickAvailability();
        getTest().info("Availability section opened");

        getTest().pass("Photographer dashboard navigation completed");
    }

    @Test(groups = {"regression"},
          description = "Client dashboard booking status badges display valid statuses")
    public void clientDashboard_bookingStatusBadgesAreValid() {
        ConfigManager config = ConfigManager.getInstance();
        String baseUrl = config.getBaseUrl();

        getDriver().get(baseUrl);
        ClientDashboardPage dashboard = new ClientDashboardPage(getDriver());
        dashboard.injectToken(clientToken);
        dashboard.open(baseUrl);

        dashboard.waitForLoad(15);
        dashboard.clickAllTab();

        if (dashboard.hasBookingsDisplayed()) {
            dashboard.getBookingStatuses().forEach(status -> {
                assertThat(status.toUpperCase())
                        .as("Booking status badge should be a known value")
                        .isIn("PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED");
                getTest().info("Booking status found: " + status);
            });
        } else {
            getTest().info("No bookings found for test client (empty state is acceptable)");
        }

        getTest().pass("Booking status badges validation completed");
    }
}
