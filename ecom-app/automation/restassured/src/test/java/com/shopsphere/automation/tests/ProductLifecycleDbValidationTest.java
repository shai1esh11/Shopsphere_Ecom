//# End-to-End Product Lifecycle API and Local PostgreSQL Validation Suite

package com.shopsphere.automation.tests;
// End-to-End Product Lifecycle API and Local PostgreSQL Validation Suite
import io.restassured.response.Response;import io.restassured.specification.RequestSpecification;import org.testng.annotations.Test;
import com.shopsphere.automation.base.BaseTest;import com.shopsphere.automation.models.AdminProductRequest;import com.shopsphere.automation.specs.RequestSpecs;
import java.math.BigDecimal;import java.sql.Connection;import java.sql.DriverManager;import java.sql.PreparedStatement;import java.sql.ResultSet;import java.sql.SQLException;import static io.restassured.RestAssured.given;

import static org.hamcrest.Matchers.equalTo;import static org.testng.Assert.assertEquals;import static org.testng.Assert.assertFalse;import static org.testng.Assert.assertTrue;
/**
 * End-to-end security and integrity suite validating the full product lifecycle.
 * This test guarantees state synchronicity between the REST API gateway layer
 * and the physical rows in your local PostgreSQL database across all CRUD mutations.
 */public class ProductLifecycleDbValidationTest extends BaseTest {

    // --- Configuration Constants ---
    private static final String LOCAL_DB_URL = "jdbc:postgresql://localhost:5432/ecom_db";
    private static final String LOCAL_DB_USER = "postgres";
    private static final String LOCAL_DB_PASSWORD = "Sh@i1esh";

    
    

    // Stub variables simulating your test infrastructure context
   // private String adminToken = RequestSpecs.authenticated("admin-jwt-token");
    private String categoryId = "42L";
    

    @org.testng.annotations.BeforeClass(alwaysRun = true, dependsOnMethods = "setUpBaseTest")
    public void fetchCategory() {
        categoryId = given().spec(RequestSpecs.base())
                .get("/products/categories")
                .jsonPath().getString("categories[0].id");
    }

    @Test(description = "An admin token can create, update and deactivate a product end-to-end with persistent database verification")
    public void adminCanManageProductLifecycle() throws SQLException {
        
        // ------------------------------------------------------------------------
        // STEP 1: CREATE LIFE STAGE
        // ------------------------------------------------------------------------

        String uniqueName = "E2E Lifecycle Product " + System.currentTimeMillis();
        
        AdminProductRequest createPayload = new AdminProductRequest(
        		uniqueName, "Created via API automation", "QA Labs",
                new BigDecimal("29.99"), new BigDecimal("49.99"), "https://picsum.photos/seed/restassured/400/400", 50, categoryId);


        System.out.println("[Step 1] Creating product via POST API...");
        Response created = given()
                .spec(RequestSpecs.authenticated(adminToken))
                .body(createPayload)
                .when()
                .post("/admin/products")
                .then()
                .statusCode(201)
                .body("product.title", equalTo(uniqueName))
                .extract().response();

        String productId = created.jsonPath().getString("product.id");

        System.out.println("Product created with ID: " + productId);


        // DB Validation for CREATE
        System.out.println("--> Validating DB: Confirming row insertion and base values...");
        ProductEntity dbProductAfterCreate = getProductFromDatabase(productId);
        assertTrue(dbProductAfterCreate.exists, "DB Validation Error: Product row not found after API 201.");
        assertEquals(dbProductAfterCreate.title, uniqueName);
        assertEquals(dbProductAfterCreate.price, new BigDecimal("29.99"));
        assertEquals(dbProductAfterCreate.stock, 50);


        // ------------------------------------------------------------------------
        // STEP 2: UPDATE LIFE STAGE
        // ------------------------------------------------------------------------
        System.out.println("\n[Step 2] Patching product fields (Price & Stock) via PATCH API...");
        given()
                .spec(RequestSpecs.authenticated(adminToken))
                .pathParam("id", productId)

                .body("{\"price\": 24.99, \"stock\": 40}")
                .when()
                .patch("/admin/products/{id}")

                .then()
                .statusCode(200)
                .body("product.price", equalTo("24.99"));

        // DB Validation for UPDATE
        System.out.println("--> Validating DB: Checking that mutations are persisted correctly...");
        ProductEntity dbProductAfterUpdate = getProductFromDatabase(productId);
        assertEquals(dbProductAfterUpdate.price, new BigDecimal("24.99"), "DB Validation Error: Price mismatch in DB.");
        assertEquals(dbProductAfterUpdate.stock, 40, "DB Validation Error: Stock mismatch in DB.");


        // ------------------------------------------------------------------------
        // STEP 3: DEACTIVATE / DELETE LIFE STAGE
        // ------------------------------------------------------------------------
        System.out.println("\n[Step 3] Deleting/Deactivating product via DELETE API...");

        given()
                .spec(RequestSpecs.authenticated(adminToken))
                .pathParam("id", productId)
                .when()

                .delete("/admin/products/{id}")
                .then()
                .statusCode(204);

        // DB Validation for DELETE
        System.out.println("--> Validating DB: Confirming record deletion (or soft-deactivation flag)...");
        ProductEntity dbProductAfterDelete = getProductFromDatabase(productId);
        
        // Use assertion based on your business logic style (Hard delete vs Soft Delete)
        // For a hard delete model:
        assertFalse(dbProductAfterDelete.exists, "DB Validation Error: Product record still exists after API 204 hard-delete.");
        System.out.println("E2E Integration Flow Verified Successfully against local PostgreSQL.");
    }


    /**
     * Database extraction utility query mapping table data fields into a validation entity.
     */
    private ProductEntity getProductFromDatabase(String id) throws SQLException {
        String query = "SELECT title, price, stock FROM \"Product\" WHERE id = ?;";

        ProductEntity entity = new ProductEntity();

        try {
            Class.forName("org.postgresql.Driver");
        } catch (ClassNotFoundException e) {
            throw new RuntimeException("PostgreSQL JDBC Driver missing.", e);
        }

        try (Connection conn = DriverManager.getConnection(LOCAL_DB_URL, LOCAL_DB_USER, LOCAL_DB_PASSWORD);
             PreparedStatement stmt = conn.prepareStatement(query)) {
            
            // Assuming database standard UUID or castable text IDs
            stmt.setString(1, id);

            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    entity.exists = true;
                    entity.title = rs.getString("title");
                    entity.price = rs.getBigDecimal("price");
                    entity.stock = rs.getInt("stock");

                } else {
                    entity.exists = false;
                }
            }
        }
        return entity;
    }

    // Helper Inner DTO for database verification assertions
    private static class ProductEntity {
        boolean exists = false;
        String title;

        BigDecimal price;
        int stock;
    }
}// --- Infrastructure Code Framework Stubs ---class AdminProductRequest {
//    public AdminProductRequest(String n, String d, String b, BigDecimal p, Object o, String img, int qty, Long catId) {}//}//class RequestSpecs {//    public static RequestSpecification authenticated(Object token) { return null; }//}


