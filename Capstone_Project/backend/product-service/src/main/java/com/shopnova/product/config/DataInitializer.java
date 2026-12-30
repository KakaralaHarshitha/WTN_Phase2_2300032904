package com.shopnova.product.config;

import com.shopnova.product.model.Category;
import com.shopnova.product.model.Product;
import com.shopnova.product.model.Review;
import com.shopnova.product.repository.CategoryRepository;
import com.shopnova.product.repository.ProductRepository;
import com.shopnova.product.repository.ReviewRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ReviewRepository reviewRepository;

    public DataInitializer(CategoryRepository categoryRepository,
                           ProductRepository productRepository,
                           ReviewRepository reviewRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.reviewRepository = reviewRepository;
    }

    @Override
    public void run(String... args) {
        if (categoryRepository.count() > 0) return;

        Category electronics = categoryRepository.save(new Category(
                "Electronics", "electronics",
                "Smartphones, laptops, audio & smart gadgets",
                "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80"));
        Category fashion = categoryRepository.save(new Category(
                "Fashion", "fashion",
                "Trending apparel, footwear & everyday wear",
                "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80"));
        Category home = categoryRepository.save(new Category(
                "Home Appliances", "home-appliances",
                "Smart kitchen, air & home essentials",
                "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80"));
        Category books = categoryRepository.save(new Category(
                "Books", "books",
                "Bestsellers, engineering & self-growth reads",
                "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80"));
        Category accessories = categoryRepository.save(new Category(
                "Accessories", "accessories",
                "Watches, backpacks, sunglasses & daily gear",
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"));

        Product p1 = save("Sony WH-1000XM5 Wireless Headphones", "Sony",
                "Industry-leading active noise cancellation, 30-hour battery life, crystal-clear hands-free calling, and ultra-comfortable lightweight design.",
                "24990", "34990", "EL-SONY-001",
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
                electronics, "4.8", 124, true);

        Product p2 = save("Apple MacBook Air M2 Laptop", "Apple",
                "13.6-inch Liquid Retina display, Apple M2 chip, 16GB unified memory, 512GB SSD, and all-day 18-hour battery life in a fanless aluminum body.",
                "89990", "114900", "EL-APPL-002",
                "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
                electronics, "4.9", 89, true);

        Product p3 = save("OnePlus 12R 5G Smartphone (256GB)", "OnePlus",
                "Snapdragon 8 Gen 2 processor, 120Hz ProXDR AMOLED display, 5500mAh battery with 100W SUPERVOOC fast charging and Sony IMX890 camera.",
                "39999", "45999", "EL-ONPL-003",
                "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
                electronics, "4.6", 210, true);

        Product p4 = save("Keychron K2 Mechanical Keyboard", "Keychron",
                "Compact 75% wireless Bluetooth mechanical keyboard with tactile brown switches, aluminum frame, and Mac/Windows compatibility.",
                "7499", "9999", "EL-KEYC-004",
                "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
                electronics, "4.7", 64, false);

        Product p5 = save("Nike Air Zoom Pegasus Running Shoes", "Nike",
                "Responsive cushioning with dual Air Zoom units, breathable engineered mesh upper, and high-traction rubber outsole for daily runs.",
                "6495", "8995", "FA-NIKE-005",
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
                fashion, "4.6", 156, true);

        Product p6 = save("Levi's Slim Fit Denim Jacket", "Levi's",
                "Classic mid-wash cotton denim trucker jacket with button-flap chest pockets and timeless everyday tailoring.",
                "2999", "4999", "FA-LEVI-006",
                "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?auto=format&fit=crop&w=800&q=80",
                fashion, "4.4", 78, false);

        Product p7 = save("Classic Linen Casual Shirt", "FabIndia",
                "Breathable 100% pure cotton-linen blend regular-fit shirt perfect for warm weather, office casuals, and weekend outings.",
                "1699", "2499", "FA-FABI-007",
                "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
                fashion, "4.3", 52, false);

        Product p8 = save("Urban Wool Blend Winter Hoodie", "H&M",
                "Soft brushed fleece pullover hoodie with adjustable drawstring hood, kangaroo pocket, and ribbed cuffs for cozy comfort.",
                "1899", "2999", "FA-HM-008",
                "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
                fashion, "4.5", 93, true);

        Product p9 = save("Philips Digital Air Fryer (4.1L)", "Philips",
                "Rapid Air technology cooks crispy fries, snacks, and roasted dishes with up to 90% less fat. Digital touchscreen with 7 presets.",
                "7499", "10995", "HA-PHIL-009",
                "https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80",
                home, "4.7", 184, true);

        Product p10 = save("DeLonghi Espresso Coffee Maker", "DeLonghi",
                "15-bar professional pump pressure espresso machine with manual milk frother wand for café-style cappuccinos and lattes at home.",
                "13990", "17990", "HA-DELO-010",
                "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
                home, "4.6", 71, false);

        Product p11 = save("Dyson Smart HEPA Air Purifier", "Dyson",
                "True HEPA H13 filtration captures 99.95% of allergens and PM2.5 pollutants with real-time LCD air quality reporting.",
                "29900", "36900", "HA-DYSO-011",
                "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80",
                home, "4.8", 43, false);

        Product p12 = save("Minimalist LED Desk Study Lamp", "Wipro",
                "Eye-care rechargeable LED study lamp with 3 color modes, stepless dimming, flexible gooseneck, and USB charging port.",
                "1299", "1999", "HA-WIPR-012",
                "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
                home, "4.4", 118, false);

        Product p13 = save("Clean Code by Robert C. Martin", "Pearson",
                "The classic software engineering handbook covering agile craftsmanship, readable naming, clean functions, testing, and refactoring.",
                "699", "999", "BK-PEAR-013",
                "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
                books, "4.9", 312, true);

        Product p14 = save("Atomic Habits by James Clear", "Penguin",
                "An easy and proven way to build good habits and break bad ones using tiny daily 1% improvements backed by behavioral science.",
                "499", "799", "BK-PENG-014",
                "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=800&q=80",
                books, "4.8", 425, true);

        Product p15 = save("Designing Data-Intensive Applications", "O'Reilly",
                "Comprehensive deep-dive into reliable, scalable, and maintainable distributed systems, databases, replication, and streaming.",
                "1499", "2199", "BK-OREI-015",
                "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80",
                books, "4.9", 167, false);

        Product p16 = save("Fossil Gen Chronograph Leather Watch", "Fossil",
                "Minimalist stainless steel 44mm dial paired with genuine tan leather strap and 5 ATM water resistance.",
                "8495", "11995", "AC-FOSS-016",
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
                accessories, "4.6", 94, true);

        Product p17 = save("American Tourister Laptop Backpack (30L)", "American Tourister",
                "Water-resistant ergonomic travel & college backpack with padded 16-inch laptop compartment, USB port, and anti-theft pocket.",
                "1799", "3299", "AC-AMER-017",
                "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
                accessories, "4.5", 203, false);

        Product p18 = save("Ray-Ban Polarized Aviator Sunglasses", "Ray-Ban",
                "Iconic metal-frame aviator sunglasses with UV400 polarized green G-15 lenses for crisp glare-free outdoor vision.",
                "5990", "8590", "AC-RAYB-018",
                "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
                accessories, "4.7", 88, false);

        seedReview(p1, 2L, "Harshitha", 5, "Best noise cancellation!", "Crystal clear audio quality and amazing battery life. Totally worth the price for travel and coding sessions.");
        seedReview(p1, 3L, "Ananya Patel", 5, "Super comfortable", "Wore them for a 6-hour flight with zero ear fatigue. Connects instantly to both laptop and phone.");
        seedReview(p2, 2L, "Harshitha", 5, "Lightning fast for development", "Compiles Spring Boot microservices and runs Docker effortlessly while staying completely silent.");
        seedReview(p5, 4L, "Vikram Reddy", 4, "Great grip and cushioning", "Very lightweight for morning 5K runs. True to size and looks sharp.");
        seedReview(p9, 5L, "Sneha Nair", 5, "Kitchen game changer", "Makes super crispy snacks in 12 minutes with barely any oil. Easy to clean basket.");
        seedReview(p13, 2L, "Harshitha", 5, "Must-read for every developer", "Clear, practical advice that immediately improved how I structure my Java capstone project.");
        seedReview(p16, 6L, "Karan Verma", 5, "Elegant everyday watch", "Strap quality feels premium and pairs nicely with both formal shirts and casual wear.");
        List.of(p3, p4, p6, p7, p8, p10, p11, p12, p14, p15, p17, p18);
    }

    private Product save(String name, String brand, String description, String price, String originalPrice,
                         String sku, String imageUrl, Category category, String rating, int reviewCount, boolean featured) {
        Product p = new Product();
        p.setName(name);
        p.setBrand(brand);
        p.setDescription(description);
        p.setPrice(new BigDecimal(price));
        p.setOriginalPrice(new BigDecimal(originalPrice));
        p.setSku(sku);
        p.setImageUrl(imageUrl);
        p.setCategory(category);
        p.setRating(new BigDecimal(rating));
        p.setReviewCount(reviewCount);
        p.setFeatured(featured);
        p.setActive(true);
        return productRepository.save(p);
    }

    private void seedReview(Product product, Long userId, String userName, int rating, String title, String comment) {
        Review r = new Review();
        r.setProduct(product);
        r.setUserId(userId);
        r.setUserName(userName);
        r.setRating(rating);
        r.setTitle(title);
        r.setComment(comment);
        r.setOrderNumber("ORD-DEMO-0001");
        r.setVerifiedPurchase(true);
        reviewRepository.save(r);
    }
}
