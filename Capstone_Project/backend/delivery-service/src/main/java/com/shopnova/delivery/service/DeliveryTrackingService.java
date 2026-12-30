package com.shopnova.delivery.service;

import com.shopnova.delivery.model.Delivery;
import com.shopnova.delivery.model.DeliveryHistory;
import com.shopnova.delivery.repository.DeliveryRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.util.*;

@Service
public class DeliveryTrackingService {

    public static final List<String> STAGES = List.of(
            "ORDER_PLACED",
            "PAYMENT_CONFIRMED",
            "PROCESSING",
            "PACKED",
            "SHIPPED",
            "OUT_FOR_DELIVERY",
            "DELIVERED"
    );

    private static final Map<String, String> STAGE_TITLES = Map.of(
            "ORDER_PLACED", "Order Placed",
            "PAYMENT_CONFIRMED", "Payment Confirmed",
            "PROCESSING", "Processing",
            "PACKED", "Packed",
            "SHIPPED", "Shipped",
            "OUT_FOR_DELIVERY", "Out for Delivery",
            "DELIVERED", "Delivered"
    );

    private static final Map<String, String> STAGE_DESC = Map.of(
            "ORDER_PLACED", "We have received your order and it is registered in our system.",
            "PAYMENT_CONFIRMED", "Payment has been verified successfully.",
            "PROCESSING", "Your order is being verified and prepared at our fulfillment center.",
            "PACKED", "All items have been securely packed and labeled for dispatch.",
            "SHIPPED", "Package has left our warehouse and is in transit via ShopNova Express.",
            "OUT_FOR_DELIVERY", "Delivery partner is out with your package and will arrive today.",
            "DELIVERED", "Order has been delivered successfully. Thank you for shopping with ShopNova!"
    );

    private final DeliveryRepository repository;
    private final RestTemplate restTemplate;

    @Value("${services.order.url}")
    private String orderServiceUrl;

    public DeliveryTrackingService(DeliveryRepository repository, RestTemplate restTemplate) {
        this.repository = repository;
        this.restTemplate = restTemplate;
    }

    @Transactional
    public Delivery createDelivery(Long userId, Map<String, Object> req) {
        String orderNumber = String.valueOf(req.get("orderNumber"));
        Optional<Delivery> existing = repository.findByOrderNumber(orderNumber);
        if (existing.isPresent()) return existing.get();

        String initialStatus = String.valueOf(req.getOrDefault("initialStatus", "PAYMENT_CONFIRMED")).toUpperCase();
        if (!STAGES.contains(initialStatus)) initialStatus = "ORDER_PLACED";

        Delivery d = new Delivery();
        d.setTrackingNumber("TRK-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase());
        d.setOrderNumber(orderNumber);
        d.setUserId(userId);
        d.setCustomerName(String.valueOf(req.getOrDefault("customerName", "Customer")));
        d.setShippingAddress(String.valueOf(req.getOrDefault("shippingAddress", "")));
        d.setShippingPhone(String.valueOf(req.getOrDefault("shippingPhone", "")));
        d.setCurrentStatus(initialStatus);
        d.setCurrentLocation("ShopNova Central Hub, Bengaluru");
        d.setEstimatedDeliveryDate(LocalDate.now().plusDays(4));

        d.getHistory().add(new DeliveryHistory(d, "ORDER_PLACED", STAGE_TITLES.get("ORDER_PLACED"),
                STAGE_DESC.get("ORDER_PLACED"), "Online Store"));
        if ("PAYMENT_CONFIRMED".equals(initialStatus)) {
            d.getHistory().add(new DeliveryHistory(d, "PAYMENT_CONFIRMED", STAGE_TITLES.get("PAYMENT_CONFIRMED"),
                    STAGE_DESC.get("PAYMENT_CONFIRMED"), "ShopNova Payment Gateway"));
        }
        return repository.save(d);
    }

    public Delivery getByOrderNumber(String orderNumber) {
        return repository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new IllegalArgumentException("Delivery tracking not found for order: " + orderNumber));
    }

    public Delivery getByTrackingNumber(String trackingNumber) {
        return repository.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new IllegalArgumentException("Delivery tracking not found for tracking number: " + trackingNumber));
    }

    public List<Delivery> getMyDeliveries(Long userId) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Delivery> getAllDeliveries() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Delivery updateStatus(String orderNumber, String status, String location, String note, String bearerToken) {
        String normalized = status.trim().toUpperCase().replace(" ", "_");
        if (!STAGES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid delivery stage. Valid stages: " + String.join(", ", STAGES));
        }

        Delivery d = getByOrderNumber(orderNumber);
        d.setCurrentStatus(normalized);
        String finalLocation = (location != null && !location.isBlank()) ? location.trim() : defaultLocation(normalized);
        String finalDesc = (note != null && !note.isBlank()) ? note.trim() : STAGE_DESC.get(normalized);
        d.setCurrentLocation(finalLocation);
        d.getHistory().add(new DeliveryHistory(d, normalized, STAGE_TITLES.get(normalized), finalDesc, finalLocation));

        Delivery saved = repository.save(d);
        syncOrderStatus(orderNumber, normalized, bearerToken);
        return saved;
    }

    private String defaultLocation(String status) {
        return switch (status) {
            case "PROCESSING", "PACKED" -> "ShopNova Fulfillment Center, Bengaluru";
            case "SHIPPED" -> "Regional Sorting Hub";
            case "OUT_FOR_DELIVERY" -> "Local Delivery Station";
            case "DELIVERED" -> "Customer Delivery Address";
            default -> "ShopNova Central Hub";
        };
    }

    private void syncOrderStatus(String orderNumber, String status, String bearerToken) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            if (bearerToken != null) headers.set("Authorization", "Bearer " + bearerToken);
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(Map.of("status", status), headers);
            restTemplate.exchange(
                    orderServiceUrl + "/api/orders/number/" + orderNumber + "/status",
                    HttpMethod.PUT, entity, Map.class);
        } catch (Exception ignored) {}
    }
}
