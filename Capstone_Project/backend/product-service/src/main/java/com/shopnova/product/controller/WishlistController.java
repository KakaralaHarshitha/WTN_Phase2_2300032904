package com.shopnova.product.controller;

import com.shopnova.product.dto.ProductDto;
import com.shopnova.product.security.AuthPrincipal;
import com.shopnova.product.service.ProductCatalogService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final ProductCatalogService service;

    public WishlistController(ProductCatalogService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProductDto> getWishlist(@AuthenticationPrincipal AuthPrincipal principal) {
        return service.getWishlist(principal.getUserId());
    }

    @PostMapping("/items")
    public List<ProductDto> addItem(@AuthenticationPrincipal AuthPrincipal principal,
                                    @RequestBody Map<String, Long> body) {
        Long productId = body.get("productId");
        if (productId == null) throw new IllegalArgumentException("productId is required");
        return service.addToWishlist(principal.getUserId(), productId);
    }

    @DeleteMapping("/items/{productId}")
    public List<ProductDto> removeItem(@AuthenticationPrincipal AuthPrincipal principal,
                                       @PathVariable Long productId) {
        return service.removeFromWishlist(principal.getUserId(), productId);
    }
}
