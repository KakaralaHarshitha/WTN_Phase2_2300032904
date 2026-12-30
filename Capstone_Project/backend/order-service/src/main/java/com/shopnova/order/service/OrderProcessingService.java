package com.shopnova.order.service;

import com.shopnova.order.model.Order;
import com.shopnova.order.model.OrderItem;
import com.shopnova.order.repository.OrderRepository;
import com.shopnova.order.security.AuthPrincipal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class OrderProcessingService {

    private final OrderRepository orderRepository;
    private final RestTemplate restTemplate;

    @Value("${services.cart.url}")
    private String cartServiceUrl;

    @Value("${services.product.url}")
    private String productServiceUrl;

    @Value("${services.payment.url}")
    private String paymentServiceUrl;

    @Value("${services.inventory.url}")
    private String inventoryServiceUrl;

    @Value("${services.delivery.url}")
    private String deliveryServiceUrl;

    public OrderProcessingService(OrderRepository orderRepository, RestTemplate restTemplate) {
        this.orderRepository = orderRepository;
        this.restTemplate = restTemplate;
    }

    @Transactional
    @SuppressWarnings("unchecked")
    public Map<String, Object> checkout(AuthPrincipal principal, String bearerToken, Map<String, Object> req) {
        // 1. Idempotency check to prevent duplicate orders on repeated requests
        String idempotencyKey = req.get("idempotencyKey") != null ? String.valueOf(req.get("idempotencyKey")).trim() : null;
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<Order> existingOrder = orderRepository.findByIdempotencyKey(idempotencyKey);
            if (existingOrder.isPresent()) {
                Order ex = existingOrder.get();
                boolean ok = !"PAYMENT_FAILED".equals(ex.getStatus());
                return Map.of(
                        "success", ok,
                        "duplicatePrevented", true,
                        "message", ok ? "Order already placed (duplicate request prevented)." : ex.getFailureReason(),
                        "order", ex
                );
            }
        }

        // 2. Validate shipping fields
        String shippingName = requiredString(req, "shippingName", "Full name is required");
        String shippingPhone = requiredString(req, "shippingPhone", "Phone number is required");
        String shippingAddress = requiredString(req, "shippingAddress", "Delivery address is required");
        String shippingCity = requiredString(req, "shippingCity", "City is required");
        String shippingState = requiredString(req, "shippingState", "State is required");
        String shippingPincode = requiredString(req, "shippingPincode", "Pincode is required");
        String paymentMethod = String.valueOf(req.getOrDefault("paymentMethod", "UPI")).toUpperCase();
        boolean simulateFailure = Boolean.TRUE.equals(req.get("simulateFailure"));

        // 3. Load cart from CartService
        HttpHeaders authHeaders = createAuthHeaders(bearerToken);
        Map<String, Object> cart = restTemplate.exchange(
                cartServiceUrl + "/api/cart", HttpMethod.GET, new HttpEntity<>(authHeaders), Map.class).getBody();
        List<Map<String, Object>> cartItems = cart != null ? (List<Map<String, Object>>) cart.get("items") : List.of();
        if (cartItems == null || cartItems.isEmpty()) {
            throw new IllegalArgumentException("Your shopping cart is empty. Please add products before checkout.");
        }

        // 4. Build inventory check payload & verify stock availability BEFORE charging
        List<Map<String, Object>> stockItems = new ArrayList<>();
        for (Map<String, Object> item : cartItems) {
            stockItems.add(Map.of(
                    "productId", ((Number) item.get("productId")).longValue(),
                    "quantity", ((Number) item.get("quantity")).intValue()
            ));
        }

        Map<String, Object> stockCheck = restTemplate.postForObject(
                inventoryServiceUrl + "/api/inventory/check", stockItems, Map.class);
        if (stockCheck != null && Boolean.FALSE.equals(stockCheck.get("available"))) {
            List<Map<String, Object>> unavail = (List<Map<String, Object>>) stockCheck.get("unavailableItems");
            String reason = (unavail != null && !unavail.isEmpty())
                    ? String.valueOf(unavail.get(0).get("reason"))
                    : "One or more items are out of stock.";
            throw new IllegalStateException(reason);
        }

        // 5. Compute authoritative totals from CartService summary (server-side)
        BigDecimal subtotal = toDecimal(cart.get("subtotal"));
        BigDecimal discount = toDecimal(cart.get("discount"));
        BigDecimal deliveryFee = toDecimal(cart.get("deliveryFee"));
        BigDecimal tax = toDecimal(cart.get("tax"));
        BigDecimal totalAmount = toDecimal(cart.get("total"));

        String orderNumber = generateOrderNumber();

        // 6. Create Order object
        Order order = new Order();
        order.setOrderNumber(orderNumber);
        order.setIdempotencyKey((idempotencyKey != null && !idempotencyKey.isBlank()) ? idempotencyKey : null);
        order.setUserId(principal.getUserId());
        order.setCustomerName(principal.getName());
        order.setCustomerEmail(principal.getEmail());
        order.setSubtotal(subtotal);
        order.setDiscount(discount);
        order.setDeliveryFee(deliveryFee);
        order.setTax(tax);
        order.setTotalAmount(totalAmount);
        order.setStatus("PENDING_PAYMENT");
        order.setPaymentMethod(paymentMethod);
        order.setShippingName(shippingName);
        order.setShippingPhone(shippingPhone);
        order.setShippingAddress(shippingAddress);
        order.setShippingCity(shippingCity);
        order.setShippingState(shippingState);
        order.setShippingPincode(shippingPincode);

        for (Map<String, Object> ci : cartItems) {
            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProductId(((Number) ci.get("productId")).longValue());
            oi.setProductName(String.valueOf(ci.get("productName")));
            oi.setProductImage(String.valueOf(ci.getOrDefault("productImage", "")));
            oi.setCategoryName(String.valueOf(ci.getOrDefault("categoryName", "")));
            BigDecimal unitPrice = toDecimal(ci.get("unitPrice"));
            int qty = ((Number) ci.get("quantity")).intValue();
            oi.setUnitPrice(unitPrice);
            oi.setQuantity(qty);
            oi.setLineTotal(unitPrice.multiply(BigDecimal.valueOf(qty)).setScale(2, RoundingMode.HALF_UP));
            order.getItems().add(oi);
        }

        // 7. Call PaymentService (simulated payment gateway)
        Map<String, Object> payReq = new HashMap<>();
        payReq.put("orderNumber", orderNumber);
        payReq.put("amount", totalAmount);
        payReq.put("paymentMethod", paymentMethod);
        payReq.put("simulateFailure", simulateFailure);
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            payReq.put("idempotencyKey", "PAY-" + idempotencyKey);
        }
        if (req.containsKey("mockUpiId")) payReq.put("mockUpiId", req.get("mockUpiId"));
        if (req.containsKey("mockCardType")) payReq.put("mockCardType", req.get("mockCardType"));

        Map<String, Object> paymentRes = restTemplate.postForObject(
                paymentServiceUrl + "/api/payments/process",
                new HttpEntity<>(payReq, authHeaders), Map.class);

        String payStatus = paymentRes != null ? String.valueOf(paymentRes.get("status")) : "FAILED";
        String txnId = paymentRes != null ? String.valueOf(paymentRes.get("transactionId")) : null;
        order.setPaymentStatus(payStatus);
        order.setPaymentTransactionId(txnId);

        // 8. If payment FAILED -> do NOT reduce inventory, do NOT clear cart!
        if ("FAILED".equals(payStatus)) {
            String reason = paymentRes != null && paymentRes.get("failureReason") != null
                    ? String.valueOf(paymentRes.get("failureReason"))
                    : "Payment declined by simulated payment gateway.";
            order.setStatus("PAYMENT_FAILED");
            order.setFailureReason(reason);
            Order savedFailed = orderRepository.save(order);
            return Map.of(
                    "success", false,
                    "message", reason,
                    "transactionId", txnId != null ? txnId : "",
                    "order", savedFailed
            );
        }

        // 9. Payment succeeded (or COD confirmed) -> atomically reduce inventory!
        try {
            restTemplate.postForObject(
                    inventoryServiceUrl + "/api/inventory/reduce",
                    new HttpEntity<>(stockItems, authHeaders), Map.class);
        } catch (Exception ex) {
            // Rollback payment if stock ran out concurrently
            if (txnId != null && "SUCCESS".equals(payStatus)) {
                try {
                    restTemplate.postForObject(
                            paymentServiceUrl + "/api/payments/" + txnId + "/refund",
                            new HttpEntity<>(Map.of("reason", "Out of stock during finalization"), authHeaders), Map.class);
                } catch (Exception ignored) {}
            }
            order.setStatus("PAYMENT_FAILED");
            order.setPaymentStatus("REFUNDED");
            order.setFailureReason("Insufficient stock during checkout finalization. Payment refunded.");
            orderRepository.save(order);
            throw new IllegalStateException(order.getFailureReason());
        }

        // 10. Create Delivery tracking record in DeliveryService
        String initialStage = "COD".equals(paymentMethod) ? "ORDER_PLACED" : "PAYMENT_CONFIRMED";
        order.setStatus(initialStage);
        String fullAddress = shippingAddress + ", " + shippingCity + ", " + shippingState + " - " + shippingPincode;
        try {
            Map<String, Object> delReq = Map.of(
                    "orderNumber", orderNumber,
                    "customerName", shippingName,
                    "shippingAddress", fullAddress,
                    "shippingPhone", shippingPhone,
                    "initialStatus", initialStage
            );
            Map<String, Object> deliveryRes = restTemplate.postForObject(
                    deliveryServiceUrl + "/api/deliveries",
                    new HttpEntity<>(delReq, authHeaders), Map.class);
            if (deliveryRes != null && deliveryRes.get("trackingNumber") != null) {
                order.setTrackingNumber(String.valueOf(deliveryRes.get("trackingNumber")));
            }
        } catch (Exception ignored) {}

        Order savedOrder = orderRepository.save(order);

        // 11. Clear customer cart in CartService
        try {
            restTemplate.exchange(cartServiceUrl + "/api/cart/clear", HttpMethod.DELETE, new HttpEntity<>(authHeaders), Map.class);
        } catch (Exception ignored) {}

        return Map.of(
                "success", true,
                "message", "Order placed successfully!",
                "order", savedOrder
        );
    }

    public List<Order> getMyOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Order getOrderById(Long orderId, AuthPrincipal principal) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with id: " + orderId));
        if (!"ADMIN".equals(principal.getRole()) && !order.getUserId().equals(principal.getUserId())) {
            throw new IllegalArgumentException("You do not have access to this order.");
        }
        return order;
    }

    public Order getOrderByNumber(String orderNumber, AuthPrincipal principal) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderNumber));
        if (!"ADMIN".equals(principal.getRole()) && !order.getUserId().equals(principal.getUserId())) {
            throw new IllegalArgumentException("You do not have access to this order.");
        }
        return order;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Order updateStatusByOrderId(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found."));
        order.setStatus(status.trim().toUpperCase().replace(" ", "_"));
        return orderRepository.save(order);
    }

    @Transactional
    public Order updateStatusByOrderNumber(String orderNumber, String status) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderNumber));
        order.setStatus(status.trim().toUpperCase().replace(" ", "_"));
        return orderRepository.save(order);
    }

    public Map<String, Object> getAdminStats() {
        BigDecimal paidRev = orderRepository.sumPaidOrderRevenue();
        return Map.of(
                "totalOrders", orderRepository.countByStatusNot("PAYMENT_FAILED"),
                "allOrderAttempts", orderRepository.count(),
                "paidOrderRevenue", paidRev != null ? paidRev : BigDecimal.ZERO
        );
    }

    private HttpHeaders createAuthHeaders(String bearerToken) {
        HttpHeaders h = new HttpHeaders();
        h.setContentType(MediaType.APPLICATION_JSON);
        if (bearerToken != null) h.set("Authorization", "Bearer " + bearerToken);
        return h;
    }

    private String requiredString(Map<String, Object> req, String key, String err) {
        Object val = req.get(key);
        if (val == null || String.valueOf(val).trim().isEmpty()) throw new IllegalArgumentException(err);
        return String.valueOf(val).trim();
    }

    private BigDecimal toDecimal(Object val) {
        if (val == null) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        return new BigDecimal(String.valueOf(val)).setScale(2, RoundingMode.HALF_UP);
    }

    private String generateOrderNumber() {
        String date = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String code = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "ORD-" + date + "-" + code;
    }
}
