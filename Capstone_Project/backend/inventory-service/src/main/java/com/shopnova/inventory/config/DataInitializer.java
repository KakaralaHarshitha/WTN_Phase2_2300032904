package com.shopnova.inventory.config;

import com.shopnova.inventory.model.Inventory;
import com.shopnova.inventory.repository.InventoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final InventoryRepository repository;

    public DataInitializer(InventoryRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) return;
        repository.saveAll(List.of(
                new Inventory(1L, "Sony WH-1000XM5 Wireless Headphones", "EL-SONY-001", 35, 5),
                new Inventory(2L, "Apple MacBook Air M2 Laptop", "EL-APPL-002", 18, 4),
                new Inventory(3L, "OnePlus 12R 5G Smartphone (256GB)", "EL-ONPL-003", 42, 6),
                new Inventory(4L, "Keychron K2 Mechanical Keyboard", "EL-KEYC-004", 28, 5),
                new Inventory(5L, "Nike Air Zoom Pegasus Running Shoes", "FA-NIKE-005", 50, 8),
                new Inventory(6L, "Levi's Slim Fit Denim Jacket", "FA-LEVI-006", 32, 6),
                new Inventory(7L, "Classic Linen Casual Shirt", "FA-FABI-007", 60, 10),
                new Inventory(8L, "Urban Wool Blend Winter Hoodie", "FA-HM-008", 45, 8),
                new Inventory(9L, "Philips Digital Air Fryer (4.1L)", "HA-PHIL-009", 24, 5),
                new Inventory(10L, "DeLonghi Espresso Coffee Maker", "HA-DELO-010", 15, 4),
                new Inventory(11L, "Dyson Smart HEPA Air Purifier", "HA-DYSO-011", 12, 3),
                new Inventory(12L, "Minimalist LED Desk Study Lamp", "HA-WIPR-012", 75, 10),
                new Inventory(13L, "Clean Code by Robert C. Martin", "BK-PEAR-013", 120, 15),
                new Inventory(14L, "Atomic Habits by James Clear", "BK-PENG-014", 150, 15),
                new Inventory(15L, "Designing Data-Intensive Applications", "BK-OREI-015", 65, 10),
                new Inventory(16L, "Fossil Gen Chronograph Leather Watch", "AC-FOSS-016", 22, 5),
                new Inventory(17L, "American Tourister Laptop Backpack (30L)", "AC-AMER-017", 55, 8),
                new Inventory(18L, "Ray-Ban Polarized Aviator Sunglasses", "AC-RAYB-018", 29, 5)
        ));
    }
}
