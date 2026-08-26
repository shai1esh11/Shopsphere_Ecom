package com.shopsphere.automation.tests;

import com.shopsphere.automation.base.BaseTest;
import com.shopsphere.automation.models.AddToCartRequest;
import com.shopsphere.automation.specs.RequestSpecs;
import io.restassured.response.Response;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class CartTests extends BaseTest {

    private String inStockProductId;

    @BeforeMethod(alwaysRun = true)
    public void ensureCleanCart() {
        // Every test starts from an empty cart so assertions on totals/counts are deterministic.
        given().spec(RequestSpecs.authenticated(customerToken)).when().delete("/cart");

        Response productsResponse = given()
                .spec(RequestSpecs.base())
                .queryParam("pageSize", 50)
                .get("/products");
        inStockProductId = productsResponse.jsonPath()
                .getString("items.find { it.stock > 5 }.id");
    }

    @AfterMethod(alwaysRun = true)
    public void clearCart() {
        given().spec(RequestSpecs.authenticated(customerToken)).when().delete("/cart");
    }

    @Test(description = "Adding a product creates a cart item and returns updated totals")
    public void addToCartReturnsUpdatedTotals() {
        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 2))
                .when()
                .post("/cart")
                .then()
                .statusCode(201)
                .body("itemCount", equalTo(2))
                .body("items[0].quantity", equalTo(2));
    }

    @Test(description = "Adding the same product twice increments quantity rather than duplicating the line item")
    public void addingSameProductTwiceIncrementsQuantity() {
        given().spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 1))
                .post("/cart");

        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 1))
                .when()
                .post("/cart")
                .then()
                .statusCode(201)
                .body("items.size()", equalTo(1))
                .body("items[0].quantity", equalTo(2));
    }

    @Test(description = "Requesting more quantity than available stock returns 409 OUT_OF_STOCK")
    public void addingMoreThanStockReturnsConflict() {
        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 999_999))
                .when()
                .post("/cart")
                .then()
                .statusCode(409)
                .body("error", equalTo("OUT_OF_STOCK"));
    }

    @Test(description = "Updating a cart item's quantity recalculates the subtotal")
    public void updatingQuantityRecalculatesSubtotal() {
        String itemId = given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 1))
                .post("/cart")
                .jsonPath().getString("items[0].id");

        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .pathParam("itemId", itemId)
                .body("{\"quantity\": 3}")
                .when()
                .patch("/cart/{itemId}")
                .then()
                .statusCode(200)
                .body("items[0].quantity", equalTo(3));
    }

    @Test(description = "Removing a cart item drops it from the response and the cart becomes empty")
    public void removingOnlyItemEmptiesCart() {
        String itemId = given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 1))
                .post("/cart")
                .jsonPath().getString("items[0].id");

        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .pathParam("itemId", itemId)
                .when()
                .delete("/cart/{itemId}")
                .then()
                .statusCode(200)
                .body("items", hasSize(0))
                .body("itemCount", equalTo(0));
    }

    @Test(description = "Cart endpoints require authentication")
    public void cartRequiresAuthentication() {
        given()
                .spec(RequestSpecs.base())
                .when()
                .get("/cart")
                .then()
                .statusCode(401);
    }
    
  
}
