package com.shopnova.cart.controller;

import com.shopnova.cart.security.AuthPrincipal;
import com.shopnova.cart.service.CartManagementService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartManagementService service;

    public CartController(CartManagementService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("service", "cart-service", "status", "UP");
    }

    @GetMapping
    public Map<String, Object> getCart(@AuthenticationPrincipal AuthPrincipal principal) {
        return service.getCartSummary(principal.getUserId());
    }

    @PostMapping("/items")
    public Map<String, Object> addItem(@AuthenticationPrincipal AuthPrincipal principal,
                                       @RequestBody Map<String, Object> body) {
        Long productId = ((Number) body.get("productId")).longValue();
        int quantity = body.containsKey("quantity") ? ((Number) body.get("quantity")).intValue() : 1;
        return service.addItem(principal.getUserId(), productId, quantity);
    }

    @PutMapping("/items/{productId}")
    public Map<String, Object> updateQuantity(@AuthenticationPrincipal AuthPrincipal principal,
                                              @PathVariable Long productId,
                                              @RequestBody Map<String, Object> body) {
        int quantity = ((Number) body.get("quantity")).intValue();
        return service.updateQuantity(principal.getUserId(), productId, quantity);
    }

    @DeleteMapping("/items/{productId}")
    public Map<String, Object> removeItem(@AuthenticationPrincipal AuthPrincipal principal,
                                          @PathVariable Long productId) {
        return service.removeItem(principal.getUserId(), productId);
    }

    @DeleteMapping("/clear")
    public Map<String, String> clearCart(@AuthenticationPrincipal AuthPrincipal principal) {
        service.clearCart(principal.getUserId());
        return Map.of("message", "Cart cleared successfully");
    }
}
