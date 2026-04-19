package com.lensup.automation.common.utils;

import com.github.javafaker.Faker;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * Factory for generating random, realistic test data using JavaFaker.
 * All methods are stateless and thread-safe (Faker is instantiated with a fixed locale).
 */
public class TestDataFactory {

    private static final Faker faker = new Faker(Locale.ENGLISH);
    private static final DateTimeFormatter ISO_DATE = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private TestDataFactory() {}

    /** Returns a unique random email address (lowercase, no spaces). */
    public static String randomEmail() {
        // Ensure uniqueness with a random suffix to avoid collisions between runs
        return faker.name().firstName().toLowerCase()
                + "." + System.currentTimeMillis()
                + "@lensup-test.example.com";
    }

    /**
     * Returns a password that satisfies LensUp's minimum requirements:
     * at least 8 chars, mixed case, digit, special char.
     *
     * @param prefix a readable prefix (e.g. "Test", "Pass")
     */
    public static String randomPassword(String prefix) {
        return prefix + faker.number().digits(4) + "!Aa";
    }

    /** Default random password. */
    public static String randomPassword() {
        return randomPassword("TestPass");
    }

    /** Returns a random first name. */
    public static String randomFirstName() {
        return faker.name().firstName();
    }

    /** Returns a random last name. */
    public static String randomLastName() {
        return faker.name().lastName();
    }

    /** Returns a random full name (first + last). */
    public static String randomFullName() {
        return faker.name().fullName();
    }

    /** Returns a random US city name. */
    public static String randomCity() {
        return faker.address().city();
    }

    /** Returns a random phone number. */
    public static String randomPhone() {
        return faker.phoneNumber().cellPhone();
    }

    /**
     * Returns an ISO-8601 date string {@code days} from today.
     *
     * @param days positive = future, negative = past
     */
    public static String futureDate(int days) {
        return LocalDate.now().plusDays(days).format(ISO_DATE);
    }

    /** Returns a random booking description / note. */
    public static String randomBookingNote() {
        return "Test booking - " + faker.lorem().sentence(6);
    }

    /** Returns a random price in the range [min, max). */
    public static double randomPrice(double min, double max) {
        return min + faker.random().nextDouble() * (max - min);
    }
}
