package com.shopnova.payment.service;

import com.shopnova.payment.model.Payment;
import com.shopnova.payment.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PaymentGatewayService {

    private final PaymentRepository repository;

    public PaymentGatewayService(PaymentRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Payment processPayment(Long userId, Map<String, Object> req) {
        String idempotencyKey = req.get("idempotencyKey") != null ? String.valueOf(req.get("idempotencyKey")).trim() : null;
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<Payment> existing = repository.findByIdempotencyKey(idempotencyKey);
            if (existing.isPresent()) {
                return existing.get();
            }
        }

        String orderNumber = String.valueOf(req.get("orderNumber"));
        BigDecimal amount = new BigDecimal(String.valueOf(req.get("amount")));
        String method = String.valueOf(req.getOrDefault("paymentMethod", "UPI")).toUpperCase();
        if (!Set.of("COD", "UPI", "CARD_MOCK").contains(method)) {
            throw new IllegalArgumentException("Unsupported payment method. Use COD, UPI, or CARD_MOCK.");
        }
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero.");
        }

        boolean simulateFailure = Boolean.TRUE.equals(req.get("simulateFailure"));
        // Never store real card numbers or CVVs — only store a sanitized mock label.
        String mockRef = switch (method) {
            case "UPI" -> sanitizeUpi(req.get("mockUpiId"));
            case "CARD_MOCK" -> "DEMO-CARD-" + sanitizeDemoLabel(req.get("mockCardType"));
            default -> "CASH-ON-DELIVERY";
        };

        Payment p = new Payment();
        p.setTransactionId(generateTransactionId());
        p.setIdempotencyKey((idempotencyKey != null && !idempotencyKey.isBlank()) ? idempotencyKey : null);
        p.setOrderNumber(orderNumber);
        p.setUserId(userId);
        p.setAmount(amount);
        p.setPaymentMethod(method);
        p.setMockReference(mockRef);

        if (simulateFailure && !"COD".equals(method)) {
            p.setStatus("FAILED");
            p.setFailureReason("Simulated payment gateway decline (test failure scenario). No amount was charged.");
        } else if ("COD".equals(method)) {
            p.setStatus("PENDING_COD");
        } else {
            p.setStatus("SUCCESS");
        }
        return repository.save(p);
    }

    public Payment getByOrderNumber(String orderNumber) {
        return repository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found for order: " + orderNumber));
    }

    public List<Payment> getMyPayments(Long userId) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Payment> getAllPayments() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Payment refund(String transactionId, String reason) {
        Payment p = repository.findByTransactionId(transactionId)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found: " + transactionId));
        if ("SUCCESS".equals(p.getStatus())) {
            p.setStatus("REFUNDED");
            p.setFailureReason(reason != null ? reason : "Refunded due to order cancellation/inventory issue.");
            return repository.save(p);
        }
        return p;
    }

    public Map<String, Object> getAdminStats() {
        BigDecimal revenue = repository.sumSuccessfulRevenue();
        return Map.of(
                "totalTransactions", repository.count(),
                "successfulPayments", repository.countByStatus("SUCCESS"),
                "failedPayments", repository.countByStatus("FAILED"),
                "pendingCodPayments", repository.countByStatus("PENDING_COD"),
                "totalRevenue", revenue != null ? revenue : BigDecimal.ZERO
        );
    }

    private String sanitizeUpi(Object raw) {
        if (raw == null) return "demo@shopnova";
        String val = String.valueOf(raw).trim();
        return val.isEmpty() ? "demo@shopnova" : val.substring(0, Math.min(val.length(), 60));
    }

    private String sanitizeDemoLabel(Object raw) {
        if (raw == null) return "VISA-TEST";
        String val = String.valueOf(raw).trim().toUpperCase().replaceAll("[^A-Z0-9-]", "");
        return val.isEmpty() ? "VISA-TEST" : val.substring(0, Math.min(val.length(), 20));
    }

    private String generateTransactionId() {
        String date = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String rand = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "TXN-" + date + "-" + rand;
    }
}
