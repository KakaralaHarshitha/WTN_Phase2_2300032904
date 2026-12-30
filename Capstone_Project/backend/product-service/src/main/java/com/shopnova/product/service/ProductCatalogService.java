package com.shopnova.product.service;

import com.shopnova.product.dto.*;
import com.shopnova.product.model.*;
import com.shopnova.product.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class ProductCatalogService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final WishlistRepository wishlistRepository;
    private final RestTemplate restTemplate;

    @Value("${services.inventory.url}")
    private String inventoryServiceUrl;

    public ProductCatalogService(ProductRepository productRepository,
                                 CategoryRepository categoryRepository,
                                 ReviewRepository reviewRepository,
                                 WishlistRepository wishlistRepository,
                                 RestTemplate restTemplate) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.reviewRepository = reviewRepository;
        this.wishlistRepository = wishlistRepository;
        this.restTemplate = restTemplate;
    }

    public Map<String, Object> searchProducts(String search, String categorySlug, Long categoryId,
                                              BigDecimal minPrice, BigDecimal maxPrice,
                                              String sortBy, int page, int size) {
        Sort sort = switch (sortBy == null ? "featured" : sortBy) {
            case "price_asc" -> Sort.by("price").ascending();
            case "price_desc" -> Sort.by("price").descending();
            case "rating" -> Sort.by("rating").descending();
            case "newest" -> Sort.by("createdAt").descending();
            default -> Sort.by("featured").descending().and(Sort.by("id").ascending());
        };

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("active")));

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("brand")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern),
                        cb.like(cb.lower(root.get("category").get("name")), pattern)
                ));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            } else if (categorySlug != null && !categorySlug.isBlank() && !categorySlug.equalsIgnoreCase("all")) {
                predicates.add(cb.or(
                        cb.equal(cb.lower(root.get("category").get("slug")), categorySlug.toLowerCase()),
                        cb.equal(cb.lower(root.get("category").get("name")), categorySlug.toLowerCase())
                ));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), sort);
        Page<Product> productPage = productRepository.findAll(spec, pageable);
        Map<Long, Integer> stockMap = fetchAllStock();
        List<ProductDto> content = productPage.getContent().stream()
                .map(p -> ProductDto.fromEntity(p, stockMap.getOrDefault(p.getId(), 25)))
                .toList();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("content", content);
        response.put("totalElements", productPage.getTotalElements());
        response.put("totalPages", productPage.getTotalPages());
        response.put("page", productPage.getNumber());
        response.put("size", productPage.getSize());
        return response;
    }

    public List<ProductDto> getAllProducts() {
        Map<Long, Integer> stockMap = fetchAllStock();
        return productRepository.findByActiveTrueOrderByIdAsc().stream()
                .map(p -> ProductDto.fromEntity(p, stockMap.getOrDefault(p.getId(), 25)))
                .toList();
    }

    public List<ProductDto> getFeaturedProducts() {
        Map<Long, Integer> stockMap = fetchAllStock();
        return productRepository.findByActiveTrueAndFeaturedTrueOrderByIdAsc().stream()
                .map(p -> ProductDto.fromEntity(p, stockMap.getOrDefault(p.getId(), 25)))
                .toList();
    }

    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .filter(Product::getActive)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        return ProductDto.fromEntity(product, fetchProductStock(product.getId()));
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll(Sort.by("id").ascending());
    }

    @Transactional
    public ProductDto createProduct(ProductRequest request, String bearerToken) {
        if (productRepository.findBySkuIgnoreCase(request.getSku().trim()).isPresent()) {
            throw new IllegalArgumentException("Product SKU already exists: " + request.getSku());
        }
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found."));

        Product product = new Product();
        product.setName(request.getName().trim());
        product.setBrand(request.getBrand() != null ? request.getBrand().trim() : "ShopNova");
        product.setDescription(request.getDescription().trim());
        product.setPrice(request.getPrice());
        product.setOriginalPrice(request.getOriginalPrice() != null ? request.getOriginalPrice() : request.getPrice());
        product.setSku(request.getSku().trim().toUpperCase());
        product.setImageUrl(request.getImageUrl().trim());
        product.setCategory(category);
        product.setFeatured(Boolean.TRUE.equals(request.getFeatured()));
        product.setActive(true);
        product.setRating(BigDecimal.valueOf(4.2));
        product.setReviewCount(0);

        Product saved = productRepository.save(product);
        int stock = request.getInitialStock() != null ? Math.max(request.getInitialStock(), 0) : 25;
        syncInventory(saved, stock, bearerToken, true);
        return ProductDto.fromEntity(saved, stock);
    }

    @Transactional
    public ProductDto updateProduct(Long id, ProductRequest request, String bearerToken) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found."));

        product.setName(request.getName().trim());
        product.setBrand(request.getBrand() != null ? request.getBrand().trim() : product.getBrand());
        product.setDescription(request.getDescription().trim());
        product.setPrice(request.getPrice());
        product.setOriginalPrice(request.getOriginalPrice() != null ? request.getOriginalPrice() : request.getPrice());
        product.setSku(request.getSku().trim().toUpperCase());
        product.setImageUrl(request.getImageUrl().trim());
        product.setCategory(category);
        product.setFeatured(Boolean.TRUE.equals(request.getFeatured()));

        Product saved = productRepository.save(product);
        Integer stock = request.getInitialStock();
        if (stock != null) {
            syncInventory(saved, Math.max(stock, 0), bearerToken, false);
        }
        return ProductDto.fromEntity(saved, stock != null ? stock : fetchProductStock(saved.getId()));
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));
        product.setActive(false);
        productRepository.save(product);
    }

    public List<ReviewDto> getReviews(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(ReviewDto::fromEntity).toList();
    }

    @Transactional
    public ReviewDto addReview(Long productId, Long userId, String userName, ReviewRequest request) {
        Product product = productRepository.findById(productId)
                .filter(Product::getActive)
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));

        Review review = new Review();
        review.setProduct(product);
        review.setUserId(userId);
        review.setUserName(userName);
        review.setRating(request.getRating());
        review.setTitle(request.getTitle() != null && !request.getTitle().isBlank() ? request.getTitle().trim() : "Customer Review");
        review.setComment(request.getComment().trim());
        review.setOrderNumber(request.getOrderNumber());
        review.setVerifiedPurchase(request.getOrderNumber() != null && !request.getOrderNumber().isBlank());

        Review saved = reviewRepository.save(review);

        List<Review> all = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
        double avg = all.stream().mapToInt(Review::getRating).average().orElse(0.0);
        product.setRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
        product.setReviewCount(all.size());
        productRepository.save(product);

        return ReviewDto.fromEntity(saved);
    }

    public List<ProductDto> getWishlist(Long userId) {
        Wishlist wishlist = wishlistRepository.findByUserId(userId).orElse(null);
        if (wishlist == null) return List.of();
        Map<Long, Integer> stockMap = fetchAllStock();
        return wishlist.getItems().stream()
                .map(WishlistItem::getProduct)
                .filter(Product::getActive)
                .map(p -> ProductDto.fromEntity(p, stockMap.getOrDefault(p.getId(), 25)))
                .toList();
    }

    @Transactional
    public List<ProductDto> addToWishlist(Long userId, Long productId) {
        Product product = productRepository.findById(productId)
                .filter(Product::getActive)
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));
        Wishlist wishlist = wishlistRepository.findByUserId(userId)
                .orElseGet(() -> wishlistRepository.save(new Wishlist(userId)));
        boolean exists = wishlist.getItems().stream().anyMatch(i -> i.getProduct().getId().equals(productId));
        if (!exists) {
            wishlist.getItems().add(new WishlistItem(wishlist, product));
            wishlistRepository.save(wishlist);
        }
        return getWishlist(userId);
    }

    @Transactional
    public List<ProductDto> removeFromWishlist(Long userId, Long productId) {
        Wishlist wishlist = wishlistRepository.findByUserId(userId).orElse(null);
        if (wishlist != null) {
            wishlist.getItems().removeIf(i -> i.getProduct().getId().equals(productId));
            wishlistRepository.save(wishlist);
        }
        return getWishlist(userId);
    }

    public Map<String, Object> getAdminStats() {
        return Map.of(
                "totalProducts", productRepository.countByActiveTrue(),
                "totalCategories", categoryRepository.count(),
                "totalReviews", reviewRepository.count()
        );
    }

    @SuppressWarnings("unchecked")
    private Map<Long, Integer> fetchAllStock() {
        Map<Long, Integer> map = new HashMap<>();
        try {
            List<Map<String, Object>> list = restTemplate.getForObject(inventoryServiceUrl + "/api/inventory", List.class);
            if (list != null) {
                for (Map<String, Object> row : list) {
                    Long pid = ((Number) row.get("productId")).longValue();
                    Integer qty = ((Number) row.get("availableQuantity")).intValue();
                    map.put(pid, qty);
                }
            }
        } catch (Exception ignored) {}
        return map;
    }

    @SuppressWarnings("unchecked")
    private Integer fetchProductStock(Long productId) {
        try {
            Map<String, Object> row = restTemplate.getForObject(inventoryServiceUrl + "/api/inventory/" + productId, Map.class);
            if (row != null && row.get("availableQuantity") != null) {
                return ((Number) row.get("availableQuantity")).intValue();
            }
        } catch (Exception ignored) {}
        return 25;
    }

    private void syncInventory(Product product, int quantity, String bearerToken, boolean create) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            if (bearerToken != null) headers.set("Authorization", "Bearer " + bearerToken);
            Map<String, Object> body = Map.of(
                    "productId", product.getId(),
                    "productName", product.getName(),
                    "sku", product.getSku(),
                    "availableQuantity", quantity,
                    "lowStockThreshold", 5
            );
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            if (create) {
                restTemplate.postForObject(inventoryServiceUrl + "/api/inventory", entity, Map.class);
            } else {
                restTemplate.exchange(inventoryServiceUrl + "/api/inventory/" + product.getId(),
                        HttpMethod.PUT, entity, Map.class);
            }
        } catch (Exception ignored) {}
    }
}
