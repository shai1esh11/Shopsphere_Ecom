package com.shopsphere.automation.tests;

import com.shopsphere.automation.base.BaseTest;
import com.shopsphere.automation.models.AddToCartRequest;
import com.shopsphere.automation.models.AddressRequest;
import com.shopsphere.automation.models.CreateOrderRequest;
import com.shopsphere.automation.specs.RequestSpecs;
import io.restassured.response.Response;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.math.BigDecimal;
import java.math.RoundingMode;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class OrderTests extends BaseTest {

    private String inStockProductId;
    private BigDecimal productPrice;
    private String addressId;

    @BeforeMethod(alwaysRun = true)
    public void setUpOrderPrerequisites() {
        given().spec(RequestSpecs.authenticated(customerToken)).when().delete("/cart");

        Response productsResponse = given()
                .spec(RequestSpecs.base())
                .queryParam("pageSize", 50)
                .get("/products");
        inStockProductId = productsResponse.jsonPath().getString("items.find { it.stock > 5 }.id");
        productPrice = new BigDecimal(productsResponse.jsonPath().getString("items.find { it.stock > 5 }.price"));

        AddressRequest address = new AddressRequest(
                "Automation Test", "500 Automation Ave", null, "Springfield", "IL", "62701", "USA", true);
        addressId = given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(address)
                .post("/addresses")
                .jsonPath().getString("address.id");
    }

    @Test(description = "Placing an order with items in the cart succeeds, and the cart is emptied afterward")
    public void placingOrderSucceedsAndClearsCart() {
        given().spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 2))
                .post("/cart");

        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new CreateOrderRequest(addressId, "4242"))
                .when()
                .post("/orders")
                .then()
                .statusCode(201)
                .body("order.status", equalTo("PAID"))
                .body("order.items", hasSize(1))
                .body("order.orderNumber", notNullValue());

        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .when()
                .get("/cart")
                .then()
                .statusCode(200)
                .body("itemCount", equalTo(0));
    }

    @Test(description = "Order total equals subtotal + 8% tax + shipping, matching the pricing rules in the backend")
    public void orderTotalMatchesPricingFormula() {
        given().spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 1))
                .post("/cart");

        Response order = given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new CreateOrderRequest(addressId, "4242"))
                .post("/orders");

        BigDecimal subtotal = new BigDecimal(order.jsonPath().getString("order.subtotal"));
        BigDecimal tax = new BigDecimal(order.jsonPath().getString("order.tax"));
        BigDecimal shipping = new BigDecimal(order.jsonPath().getString("order.shipping"));
        BigDecimal total = new BigDecimal(order.jsonPath().getString("order.total"));

        BigDecimal expectedTax = subtotal.multiply(new BigDecimal("0.08")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal expectedTotal = subtotal.add(expectedTax).add(shipping).setScale(2, RoundingMode.HALF_UP);

        org.testng.Assert.assertEquals(tax.setScale(2, RoundingMode.HALF_UP), expectedTax);
        org.testng.Assert.assertEquals(total.setScale(2, RoundingMode.HALF_UP), expectedTotal);
    }

    @Test(description = "Placing an order with an empty cart is rejected with 400 EMPTY_CART")
    public void placingOrderWithEmptyCartFails() {
        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new CreateOrderRequest(addressId, "4242"))
                .when()
                .post("/orders")
                .then()
                .statusCode(400)
                .body("error", equalTo("EMPTY_CART"));
    }

    @Test(description = "A placed order shows up in the customer's order history")
    public void placedOrderAppearsInOrderHistory() {
        given().spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 1))
                .post("/cart");
        String orderId = given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new CreateOrderRequest(addressId, "4242"))
                .post("/orders")
                .jsonPath().getString("order.id");

        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .when()
                .get("/orders")
                .then()
                .statusCode(200)
                .body("orders.id", hasItem(orderId));
    }

    @Test(description = "A customer cannot fetch another customer's order by id")
    public void customerCannotAccessAnotherUsersOrder() {
        given().spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 1))
                .post("/cart");
        String orderId = given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new CreateOrderRequest(addressId, "4242"))
                .post("/orders")
                .jsonPath().getString("order.id");

        // Sign up a brand-new, unrelated customer and confirm they get a 404 (not 403 — the
        // API doesn't leak the order's existence to non-owners), rather than reusing admin,
        // whose role legitimately bypasses the ownership check.
        String otherCustomerToken = given()
                .spec(RequestSpecs.base())
                .body(new com.shopsphere.automation.models.SignupRequest(
                        com.shopsphere.automation.utils.TestDataGenerator.uniqueEmail(),
                        "Password123!", "Other", "Customer"))
                .post("/auth/signup")
                .jsonPath().getString("accessToken");

        given()
                .spec(RequestSpecs.authenticated(otherCustomerToken))
                .pathParam("id", orderId)
                .when()
                .get("/orders/{id}")
                .then()
                .statusCode(404);
    }

    @Test(description = "An admin can view any customer's order by id")
    public void adminCanAccessAnyOrder() {
        given().spec(RequestSpecs.authenticated(customerToken))
                .body(new AddToCartRequest(inStockProductId, 1))
                .post("/cart");
        String orderId = given()
                .spec(RequestSpecs.authenticated(customerToken))
                .body(new CreateOrderRequest(addressId, "4242"))
                .post("/orders")
                .jsonPath().getString("order.id");

        given()
                .spec(RequestSpecs.authenticated(adminToken))
                .pathParam("id", orderId)
                .when()
                .get("/orders/{id}")
                .then()
                .statusCode(200)
                .body("order.id", equalTo(orderId));
    }
}
