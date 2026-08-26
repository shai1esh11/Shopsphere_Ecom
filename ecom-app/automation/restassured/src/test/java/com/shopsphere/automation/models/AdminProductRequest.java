package com.shopsphere.automation.models;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminProductRequest {

	private String title;
    private String description;
    private String brand;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private String imageUrl;
    private Integer stock;
    private String categoryId;
}
