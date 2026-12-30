package com.shopnova.inventory.controller;

import com.shopnova.inventory.model.Inventory;
import com.shopnova.inventory.service.InventoryManagementService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryManagementService service;

    public InventoryController(InventoryManagementService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("service", "inventory-service", "status", "UP");
    }

    @GetMapping
    public List<Inventory> getAll() {
        return service.getAll();
    }

    @GetMapping("/low-stock")
    public List<Inventory> getLowStock() {
        return service.getLowStock();
    }

    @GetMapping("/{productId}")
    public Inventory getByProductId(@PathVariable Long productId) {
        return service.getByProductId(productId);
    }

    @PostMapping("/check")
    public Map<String, Object> check(@RequestBody List<Map<String, Object>> items) {
        return service.checkAvailability(items);
    }

    @PostMapping("/reduce")
    public Map<String, Object> reduce(@RequestBody List<Map<String, Object>> items) {
        return service.reduceStock(items);
    }

    @PostMapping("/restore")
    public Map<String, Object> restore(@RequestBody List<Map<String, Object>> items) {
        return service.restoreStock(items);
    }

    @PostMapping
    public ResponseEntity<Inventory> create(@RequestBody Map<String, Object> req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createOrUpdate(req));
    }

    @PutMapping("/{productId}")
    public Inventory update(@PathVariable Long productId, @RequestBody Map<String, Object> req) {
        return service.updateStock(productId, req);
    }
}
