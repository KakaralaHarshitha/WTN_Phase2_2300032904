# ShopNova — Online Shopping and E-Commerce Platform

**Wipro TalentNext Phase 2 Capstone Project**

ShopNova is a full-stack Online Shopping and E-Commerce Platform built using a **7-microservice Spring Boot backend**, **MySQL 8.0** (one isolated database schema per service), and a responsive **React.js + Vite** storefront.

---

## Technologies Used

### Backend
- **Java 25 (JDK 25 LTS)** (`<java.version>25</java.version>` across all 7 services)
- **Spring Boot 3.5.16**
- **Spring Web** (REST APIs & inter-service `RestTemplate` communication)
- **Spring Data JPA / Hibernate** (ORM & schema auto-update)
- **Spring Security** (stateless JWT authentication & role-based access control)
- **JJWT 0.12.5** (JWT signing & verification)
- **Bean Validation** (`spring-boot-starter-validation`)
- **MySQL Connector/J 8.3.0**
- **Maven**

### Frontend
- **React 18.3.1** & **React DOM 18.3.1**
- **Vite 5.4.11**
- **React Router DOM 6.28.0**
- **Lucide React 0.460.0**
- Responsive HTML5, CSS3 & JavaScript (ES Modules)

### Database & Tooling
- **MySQL 8.0** (7 separate schemas)
- **Postman Collection** (`documentation/ShopNova_Postman_Collection.json`)
- **PowerShell launcher script** (`backend/start-all-services.ps1`)

---

## Key Features

### Customer Features
- Account registration, login, logout (with server-side JWT revocation), and profile management
- Browse **18 seeded sample products** across **5 categories** (*Electronics*, *Fashion*, *Home Appliances*, *Books*, *Accessories*)
- Search by keyword, filter by category & price range, and sort results
- Product details page with live stock count, ratings, and verified customer reviews
- Persistent **Wishlist** (add/remove/move to cart)
- Persistent **Shopping Cart** with quantity controls and automatic calculation of subtotal, 5% discount (orders ≥ ₹5,000), free delivery (≥ ₹999 after discount), 18% GST, and total
- Checkout with shipping address validation and **idempotency key** protection to prevent duplicate orders
- **Simulated Payment Gateway** supporting `COD`, `UPI`, and `CARD_MOCK` plus a **Simulate Payment Failure** toggle (failed payments never reduce inventory or clear the cart; no real card numbers or CVVs are collected or stored)
- Unique order IDs (`ORD-...`), transaction IDs (`TXN-...`), and tracking numbers (`TRK-...`)
- **7-stage Order Tracking timeline**: *Order Placed → Payment Confirmed → Processing → Packed → Shipped → Out for Delivery → Delivered*
- Submit product reviews after delivery

### Admin Features
- Dashboard KPIs: total products, total customers, total orders, and total revenue from `SUCCESS` mock payments
- Add, edit, and soft-delete products (with automatic inventory sync)
- Manage product inventory quantities and monitor low-stock alerts
- View all customer orders and simulated payment transactions
- Update order delivery stage (automatically synced between `DeliveryService` and `OrderService`)

---

## System Architecture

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
    CART -->|"product info/price"| PROD
    CART -->|"check stock"| INV
    ORD -->|"load & clear cart"| CART
    ORD -->|"check & reduce stock"| INV
    ORD -->|"process mock payment"| PAY
    ORD -->|"create shipment"| DEL
    DEL -->|"sync order stage"| ORD
