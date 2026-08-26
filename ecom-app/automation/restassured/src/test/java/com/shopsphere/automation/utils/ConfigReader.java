package com.shopsphere.automation.utils;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

/**
 * Loads test configuration from config.properties, allowing any value to be
 * overridden via a matching -D system property (useful for CI environments
 * that point at a different base URL per stage).
 */
public final class ConfigReader {

    private static final Properties PROPERTIES = new Properties();

    static {
        try (InputStream input = ConfigReader.class.getClassLoader().getResourceAsStream("config.properties")) {
            if (input == null) {
                throw new IllegalStateException("config.properties not found on classpath");
            }
            PROPERTIES.load(input);
        } catch (IOException e) {
            throw new RuntimeException("Failed to load config.properties", e);
        }
    }

    private ConfigReader() {
    }

    public static String get(String key) {
        String override = System.getProperty(key);
        return override != null ? override : PROPERTIES.getProperty(key);
    }

    public static String baseUrl() {
        return get("base.url");
    }

    public static String customerEmail() {
        return get("customer.email");
    }

    public static String customerPassword() {
        return get("customer.password");
    }

    public static String adminEmail() {
        return get("admin.email");
    }

    public static String adminPassword() {
        return get("admin.password");
    }
}
