package com.shopsphere.automation.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.Data;
import lombok.NoArgsConstructor;

@JsonIgnoreProperties(ignoreUnknown = true)

@Data
@NoArgsConstructor
public class User {
    private String id;
    private String email;
    private String firstName;
    private String lastName;
    private String role;
    
    
    
    
    
}
