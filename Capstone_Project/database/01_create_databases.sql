-- ============================================================
-- ShopNova E-Commerce Platform - Database Creation Script
-- Run this once in MySQL 8.0+ (Workbench or mysql CLI)
-- Each microservice has its own isolated database/schema.
-- ============================================================

CREATE DATABASE IF NOT EXISTS ecommerce_auth_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS ecommerce_product_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS ecommerce_cart_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS ecommerce_order_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS ecommerce_payment_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS ecommerce_inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS ecommerce_delivery_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Optional: Verify all 7 schemas were created
SHOW DATABASES LIKE 'ecommerce_%';
