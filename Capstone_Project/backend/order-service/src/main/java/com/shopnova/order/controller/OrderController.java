package com.shopnova.order.controller;

import com.shopnova.order.model.Order;
import com.shopnova.order.security.AuthPrincipal;
import com.shopnova.order.service.OrderProcessingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderProcessingService service;

    public OrderController(OrderProcessingService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("service", "order-service", "status", "UP");
    }

    @PostMapping("/checkout")
    public ResponseEntity<Map<String, Object>> checkout(
            @AuthenticationPrincipal AuthPrincipal principal,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, Object> req) {
        String token = (authHeader != null && authHeader.startsWith("Bearer ")) ? authHeader.substring(7).trim() : null;
        Map<String, Object> result = service.checkout(principal, token, req);
        boolean success = Boolean.TRUE.equals(result.get("success"));
        return success ? ResponseEntity.ok(result) : ResponseEntity.status(402).body(result);
    }

    @GetMapping("/my-orders")
    public List<Order> myOrders(@AuthenticationPrincipal AuthPrincipal principal) {
        return service.getMyOrders(principal.getUserId());
    }

    @GetMapping("/admin/all")
    public List<Order> allOrders() {
        return service.getAllOrders();
    }

    @GetMapping("/admin/stats")
    public Map<String, Object> stats() {
        return service.getAdminStats();
    }

    @GetMapping("/{orderId}")
    public Order getById(@PathVariable Long orderId, @AuthenticationPrincipal AuthPrincipal principal) {
        return service.getOrderById(orderId, principal);
    }

    @GetMapping("/number/{orderNumber}")
    public Order getByNumber(@PathVariable String orderNumber, @AuthenticationPrincipal AuthPrincipal principal) {
        return service.getOrderByNumber(orderNumber, principal);
    }

    @PutMapping("/{orderId}/status")
    public Order updateStatus(@PathVariable Long orderId, @RequestBody Map<String, String> req) {
        return service.updateStatusByOrderId(orderId, req.get("status"));
    }

    @PutMapping("/number/{orderNumber}/status")
    public Order updateStatusByNumber(@PathVariable String orderNumber, @RequestBody Map<String, String> req) {
        return service.updateStatusByOrderNumber(orderNumber, req.get("status"));
    }
}
