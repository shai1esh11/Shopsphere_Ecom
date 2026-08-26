package com.shopsphere.automation.base;

import com.shopsphere.automation.models.AuthResponse;
import com.shopsphere.automation.models.LoginRequest;
import com.shopsphere.automation.specs.RequestSpecs;
import com.shopsphere.automation.utils.ConfigReader;
import io.restassured.RestAssured;
import io.restassured.response.Response;
import org.testng.annotations.BeforeClass;

import static io.restassured.RestAssured.given;

/**
 * Shared setup for every test class: configures the base URI once and
 * exposes ready-to-use bearer tokens for the seeded customer and admin
 * accounts so individual test classes don't each re-implement login.
 */
public abstract class BaseTest {

    protected String customerToken;
    protected String customerId;
    protected String adminToken;

    @BeforeClass(alwaysRun = true)
    public void setUpBaseTest() {
        RestAssured.baseURI = ConfigReader.baseUrl();

        AuthResponse customerAuth = loginAs(ConfigReader.customerEmail(), ConfigReader.customerPassword());
      
        this.customerToken = customerAuth.getAccessToken();
        System.out.println(this.customerToken);
        this.customerId = customerAuth.getUser().getId();

        AuthResponse adminAuth = loginAs(ConfigReader.adminEmail(), ConfigReader.adminPassword());
        this.adminToken = adminAuth.getAccessToken();
    }

    protected AuthResponse loginAs(String email, String password) {
        System.out.println(email+password);

    	
        Response response = given()
                .spec(RequestSpecs.base())
                .body(new LoginRequest(email, password))
                .when()
                .post("/auth/login")
                .then()
                .statusCode(200)
                .extract().response();
        return response.as(AuthResponse.class);
    }

    protected String customerAuthHeader() {
        return "Bearer " + customerToken;
    }

    protected String adminAuthHeader() {
        return "Bearer " + adminToken;
    }
}
