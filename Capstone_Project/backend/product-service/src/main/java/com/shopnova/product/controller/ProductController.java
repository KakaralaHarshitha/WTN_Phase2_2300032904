package com.shopnova.product.controller;

import com.shopnova.product.dto.*;
import com.shopnova.product.model.Category;
import com.shopnova.product.security.AuthPrincipal;
import com.shopnova.product.service.ProductCatalogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductCatalogService service;

    public ProductController(ProductCatalogService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("service", "product-service", "status", "UP");
    }

    @GetMapping
    public Map<String, Object> searchProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "featured") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.searchProducts(search, category, categoryId, minPrice, maxPrice, sort, page, size);
    }

    @GetMapping("/all")
    public List<ProductDto> getAllProducts() {
        return service.getAllProducts();
    }

    @GetMapping("/featured")
    public List<ProductDto> getFeaturedProducts() {
        return service.getFeaturedProducts();
    }

    @GetMapping("/categories")
    public List<Category> getCategories() {
        return service.getAllCategories();
    }

    @GetMapping("/admin/stats")
    public Map<String, Object> getAdminStats() {
        return service.getAdminStats();
    }

    @GetMapping("/{id}")
    public ProductDto getProductById(@PathVariable Long id) {
        return service.getProductById(id);
    }

    @PostMapping
    public ResponseEntity<ProductDto> createProduct(@Valid @RequestBody ProductRequest request,
                                                    @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String token = (authHeader != null && authHeader.startsWith("Bearer ")) ? authHeader.substring(7).trim() : null;
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createProduct(request, token));
    }

    @PutMapping("/{id}")
    public ProductDto updateProduct(@PathVariable Long id,
                                    @Valid @RequestBody ProductRequest request,
                                    @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String token = (authHeader != null && authHeader.startsWith("Bearer ")) ? authHeader.substring(7).trim() : null;
        return service.updateProduct(id, request, token);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> deleteProduct(@PathVariable Long id) {
        service.deleteProduct(id);
        return Map.of("message", "Product deleted successfully");
    }

    @GetMapping("/{id}/reviews")
    public List<ReviewDto> getReviews(@PathVariable Long id) {
        return service.getReviews(id);
    }

    @PostMapping("/{id}/reviews")
    public ResponseEntity<ReviewDto> addReview(@PathVariable Long id,
                                               @AuthenticationPrincipal AuthPrincipal principal,
                                               @Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.addReview(id, principal.getUserId(), principal.getName(), request));
    }
}
