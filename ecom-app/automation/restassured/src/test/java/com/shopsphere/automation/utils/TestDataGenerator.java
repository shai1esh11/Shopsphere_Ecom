package com.shopsphere.automation.utils;

import java.util.UUID;

/** Small helpers for generating unique test data per test run. */
public final class TestDataGenerator {

    private TestDataGenerator() {
    }

    public static String uniqueEmail() {
        return "automation." + System.currentTimeMillis() + "." + UUID.randomUUID().toString().substring(0, 6) + "@shopsphere.test";
    }

    public static String uniqueName(String prefix) {
        return prefix + "-" + UUID.randomUUID().toString().substring(0, 6);
    }
}
