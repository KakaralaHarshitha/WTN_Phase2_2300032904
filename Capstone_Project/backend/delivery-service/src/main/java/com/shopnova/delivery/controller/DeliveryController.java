package com.shopnova.delivery.controller;

import com.shopnova.delivery.model.Delivery;
import com.shopnova.delivery.security.AuthPrincipal;
import com.shopnova.delivery.service.DeliveryTrackingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {

    private final DeliveryTrackingService service;

    public DeliveryController(DeliveryTrackingService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("service", "delivery-service", "status", "UP");
    }

    @PostMapping
    public ResponseEntity<Delivery> create(@AuthenticationPrincipal AuthPrincipal principal,
                                           @RequestBody Map<String, Object> req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createDelivery(principal.getUserId(), req));
    }

    @GetMapping("/order/{orderNumber}")
    public Delivery byOrder(@PathVariable String orderNumber) {
        return service.getByOrderNumber(orderNumber);
    }

    @GetMapping("/track/{trackingNumber}")
    public Delivery byTracking(@PathVariable String trackingNumber) {
        return service.getByTrackingNumber(trackingNumber);
    }

    @GetMapping("/my-deliveries")
    public List<Delivery> myDeliveries(@AuthenticationPrincipal AuthPrincipal principal) {
        return service.getMyDeliveries(principal.getUserId());
    }

    @GetMapping("/admin/all")
    public List<Delivery> allDeliveries() {
        return service.getAllDeliveries();
    }

    @PutMapping("/order/{orderNumber}/status")
    public Delivery updateStatus(@PathVariable String orderNumber,
                                 @RequestBody Map<String, String> req,
                                 @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String token = (authHeader != null && authHeader.startsWith("Bearer ")) ? authHeader.substring(7).trim() : null;
        return service.updateStatus(orderNumber, req.get("status"), req.get("location"), req.get("note"), token);
    }
}
