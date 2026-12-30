# ShopNova — Online Shopping and E-Commerce Platform
**Final-Year B.Tech Capstone Project Documentation (Wipro)**

---

## 1. Project Abstract
**ShopNova** is a full-stack, microservices-based Online Shopping and E-Commerce Platform built using **React.js (Vite)** on the frontend, **7 independent Java Spring Boot microservices** on the backend, and **MySQL 8.0** for persistent storage. The platform demonstrates end-to-end retail capabilities including JWT-secured authentication with role-based access control (Customer & Admin), product catalog browsing, search and price filtering, persistent shopping cart and wishlist, atomic inventory reservation, simulated payment processing (COD, Mock UPI, Mock Card), duplicate-order prevention via idempotency keys, 7-stage delivery tracking, customer reviews, and a live Admin Dashboard.

---

## 2. Problem Statement
Traditional monolithic e-commerce applications tightly couple user authentication, catalog management, payments, inventory, and fulfillment into one deployable unit. As traffic grows, scaling a single component (e.g., product search or checkout) requires scaling the entire system, and a fault in one module can bring down the entire store. Furthermore, many student projects omit real concurrency protection for inventory, duplicate-order protection during checkout retries, and proper handling of failed payments.

---

## 3. Objectives
- Design and implement **7 independently runnable Spring Boot microservices**, each with its own isolated MySQL schema.
- Secure APIs using **BCrypt password encryption**, **stateless JWT tokens**, and **logout token revocation**.
- Implement a complete **Amazon/Flipkart-inspired responsive React storefront** with all essential customer and admin pages.
- Guarantee **safe checkout orchestration**: verify stock before payment, handle failed payments without charging or reducing stock, and prevent duplicate orders with idempotency keys.
- Provide a **7-stage real-time order tracking pipeline** from *Order Placed* to *Delivered*, followed by customer product reviews.

---

## 4. Existing System vs Proposed System
| Aspect | Existing Monolithic System | Proposed ShopNova Microservices System |
|---|---|---|
| Architecture | Single large codebase & database | 7 independent Spring Boot services, 7 MySQL schemas |
| Scalability | Scale entire app together | Independently scale Auth, Product, Cart, Order, Payment, Inventory, or Delivery |
| Security | Server-side sessions | Stateless JWT + BCrypt + Role-Based Access (`CUSTOMER` / `ADMIN`) |
| Payment Handling | Often skips failure simulation | Supports COD, Mock UPI, Mock Card + Failure Test Mode |
| Inventory Integrity | Prone to overselling | Optimistic locking (`@Version`) + check before payment + atomic reduction |
| Checkout Reliability | Repeated clicks create duplicate orders | Idempotency keys prevent duplicate order creation |

---

## 5. System Architecture

```mermaid
flowchart LR
    UI["React + Vite Frontend (5173)"]
    AUTH["AuthService (8081)"]
    PROD["ProductService (8082)"]
    CART["CartService (8083)"]
    ORD["OrderService (8084)"]
    PAY["PaymentService (8085)"]
    INV["InventoryService (8086)"]
    DEL["DeliveryService (8087)"]

    UI --> AUTH
    UI --> PROD
    UI --> CART
    UI --> ORD
    UI --> PAY
    UI --> INV
    UI --> DEL

    PROD -->|"sync stock"| INV
    CART -->|"product price/info"| PROD
    CART -->|"check stock"| INV
    ORD -->|"load & clear cart"| CART
    ORD -->|"check & reduce stock"| INV
    ORD -->|"process mock payment"| PAY
    ORD -->|"create shipment"| DEL
    DEL -->|"sync order stage"| ORD
```

---

## 6. Microservices Explanation & Port Allocation

| # | Service | Port | MySQL Database | Primary Responsibility |
|---|---|---|---|---|
| 1 | `auth-service` | `8081` | `ecommerce_auth_db` | Register, login, logout (revoked tokens), BCrypt, JWT, roles, user profile |
| 2 | `product-service` | `8082` | `ecommerce_product_db` | Catalog CRUD, 5 categories, 18 products, search/price filters, wishlist, reviews |
| 3 | `cart-service` | `8083` | `ecommerce_cart_db` | Persistent cart, quantity controls, live subtotal/discount/GST/total |
| 4 | `order-service` | `8084` | `ecommerce_order_db` | Checkout orchestration, idempotency, unique `ORD-...` IDs, order history |
| 5 | `payment-service` | `8085` | `ecommerce_payment_db` | Simulated gateway (`COD`, `UPI`, `CARD_MOCK`), `TXN-...` IDs, success/failure, refunds |
| 6 | `inventory-service` | `8086` | `ecommerce_inventory_db` | Stock levels, optimistic locking, check/reduce/restore APIs, low-stock alerts |
| 7 | `delivery-service` | `8087` | `ecommerce_delivery_db` | Tracking numbers (`TRK-...`), 7-stage fulfillment timeline, admin stage updates |
| 8 | `frontend` | `5173` | — | Modern responsive React + Vite SPA |

---

