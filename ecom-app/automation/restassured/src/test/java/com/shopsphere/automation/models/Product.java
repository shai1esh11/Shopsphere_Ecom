package com.shopsphere.automation.models;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
public class Product {
    private String id;
    private String title;
    private String slug;
    private String description;
    private String brand;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private String imageUrl;
    private List<String> images;
    private Integer stock;
    private BigDecimal rating;
    private Integer reviewCount;
    private String categoryId;
    private Boolean isActive;
}
