package com.shopsphere.automation.tests;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.emptyString;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.notNullValue;

import org.testng.annotations.Test;

import com.shopsphere.automation.base.BaseTest;
import com.shopsphere.automation.models.AuthResponse;
import com.shopsphere.automation.models.LoginRequest;
import com.shopsphere.automation.models.SignupRequest;
import com.shopsphere.automation.specs.RequestSpecs;
import com.shopsphere.automation.utils.ConfigReader;
import com.shopsphere.automation.utils.TestDataGenerator;



public class AuthTests extends BaseTest {

	
	


	
    @Test(description = "A new user can sign up and immediately receives usable auth tokens")
   
    public void signupCreatesAccountAndReturnsTokens() {
    	
        SignupRequest payload = new SignupRequest(
                TestDataGenerator.uniqueEmail(), "Password123!", "Auto", "Mated");

        AuthResponse response = given()
                .spec(RequestSpecs.base())
                .body(payload)
                .when()
                .post("/auth/signup")
                .then()
                .statusCode(201)
                .body("user.email", equalTo(payload.getEmail()))
                .body("accessToken", notNullValue())
                .body("refreshToken", notNullValue())
                .extract().as(AuthResponse.class);

        // The returned access token should work immediately against a protected route.
        given()
                .spec(RequestSpecs.authenticated(response.getAccessToken()))
                .when()
                .get("/auth/me")
                .then()
                .statusCode(200)
                .body("user.email", equalTo(payload.getEmail()));
    }

    @Test(description = "Signing up with an email that already exists returns 409")
    public void signupWithDuplicateEmailFails() {
        SignupRequest payload = new SignupRequest(
                ConfigReader.customerEmail(), "Password123!", "Dup", "Licate");

        given()
                .spec(RequestSpecs.base())
                .body(payload)
                .when()
                .post("/auth/signup")
                .then()
                .statusCode(409)
                .body("error", equalTo("EMAIL_TAKEN"));
    }

    @Test(description = "Logging in with valid seeded credentials returns 200 and tokens")
    public void loginWithValidCredentialsSucceeds() {
        given()
                .spec(RequestSpecs.base())
                .body(new LoginRequest(ConfigReader.customerEmail(), ConfigReader.customerPassword()))
                .when()
                .post("/auth/login")
                .then()
                .statusCode(200)
                .body("user.role", equalTo("CUSTOMER"))
                .body("accessToken", not(emptyString()));
    }

    @Test(description = "Logging in with a wrong password returns 401 with a clear error code")
    public void loginWithInvalidPasswordFails() {
        given()
                .spec(RequestSpecs.base())
                .body(new LoginRequest(ConfigReader.customerEmail(), "not-the-real-password"))
                .when()
                .post("/auth/login")
                .then()
                .statusCode(401)
                .body("error", equalTo("INVALID_CREDENTIALS"));
    }

    @Test(description = "Calling a protected route without a bearer token returns 401")
    public void protectedRouteWithoutTokenReturns401() {
        given()
                .spec(RequestSpecs.base())
                .when()
                .get("/auth/me")
                .then()
                .statusCode(401)
                .body("error", equalTo("UNAUTHENTICATED"));
    }

    @Test(description = "Calling a protected route with a garbage token returns 401")
    public void protectedRouteWithInvalidTokenReturns401() {
        given()
                .spec(RequestSpecs.authenticated("not-a-real-jwt"))
                .when()
                .get("/auth/me")
                .then()
                .statusCode(401);
    }
    
    
}
