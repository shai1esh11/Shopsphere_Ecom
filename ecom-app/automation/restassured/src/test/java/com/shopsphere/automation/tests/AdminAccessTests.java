package com.shopsphere.automation.tests;

import com.shopsphere.automation.base.BaseTest;
import com.shopsphere.automation.models.AdminProductRequest;
import com.shopsphere.automation.specs.RequestSpecs;
import io.restassured.response.Response;
import org.testng.annotations.Test;

import java.math.BigDecimal;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

/**
 * Role-based access control tests: everything an admin can do should be
 * rejected with 403 when attempted with a plain customer token, and 401
 * when attempted with no token at all.
 */
public class AdminAccessTests extends BaseTest {

    private String categoryId;

    @org.testng.annotations.BeforeClass(alwaysRun = true, dependsOnMethods = "setUpBaseTest")
    public void fetchCategory() {
        categoryId = given().spec(RequestSpecs.base())
                .get("/products/categories")
                .jsonPath().getString("categories[0].id");
    }

    @Test(description = "A customer token is rejected with 403 when listing admin products")
    public void customerCannotListAdminProducts() {
        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .when()
                .get("/admin/products")
                .then()
                .statusCode(403)
                .body("error", equalTo("FORBIDDEN"));
    }

    @Test(description = "An admin token can list admin products")
    public void adminCanListAdminProducts() {
        given()
                .spec(RequestSpecs.authenticated(adminToken))
                .when()
                .get("/admin/products")
                .then()
                .statusCode(200)
                .body("items", notNullValue());
    }

    @Test(description = "A customer token is rejected with 403 when creating a product")
    public void customerCannotCreateProduct() {
        AdminProductRequest payload = new AdminProductRequest(
                "Should not be created", "desc", "brand", new BigDecimal("9.99"),
                null, "https://picsum.photos/seed/blocked/400/400", 10, categoryId);

        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(payload)
                .when()
                .post("/admin/products")
                .then()
                .statusCode(403);
    }

    @Test(description = "An admin token can create, update and deactivate a product end-to-end")
    public void adminCanManageProductLifecycle() {
        AdminProductRequest createPayload = new AdminProductRequest(
                "RestAssured Created Product", "Created via API automation", "QA Labs",
                new BigDecimal("29.99"), null, "https://picsum.photos/seed/restassured/400/400", 50, categoryId);

        Response created = given()
                .spec(RequestSpecs.authenticated(adminToken))
                .body(createPayload)
                .when()
                .post("/admin/products")
                .then()
                .statusCode(201)
                .body("product.title", equalTo("RestAssured Created Product"))
                .extract().response();

        String productId = created.jsonPath().getString("product.id");

        given()
                .spec(RequestSpecs.authenticated(adminToken))
                .pathParam("id", productId)
                .body("{\"price\": 24.99, \"stock\": 40}")
                .when()
                .patch("/admin/products/{id}")
                .then()
                .statusCode(200)
                .body("product.price", equalTo("24.99"));

        given()
                .spec(RequestSpecs.authenticated(adminToken))
                .pathParam("id", productId)
                .when()
                .delete("/admin/products/{id}")
                .then()
                .statusCode(204);
    }

    @Test(description = "A customer token is rejected with 403 when updating an order status")
    public void customerCannotUpdateOrderStatus() {
        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .pathParam("id", "any-id-since-role-check-runs-first")
                .body("{\"status\": \"SHIPPED\"}")
                .when()
                .patch("/admin/orders/{id}/status")
                .then()
                .statusCode(403);
    }

    @Test(description = "Requests to admin endpoints with no token at all return 401, not 403")
    public void unauthenticatedRequestToAdminEndpointReturns401() {
        given()
                .spec(RequestSpecs.base())
                .when()
                .get("/admin/products")
                .then()
                .statusCode(401)
                .body("error", equalTo("UNAUTHENTICATED"));
    }
}
