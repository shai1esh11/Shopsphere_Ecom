package com.shopsphere.automation.endpoints;

/** Centralized, versioned list of API paths so specs/tests never hardcode strings. */
public final class Endpoints {

    private Endpoints() {
    }

    // Auth
    public static final String SIGNUP = "/auth/signup";
    public static final String LOGIN = "/auth/login";
    public static final String REFRESH = "/auth/refresh";
    public static final String ME = "/auth/me";

    // Products
    public static final String PRODUCTS = "/products";
    public static final String PRODUCT_CATEGORIES = "/products/categories";
    public static final String PRODUCT_BY_SLUG = "/products/{slug}";
    public static final String PRODUCT_REVIEWS = "/products/{slug}/reviews";

    // Cart
    public static final String CART = "/cart";
    public static final String CART_ITEM = "/cart/{itemId}";

    // Addresses
    public static final String ADDRESSES = "/addresses";

    // Orders
    public static final String ORDERS = "/orders";
    public static final String ORDER_BY_ID = "/orders/{id}";

    // Wishlist
    public static final String WISHLIST = "/wishlist";
    public static final String WISHLIST_ITEM = "/wishlist/{itemId}";

    // Admin
    public static final String ADMIN_PRODUCTS = "/admin/products";
    public static final String ADMIN_PRODUCT_BY_ID = "/admin/products/{id}";
    public static final String ADMIN_ORDERS = "/admin/orders";
    public static final String ADMIN_ORDER_STATUS = "/admin/orders/{id}/status";

    // Test support (non-production only)
    public static final String TEST_RESET = "/test/reset";
    public static final String TEST_HEALTH = "/test/health";
}
