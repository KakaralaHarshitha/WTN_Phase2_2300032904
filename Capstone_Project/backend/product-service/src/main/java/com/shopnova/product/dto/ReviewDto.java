package com.shopnova.product.dto;

import com.shopnova.product.model.Review;
import java.time.LocalDateTime;

public class ReviewDto {
    private Long id;
    private Long productId;
    private Long userId;
    private String userName;
    private String orderNumber;
    private Integer rating;
    private String title;
    private String comment;
    private Boolean verifiedPurchase;
    private LocalDateTime createdAt;

    public static ReviewDto fromEntity(Review r) {
        ReviewDto d = new ReviewDto();
        d.id = r.getId();
        d.productId = r.getProduct().getId();
        d.userId = r.getUserId();
        d.userName = r.getUserName();
        d.orderNumber = r.getOrderNumber();
        d.rating = r.getRating();
        d.title = r.getTitle();
        d.comment = r.getComment();
        d.verifiedPurchase = r.getVerifiedPurchase();
        d.createdAt = r.getCreatedAt();
        return d;
    }

    public Long getId() { return id; }
    public Long getProductId() { return productId; }
    public Long getUserId() { return userId; }
    public String getUserName() { return userName; }
    public String getOrderNumber() { return orderNumber; }
    public Integer getRating() { return rating; }
    public String getTitle() { return title; }
    public String getComment() { return comment; }
    public Boolean getVerifiedPurchase() { return verifiedPurchase; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
