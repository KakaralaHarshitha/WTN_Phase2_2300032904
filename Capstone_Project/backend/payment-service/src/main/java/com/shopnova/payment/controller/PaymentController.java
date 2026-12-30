package com.shopnova.payment.controller;

import com.shopnova.payment.model.Payment;
import com.shopnova.payment.security.AuthPrincipal;
import com.shopnova.payment.service.PaymentGatewayService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentGatewayService service;

    public PaymentController(PaymentGatewayService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("service", "payment-service", "status", "UP");
    }

    @PostMapping("/process")
    public Payment process(@AuthenticationPrincipal AuthPrincipal principal,
                           @RequestBody Map<String, Object> req) {
        return service.processPayment(principal.getUserId(), req);
    }

    @GetMapping("/order/{orderNumber}")
    public Payment getByOrder(@PathVariable String orderNumber) {
        return service.getByOrderNumber(orderNumber);
    }

    @GetMapping("/my-payments")
    public List<Payment> myPayments(@AuthenticationPrincipal AuthPrincipal principal) {
        return service.getMyPayments(principal.getUserId());
    }

    @PostMapping("/{transactionId}/refund")
    public Payment refund(@PathVariable String transactionId,
                          @RequestBody(required = false) Map<String, String> req) {
        return service.refund(transactionId, req != null ? req.get("reason") : null);
    }

    @GetMapping("/admin/all")
    public List<Payment> allPayments() {
        return service.getAllPayments();
    }

    @GetMapping("/admin/stats")
    public Map<String, Object> stats() {
        return service.getAdminStats();
    }
}