```

### Microservices & Port Allocation

| Service | Port | MySQL Schema | Health Check | Responsibility |
|---|---|---|---|---|
| **AuthService** | `8081` | `ecommerce_auth_db` | `GET /api/auth/health` | Register, login, logout (revoked tokens), BCrypt, JWT, roles (`CUSTOMER`/`ADMIN`), profile |
| **ProductService** | `8082` | `ecommerce_product_db` | `GET /api/products/health` | Product CRUD, categories, search/price filter/sort, wishlist, reviews |
| **CartService** | `8083` | `ecommerce_cart_db` | `GET /api/cart/health` | Persistent cart, quantity controls, subtotal/discount/delivery/GST/total |
| **OrderService** | `8084` | `ecommerce_order_db` | `GET /api/orders/health` | Checkout orchestration, idempotency, unique `ORD-...` IDs, order history |
| **PaymentService** | `8085` | `ecommerce_payment_db` | `GET /api/payments/health` | Simulated payment gateway (`COD`, `UPI`, `CARD_MOCK`), `TXN-...` IDs, failure & refund handling |
| **InventoryService** | `8086` | `ecommerce_inventory_db` | `GET /api/inventory/health` | Stock lookup, availability checks, optimistic locking (`@Version`), atomic reduce/restore |
| **DeliveryService** | `8087` | `ecommerce_delivery_db` | `GET /api/deliveries/health` | Tracking numbers (`TRK-...`), 7-stage fulfillment timeline, status updates |
| **React Frontend** | `5173` | — | `http://localhost:5173` | Responsive SPA (15 Customer + Admin pages) |

---

## Project Structure

```text
Capstone_Project/
├── .env.example                      # Environment variable placeholders (no real secrets)
├── .gitignore
├── README.md
├── backend/
│   ├── auth-service/                 # Port 8081 (19 Java files)
│   ├── product-service/              # Port 8082 (22 Java files)
│   ├── cart-service/                 # Port 8083 (10 Java files)
│   ├── order-service/                # Port 8084 (10 Java files)
│   ├── payment-service/              # Port 8085 (9 Java files)
│   ├── inventory-service/            # Port 8086 (9 Java files)
│   ├── delivery-service/             # Port 8087 (10 Java files)
│   └── start-all-services.ps1        # Windows PowerShell launcher for all 7 services
├── database/
│   ├── 01_create_databases.sql       # Creates all 7 MySQL schemas
│   └── 02_full_schema_and_seed.sql   # Complete SQL schema reference DDL
├── documentation/
│   ├── PROJECT_DOCUMENTATION.md      # Abstract, architecture, ER/use case diagrams, API list
│   └── ShopNova_Postman_Collection.json
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── api.js                    # Unified REST client for all 7 microservices
        ├── App.jsx                   # Routes for all 15 pages
        ├── index.css                 # Responsive design system
        ├── main.jsx
        ├── components/               # Navbar, Footer, ProductCard
        ├── context/                  # ShopContext (Auth, Cart, Wishlist, Toasts)
        └── pages/                    # Home, Login, Register, Products, ProductDetails,
                                      # SearchResults, Cart, Wishlist, Checkout, Payment,
                                      # OrderConfirmation, MyOrders, OrderTracking,
                                      # Profile, AdminDashboard
```

---

## Setup & How to Run

### Prerequisites
- **JDK 25 (LTS)** (`java -version` should report 25)
- **Apache Maven 3.6.3+**
- **MySQL 8.0** running on `localhost:3306`
- **Node.js 18+** & **npm**

### 1. Create MySQL Databases
Run `database/01_create_databases.sql` in MySQL Workbench or via CLI (each service also uses `createDatabaseIfNotExist=true` and `spring.jpa.hibernate.ddl-auto=update`):
```bash
mysql -u root -p < database/01_create_databases.sql
```
Product categories, 18 sample products, sample reviews, and matching inventory records are automatically seeded on first startup by `DataInitializer` in `product-service` and `inventory-service`.

### 2. Configure Environment Variables (Required)
No real secrets or default account passwords are committed to this repository. See `.env.example` for placeholder names. Note that Spring Boot does **not** auto-load `.env` files — export the variables in your terminal before launching the services.

Every microservice must share the **same** `JWT_SECRET` (at least 32 random bytes, Base64-encoded):

