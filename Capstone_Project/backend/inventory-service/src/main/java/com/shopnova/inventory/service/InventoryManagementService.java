package com.shopnova.inventory.service;

import com.shopnova.inventory.model.Inventory;
import com.shopnova.inventory.repository.InventoryRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class InventoryManagementService {

    private final InventoryRepository repository;

    public InventoryManagementService(InventoryRepository repository) {
        this.repository = repository;
    }

    public List<Inventory> getAll() {
        return repository.findAll(Sort.by("productId").ascending());
    }

    public Inventory getByProductId(Long productId) {
        return repository.findByProductId(productId)
                .orElseThrow(() -> new IllegalArgumentException("Inventory record not found for product ID: " + productId));
    }

    public List<Inventory> getLowStock() {
        return repository.findAll().stream()
                .filter(i -> i.getAvailableQuantity() <= i.getLowStockThreshold())
                .toList();
    }

    public Map<String, Object> checkAvailability(List<Map<String, Object>> items) {
        List<Map<String, Object>> unavailable = new ArrayList<>();
        for (Map<String, Object> item : items) {
            Long productId = ((Number) item.get("productId")).longValue();
            int qty = ((Number) item.get("quantity")).intValue();
            Inventory inv = repository.findByProductId(productId).orElse(null);
            if (inv == null) {
                unavailable.add(Map.of("productId", productId, "requested", qty, "available", 0, "reason", "Product not in inventory"));
            } else if (inv.getAvailableQuantity() < qty) {
                unavailable.add(Map.of("productId", productId, "productName", inv.getProductName(),
                        "requested", qty, "available", inv.getAvailableQuantity(),
                        "reason", "Insufficient stock for " + inv.getProductName()));
            }
        }
        return Map.of("available", unavailable.isEmpty(), "unavailableItems", unavailable);
    }

    @Transactional
    public Map<String, Object> reduceStock(List<Map<String, Object>> items) {
        List<Map<String, Object>> updates = new ArrayList<>();
        for (Map<String, Object> item : items) {
            Long productId = ((Number) item.get("productId")).longValue();
            int qty = ((Number) item.get("quantity")).intValue();
            if (qty <= 0) throw new IllegalArgumentException("Quantity must be greater than zero");

            Inventory inv = repository.findByProductId(productId)
                    .orElseThrow(() -> new IllegalStateException("Inventory not found for product ID: " + productId));
            if (inv.getAvailableQuantity() < qty) {
                throw new IllegalStateException("Insufficient stock for " + inv.getProductName()
                        + ". Available: " + inv.getAvailableQuantity() + ", Requested: " + qty);
            }
            int previous = inv.getAvailableQuantity();
            inv.setAvailableQuantity(previous - qty);
            repository.save(inv);
            updates.add(Map.of("productId", productId, "previousQuantity", previous, "newQuantity", inv.getAvailableQuantity()));
        }
        return Map.of("success", true, "message", "Inventory reduced successfully", "updates", updates);
    }

    @Transactional
    public Map<String, Object> restoreStock(List<Map<String, Object>> items) {
        for (Map<String, Object> item : items) {
            Long productId = ((Number) item.get("productId")).longValue();
            int qty = ((Number) item.get("quantity")).intValue();
            if (qty <= 0) continue;
            repository.findByProductId(productId).ifPresent(inv -> {
                inv.setAvailableQuantity(inv.getAvailableQuantity() + qty);
                repository.save(inv);
            });
        }
        return Map.of("success", true, "message", "Inventory restored successfully");
    }

    @Transactional
    public Inventory createOrUpdate(Map<String, Object> req) {
        Long productId = ((Number) req.get("productId")).longValue();
        String productName = String.valueOf(req.getOrDefault("productName", "Product #" + productId));
        String sku = String.valueOf(req.getOrDefault("sku", "SKU-" + productId));
        int qty = Math.max(((Number) req.getOrDefault("availableQuantity", 0)).intValue(), 0);
        int threshold = Math.max(((Number) req.getOrDefault("lowStockThreshold", 5)).intValue(), 1);

        Inventory inv = repository.findByProductId(productId).orElse(new Inventory());
        inv.setProductId(productId);
        inv.setProductName(productName);
        inv.setSku(sku);
        inv.setAvailableQuantity(qty);
        inv.setLowStockThreshold(threshold);
        return repository.save(inv);
    }

    @Transactional
    public Inventory updateStock(Long productId, Map<String, Object> req) {
        Inventory inv = repository.findByProductId(productId).orElseGet(() -> {
            Inventory created = new Inventory();
            created.setProductId(productId);
            created.setProductName(String.valueOf(req.getOrDefault("productName", "Product #" + productId)));
            created.setSku(String.valueOf(req.getOrDefault("sku", "SKU-" + productId)));
            return created;
        });
        if (req.containsKey("availableQuantity")) {
            int qty = ((Number) req.get("availableQuantity")).intValue();
            if (qty < 0) throw new IllegalArgumentException("Stock quantity cannot be negative");
            inv.setAvailableQuantity(qty);
        }
        if (req.containsKey("lowStockThreshold")) {
            inv.setLowStockThreshold(Math.max(((Number) req.get("lowStockThreshold")).intValue(), 1));
        }
        if (req.containsKey("productName") && req.get("productName") != null) {
            inv.setProductName(String.valueOf(req.get("productName")));
        }
        return repository.save(inv);
    }
}
