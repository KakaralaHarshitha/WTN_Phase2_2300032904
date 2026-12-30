package com.shopnova.product.dto;

import com.shopnova.product.model.Product;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ProductDto {
    private Long id;
    private String name;
    private String brand;
    private String description;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private String sku;
    private String imageUrl;
    private Long categoryId;
    private String categoryName;
    private String categorySlug;
    private BigDecimal rating;
    private Integer reviewCount;
    private Boolean featured;
    private Boolean active;
    private Integer stockQuantity;
    private LocalDateTime createdAt;

    public static ProductDto fromEntity(Product p, Integer stockQuantity) {
        ProductDto d = new ProductDto();
        d.id = p.getId();
        d.name = p.getName();
        d.brand = p.getBrand();
        d.description = p.getDescription();
        d.price = p.getPrice();
        d.originalPrice = p.getOriginalPrice();
        d.sku = p.getSku();
        d.imageUrl = p.getImageUrl();
        if (p.getCategory() != null) {
            d.categoryId = p.getCategory().getId();
            d.categoryName = p.getCategory().getName();
            d.categorySlug = p.getCategory().getSlug();
        }
        d.rating = p.getRating();
        d.reviewCount = p.getReviewCount();
        d.featured = p.getFeatured();
        d.active = p.getActive();
        d.stockQuantity = stockQuantity;
        d.createdAt = p.getCreatedAt();
        return d;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getBrand() { return brand; }
    public String getDescription() { return description; }
    public BigDecimal getPrice() { return price; }
    public BigDecimal getOriginalPrice() { return originalPrice; }
    public String getSku() { return sku; }
    public String getImageUrl() { return imageUrl; }
    public Long getCategoryId() { return categoryId; }
    public String getCategoryName() { return categoryName; }
    public String getCategorySlug() { return categorySlug; }
    public BigDecimal getRating() { return rating; }
    public Integer getReviewCount() { return reviewCount; }
    public Boolean getFeatured() { return featured; }
    public Boolean getActive() { return active; }
    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