## 7. ER Diagram (Logical Data Model Across Schemas)

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    USERS ||--|| CART : owns
    USERS ||--|| WISHLIST : owns
    USERS ||--o{ REVIEWS : writes
    CATEGORIES ||--o{ PRODUCTS : groups
    PRODUCTS ||--|| INVENTORY : tracks
    PRODUCTS ||--o{ CART_ITEMS : added_to
    PRODUCTS ||--o{ WISHLIST_ITEMS : saved_in
    PRODUCTS ||--o{ ORDER_ITEMS : ordered_in
    PRODUCTS ||--o{ REVIEWS : receives
    CART ||--o{ CART_ITEMS : contains
    WISHLIST ||--o{ WISHLIST_ITEMS : contains
    ORDERS ||--o{ ORDER_ITEMS : contains
    ORDERS ||--|| PAYMENTS : paid_by
    ORDERS ||--|| DELIVERIES : tracked_by
    DELIVERIES ||--o{ DELIVERY_HISTORY : logs
```

---

## 8. Use Case Diagram

```mermaid
flowchart LR
    C["Customer"]
    A["Admin"]

    C --> UC1["Register / Login / Logout"]
    C --> UC2["Browse, Search & Filter Products"]
    C --> UC3["Manage Cart & Wishlist"]
    C --> UC4["Checkout & Simulated Payment"]
    C --> UC5["View Orders & 7-Stage Tracking"]
    C --> UC6["Submit Product Reviews"]

    A --> UA1["View KPI Dashboard & Revenue"]
    A --> UA2["Add / Edit / Delete Products"]
    A --> UA3["Manage Inventory Stock"]
    A --> UA4["View Orders & Payments"]
    A --> UA5["Update Delivery Stage"]
```

---

## 9. Database Design
Complete DDL scripts are located at:
- `database/01_create_databases.sql`
- `database/02_full_schema_and_seed.sql`

Every Spring Boot service also uses `spring.jpa.hibernate.ddl-auto=update` and its `DataInitializer` to initialize service data. Auth-service creates no default customer; it creates an initial administrator only when both `SHOPNOVA_ADMIN_EMAIL` and `SHOPNOVA_ADMIN_PASSWORD` are configured.

---

## 10. API Documentation (Key Endpoints)

### AuthService (`http://localhost:8081`)
- `POST /api/auth/register` — Register a new customer
- `POST /api/auth/login` — Authenticate & receive JWT
- `POST /api/auth/logout` — Revoke active JWT
- `GET /api/auth/me` — Get current profile (JWT)
- `PUT /api/auth/profile` — Update profile (JWT)
- `GET /api/auth/admin/stats` — Customer counts (ADMIN)

### ProductService (`http://localhost:8082`)
- `GET /api/products?search=&category=&minPrice=&maxPrice=&sort=` — Search & filter catalog
- `GET /api/products/featured` — Featured homepage products
- `GET /api/products/{id}` — Product details + live stock
- `GET /api/products/categories` — List all 5 categories
- `POST /api/products` / `PUT /api/products/{id}` / `DELETE /api/products/{id}` — Admin CRUD
- `GET /api/products/{id}/reviews` / `POST /api/products/{id}/reviews` — Reviews
- `GET /api/wishlist` / `POST /api/wishlist/items` / `DELETE /api/wishlist/items/{productId}` — Wishlist

### CartService (`http://localhost:8083`)
- `GET /api/cart` — View cart + subtotal/discount/GST/delivery/total
- `POST /api/cart/items` — Add `{ productId, quantity }`
- `PUT /api/cart/items/{productId}` — Update `{ quantity }`
- `DELETE /api/cart/items/{productId}` — Remove item
- `DELETE /api/cart/clear` — Empty cart

### OrderService (`http://localhost:8084`)
- `POST /api/orders/checkout` — Complete orchestrated checkout (supports `idempotencyKey` & `simulateFailure`)
- `GET /api/orders/my-orders` — Customer order history
- `GET /api/orders/number/{orderNumber}` — Order details
- `GET /api/orders/admin/all` / `GET /api/orders/admin/stats` — Admin orders & stats

### PaymentService (`http://localhost:8085`)
- `POST /api/payments/process` — Process mock payment (`COD`, `UPI`, `CARD_MOCK`)
- `GET /api/payments/order/{orderNumber}` — Get payment by order
- `GET /api/payments/my-payments` — Customer payment history
- `GET /api/payments/admin/stats` — Total revenue from `SUCCESS` payments

### InventoryService (`http://localhost:8086`)
- `GET /api/inventory` / `GET /api/inventory/{productId}` — Stock lookup
- `POST /api/inventory/check` — Check list of `{ productId, quantity }`
- `POST /api/inventory/reduce` — Atomically decrement stock
- `PUT /api/inventory/{productId}` — Admin stock update

### DeliveryService (`http://localhost:8087`)
- `POST /api/deliveries` — Create shipment record
- `GET /api/deliveries/order/{orderNumber}` — Full 7-stage tracking timeline
- `GET /api/deliveries/track/{trackingNumber}` — Track by `TRK-...`
- `PUT /api/deliveries/order/{orderNumber}/status` — Admin advance stage & sync OrderService

---

## 11. Account Setup
No default customer or administrator credentials are included. Customers register through the API; an optional administrator is provisioned through the auth-service environment variables described in the root README.

---

## 12. Future Enhancements
- API Gateway (Spring Cloud Gateway) + Service Discovery (Netflix Eureka)
- Asynchronous event bus (Apache Kafka / RabbitMQ) for order & notification events
- Email/SMS order status notifications
- Docker Compose & Kubernetes deployment manifests
- Redis caching for product catalog searches
