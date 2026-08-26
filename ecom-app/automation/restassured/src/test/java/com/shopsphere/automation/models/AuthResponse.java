package com.shopsphere.automation.models;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class AuthResponse {
    private User user;
    private String accessToken;
    private String refreshToken;
//	public String getAccessToken() {
//		// TODO Auto-generated method stub
//		System.out.println("Generated Token "+this.accessToken);
//		return this.accessToken;
//	}
//	public User getUser() {
//		// TODO Auto-generated method stub
//		return this.user;
//	}
}
