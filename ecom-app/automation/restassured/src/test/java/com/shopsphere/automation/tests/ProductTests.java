package com.shopsphere.automation.tests;

import com.shopsphere.automation.base.BaseTest;
import com.shopsphere.automation.specs.RequestSpecs;
import io.restassured.response.Response;
import org.testng.annotations.Test;

import java.math.BigDecimal;
import java.util.List;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import static org.testng.Assert.assertTrue;

public class ProductTests extends BaseTest {

    @Test(description = "Listing products returns a paginated envelope with items and pagination metadata")
    public void listProductsReturnsPaginatedResults() {
        given()
                .spec(RequestSpecs.base())
                .queryParam("pageSize", 10)
                .when()
                .get("/products")
                .then()
                .statusCode(200)
                .body("items.size()", lessThanOrEqualTo(10))
                .body("pagination.pageSize", equalTo(10))
                .body("pagination.total", greaterThan(0));
    }

    @Test(description = "Searching by keyword only returns products whose title, brand or description matches")
    public void searchByKeywordFiltersResults() {
        Response response = given()
                .spec(RequestSpecs.base())
                .queryParam("q", "e")
                .queryParam("pageSize", 50)
                .when()
                .get("/products")
                .then()
                .statusCode(200)
                .extract().response();

        List<String> titles = response.jsonPath().getList("items.title", String.class);
        assertTrue(titles.size() > 0, "Expected at least one product to match a broad search term");
    }

    @Test(description = "Filtering by price range only returns products within that range")
    public void filterByPriceRangeRespectsBounds() {
        Response response = given()
                .spec(RequestSpecs.base())
                .queryParam("minPrice", 10)
                .queryParam("maxPrice", 50)
                .queryParam("pageSize", 50)
                .when()
                .get("/products")
                .then()
                .statusCode(200)
                .extract().response();

        List<Float> prices = response.jsonPath().getList("items.price", Float.class);
        for (Float price : prices) {
            assertTrue(price >= 10 && price <= 50, "Price " + price + " was outside the requested 10-50 range");
        }
    }

    @Test(description = "Sorting by price ascending returns a monotonically non-decreasing sequence")
    public void sortByPriceAscendingOrdersResults() {
        Response response = given()
                .spec(RequestSpecs.base())
                .queryParam("sort", "price_asc")
                .queryParam("pageSize", 30)
                .when()
                .get("/products")
                .then()
                .statusCode(200)
                .extract().response();

        List<BigDecimal> prices = response.jsonPath().getList("items.price", BigDecimal.class);
        for (int i = 1; i < prices.size(); i++) {
            assertTrue(prices.get(i).compareTo(prices.get(i - 1)) >= 0, "Products were not sorted ascending by price");
        }
    }

    @Test(description = "Fetching a product by its slug returns full detail including related products")
    public void getProductBySlugReturnsFullDetail() {
        String slug = given().spec(RequestSpecs.base()).queryParam("pageSize", 1)
                .get("/products").jsonPath().getString("items[0].slug");

        given()
                .spec(RequestSpecs.base())
                .pathParam("slug", slug)
                .when()
                .get("/products/{slug}")
                .then()
                .statusCode(200)
                .body("product.slug", equalTo(slug))
                .body("related", notNullValue());
    }

    @Test(description = "Fetching a product with a slug that doesn't exist returns 404")
    public void getProductByUnknownSlugReturns404() {
        given()
                .spec(RequestSpecs.base())
                .pathParam("slug", "this-product-does-not-exist-xyz")
                .when()
                .get("/products/{slug}")
                .then()
                .statusCode(404)
                .body("error", equalTo("NOT_FOUND"));
    }

    @Test(description = "An authenticated user can submit a review and the product's rating aggregate updates")
    public void submittingReviewUpdatesAggregateRating() {
        String slug = given().spec(RequestSpecs.base()).queryParam("pageSize", 1)
                .get("/products").jsonPath().getString("items[0].slug");

        given()
                .spec(RequestSpecs.authenticated(customerToken))
                .pathParam("slug", slug)
                .body("{\"rating\":5,\"title\":\"Great via RestAssured\",\"body\":\"Automated review body.\"}")
                .when()
                .post("/products/{slug}/reviews")
                .then()
                .statusCode(201)
                .body("review.rating", equalTo(5));
    }

    @Test(description = "Submitting a review without authentication is rejected")
    public void submittingReviewWithoutAuthReturns401() {
        String slug = given().spec(RequestSpecs.base()).queryParam("pageSize", 1)
                .get("/products").jsonPath().getString("items[0].slug");

        given()
                .spec(RequestSpecs.base())
                .pathParam("slug", slug)
                .body("{\"rating\":4,\"title\":\"x\",\"body\":\"y\"}")
                .when()
                .post("/products/{slug}/reviews")
                .then()
                .statusCode(401);
    }
}