```powershell
# MySQL credentials (defaults to root/root if omitted)
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"

# Required shared JWT secret (32+ bytes)
$bytes = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)

# Optional: provision an initial Admin account in auth-service
$env:SHOPNOVA_ADMIN_EMAIL = Read-Host "Administrator email"
$secureAdminPassword = Read-Host "Administrator password" -AsSecureString
$env:SHOPNOVA_ADMIN_PASSWORD = (New-Object System.Net.NetworkCredential("", $secureAdminPassword)).Password
```

No default customer account is created automatically; customers register directly via `/register` or `POST /api/auth/register`.

### 3. Build & Start All 7 Backend Microservices
**Option A — One-click PowerShell launcher (Windows):**
```powershell
cd backend
.\start-all-services.ps1
```
*(If `JWT_SECRET` is not already set in the session, `start-all-services.ps1` generates a random session secret shared across all 7 launched windows.)*

**Option B — Individual terminals:**
```bash
cd backend/auth-service && mvn spring-boot:run
cd backend/product-service && mvn spring-boot:run
cd backend/cart-service && mvn spring-boot:run
cd backend/order-service && mvn spring-boot:run
cd backend/payment-service && mvn spring-boot:run
cd backend/inventory-service && mvn spring-boot:run
cd backend/delivery-service && mvn spring-boot:run
```

Verify health endpoints once started:
`http://localhost:8081/api/auth/health` through `http://localhost:8087/api/deliveries/health`.

### 4. Start the React Frontend
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## Three-Product Purchase Workflow Demo
1. Open `http://localhost:5173` and **Register** a new customer account.
2. Browse **Products**, try the **Search Bar** and **Price Filter**, and save items to **Wishlist**.
3. Add **three different products** to the **Cart**, update quantities, and verify the live subtotal, 5% discount, free delivery, 18% GST, and total.
4. Proceed to **Checkout**, enter delivery details, and continue to **Payment**.
5. *(Failure safety check)* Enable **Simulate Payment Failure**, submit, and verify stock is unchanged and cart items remain intact.
6. Disable failure mode, choose **Mock UPI** or **Mock Card** (or **COD**), and place the order.
7. View **Order Confirmation** (`ORD-...`, `TXN-...`, `TRK-...`) and open **Track Order**.
8. Sign in with your provisioned **Admin** account, inspect KPIs/reduced inventory in **Admin Dashboard**, and advance the delivery stage through **Delivered**.
9. Return to **My Orders** as the customer and submit a product review.

---

## Verification Status & Remaining Work

To keep this README accurate and transparent:
- **Included & Verified Structurally:** All 7 Spring Boot microservice source trees (`pom.xml`, controllers, services, repositories, entities, security configs), React/Vite frontend (15 pages, components, context, API client), SQL schema scripts, Postman collection, `.env.example`, and `.gitignore` are present and scanned with no hardcoded passwords, `.env`, `node_modules`, `target`, `dist`, or `build` artifacts.
- **Not Yet Verified on the Current Java 25 / Spring Boot 3.5.16 Refactor:** End-to-end runtime testing and frontend smoke testing were previously run on an earlier Spring Boot 3.3.0 / Java 17-21 iteration. After the upgrade to **Spring Boot 3.5.16 / Java 25** and removal of hardcoded `JWT_SECRET` / default seeded accounts, a full fresh end-to-end verification pass (checkout, failure handling, inventory reduction, 7-stage tracking, admin bootstrap login, and reviews) still needs to be re-run in a live environment.
- **Automated Tests:** No unit or integration test classes (`src/test/`) are currently included in the backend microservices or frontend. Adding JUnit/MockMvc and React component tests is recommended as next work.
- **Documentation Sync:** `documentation/PROJECT_DOCUMENTATION.md` and `documentation/ShopNova_Postman_Collection.json` should be reviewed and updated if needed to match the environment-based admin bootstrap and current Java 25 configuration.

---

## Disclaimer
All payment flows (`COD`, `UPI`, `CARD_MOCK`) are strictly **simulated** for academic demonstration. Never enter real credit/debit card details, CVVs, or banking credentials.
