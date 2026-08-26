package com.shopsphere.automation.models;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {
//    public LoginRequest(String customerEmail, String string) {
//		// TODO Auto-generated constructor stub
//    	
//    	this.email=customerEmail;
//    	this.password=password;
//	}
	private String email;
    private String password;
    
   }
