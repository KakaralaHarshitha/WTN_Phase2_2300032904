package com.shopnova.cart.service;

import com.shopnova.cart.model.Cart;
import com.shopnova.cart.model.CartItem;
import com.shopnova.cart.repository.CartRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class CartManagementService {

    private final CartRepository cartRepository;
    private final RestTemplate restTemplate;

    @Value("${services.product.url}")
    private String productServiceUrl;

    @Value("${services.inventory.url}")
    private String inventoryServiceUrl;

    public CartManagementService(CartRepository cartRepository, RestTemplate restTemplate) {
        this.cartRepository = cartRepository;
        this.restTemplate = restTemplate;
    }

    public Map<String, Object> getCartSummary(Long userId) {
        Cart cart = cartRepository.findByUserId(userId).orElseGet(() -> new Cart(userId));
        return buildSummary(cart);
    }

    @Transactional
    public Map<String, Object> addItem(Long userId, Long productId, int quantity) {
        if (quantity <= 0) throw new IllegalArgumentException("Quantity must be at least 1.");

        Map<String, Object> product = fetchProduct(productId);
        int availableStock = fetchStock(productId);

        Cart cart = cartRepository.findByUserId(userId)
                .orElseGet(() -> cartRepository.save(new Cart(userId)));

        CartItem existing = cart.getItems().stream()
                .filter(i -> i.getProductId().equals(productId))
                .findFirst().orElse(null);

        int newQty = (existing != null ? existing.getQuantity() : 0) + quantity;
        if (newQty > availableStock) {
            throw new IllegalStateException("Only " + availableStock + " item(s) available in stock for " + product.get("name"));
        }

        if (existing != null) {
            existing.setQuantity(newQty);
            existing.setUnitPrice(new BigDecimal(String.valueOf(product.get("price"))));
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setProductId(productId);
            item.setProductName(String.valueOf(product.get("name")));
            item.setProductImage(String.valueOf(product.getOrDefault("imageUrl", "")));
            item.setCategoryName(String.valueOf(product.getOrDefault("categoryName", "")));
            item.setUnitPrice(new BigDecimal(String.valueOf(product.get("price"))));
            item.setQuantity(quantity);
            cart.getItems().add(item);
        }

        return buildSummary(cartRepository.save(cart));
    }

    @Transactional
    public Map<String, Object> updateQuantity(Long userId, Long productId, int quantity) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Cart is empty."));
        if (quantity <= 0) {
            cart.getItems().removeIf(i -> i.getProductId().equals(productId));
            return buildSummary(cartRepository.save(cart));
        }

        int availableStock = fetchStock(productId);
        if (quantity > availableStock) {
            throw new IllegalStateException("Only " + availableStock + " item(s) available in stock.");
        }

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getProductId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Product not found in cart."));
        item.setQuantity(quantity);
        return buildSummary(cartRepository.save(cart));
    }

    @Transactional
    public Map<String, Object> removeItem(Long userId, Long productId) {
        Cart cart = cartRepository.findByUserId(userId).orElse(null);
        if (cart != null) {
            cart.getItems().removeIf(i -> i.getProductId().equals(productId));
            cartRepository.save(cart);
            return buildSummary(cart);
        }
        return buildSummary(new Cart(userId));
    }

    @Transactional
    public void clearCart(Long userId) {
        cartRepository.findByUserId(userId).ifPresent(cart -> {
            cart.getItems().clear();
            cartRepository.save(cart);
        });
    }

    private Map<String, Object> buildSummary(Cart cart) {
        List<Map<String, Object>> itemsList = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        int totalQty = 0;

        for (CartItem item : cart.getItems()) {
            BigDecimal lineTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()))
                    .setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);
            totalQty += item.getQuantity();

            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", item.getId());
            m.put("productId", item.getProductId());
            m.put("productName", item.getProductName());
            m.put("productImage", item.getProductImage());
            m.put("categoryName", item.getCategoryName());
            m.put("unitPrice", item.getUnitPrice());
            m.put("quantity", item.getQuantity());
            m.put("lineTotal", lineTotal);
            itemsList.add(m);
        }

        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);
        BigDecimal discount = subtotal.compareTo(new BigDecimal("5000")) >= 0
                ? subtotal.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal taxable = subtotal.subtract(discount);
        BigDecimal deliveryFee = subtotal.compareTo(BigDecimal.ZERO) == 0 || taxable.compareTo(new BigDecimal("999")) >= 0
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : new BigDecimal("99.00");
        BigDecimal tax = taxable.multiply(new BigDecimal("0.18")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = taxable.add(deliveryFee).add(tax).setScale(2, RoundingMode.HALF_UP);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("userId", cart.getUserId());
        summary.put("items", itemsList);
        summary.put("itemCount", itemsList.size());
        summary.put("totalQuantity", totalQty);
        summary.put("subtotal", subtotal);
        summary.put("discount", discount);
        summary.put("deliveryFee", deliveryFee);
        summary.put("tax", tax);
        summary.put("total", total);
        return summary;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> fetchProduct(Long productId) {
        try {
            Map<String, Object> product = restTemplate.getForObject(productServiceUrl + "/api/products/" + productId, Map.class);
            if (product == null) throw new IllegalArgumentException("Product not found: " + productId);
            return product;
        } catch (Exception ex) {
            throw new IllegalArgumentException("Unable to verify product details from ProductService: " + productId);
        }
    }

    @SuppressWarnings("unchecked")
    private int fetchStock(Long productId) {
        try {
            Map<String, Object> inv = restTemplate.getForObject(inventoryServiceUrl + "/api/inventory/" + productId, Map.class);
            if (inv != null && inv.get("availableQuantity") != null) {
                return ((Number) inv.get("availableQuantity")).intValue();
            }
        } catch (Exception ignored) {}
        return 0;
    }
}
