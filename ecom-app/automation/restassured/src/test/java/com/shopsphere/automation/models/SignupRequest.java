package com.shopsphere.automation.models;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
public class SignupRequest {
	
	 private String email;
    private String password;
    private String firstName;
    private String lastName;
	
//	public SignupRequest(String string, String string2, String string3, String string4){
//  this.email=email;
//  this.password= password;
//  this.firstName= firstName;
//  this.lastName= lastName;
//	}

//	public Object getEmail() {
//		// TODO Auto-generated method stub
//		return this.email;
//	}

	
}
