package com.shopnova.delivery.repository;

import com.shopnova.delivery.model.Delivery;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {
    Optional<Delivery> findByOrderNumber(String orderNumber);
    Optional<Delivery> findByTrackingNumber(String trackingNumber);
    List<Delivery> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Delivery> findAllByOrderByCreatedAtDesc();
}
