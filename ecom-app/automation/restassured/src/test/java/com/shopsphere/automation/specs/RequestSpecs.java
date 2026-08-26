package com.shopsphere.automation.specs;

import com.shopsphere.automation.utils.ConfigReader;
import io.restassured.builder.RequestSpecBuilder;
import io.restassured.builder.ResponseSpecBuilder;
import io.restassured.filter.log.LogDetail;
import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;
import io.restassured.specification.ResponseSpecification;

/**
 * Reusable request/response specifications. Every test class builds its
 * requests on top of {@link #base()} (or {@link #authenticated(String)})
 * instead of repeating base URI / headers / logging config everywhere.
 */
public final class RequestSpecs {

    private RequestSpecs() {
    }

    public static RequestSpecification base() {
        return new RequestSpecBuilder()
                .setBaseUri(ConfigReader.baseUrl())
                .setContentType(ContentType.JSON)
                .setAccept(ContentType.JSON)
                .log(LogDetail.METHOD)
                .build();
    }

    public static RequestSpecification authenticated(String bearerToken) {
        return new RequestSpecBuilder()
                .addRequestSpecification(base())
                .addHeader("Authorization", "Bearer " + bearerToken)
                .build();
    }

    public static ResponseSpecification expectStatus(int statusCode) {
        return new ResponseSpecBuilder()
                .expectStatusCode(statusCode)
                .log(LogDetail.STATUS)
                .build();
    }
}
