# Wipro TalentNext Lab Practice Exercises

This folder contains the Wipro TalentNext Full Stack practice exercises, spanning Spring Boot backend labs (Days 1–13), a Spring Boot monolith and microservices reference backend, React, Angular/TypeScript, and Node.js/Express frontend exercises, SQL schemas, Postman collections, documentation, and verification screenshots.

> **Scope note:** This directory preserves the standalone lab exercises and integrated practice applications from `Wipro-TalentNext-exx` with build artifacts (`node_modules`, `target`, `dist`, `.angular`), cache/log files, and local `.env` files excluded.

---

## Topics Covered

- **Spring Boot & REST APIs (Day 1):** Controllers, HTTP methods, status codes, in-memory persistence, MockMvc testing.
- **Spring Data JPA & MySQL (Day 2):** `@Entity`, `JpaRepository`, derived queries, H2 test profile, MySQL configuration, SQL schema, Docker Compose.
- **Advanced JPA (Day 3):** One-to-One (`Student` ↔ `Address`), One-to-Many/Many-to-One (`Department` → `Student`), Many-to-Many (`Student` ↔ `Course`), `Pageable` pagination/sorting, custom JPQL queries.
- **Validation & Exception Handling (Day 4):** Bean Validation (`@Valid`), custom domain exceptions, `@RestControllerAdvice`, structured `ErrorResponse`.
- **Unit & Integration Testing (Day 5):** JUnit 5, Mockito service unit tests, Spring Boot `MockMvc` controller tests.
- **API Documentation (Day 6):** OpenAPI 3 and Swagger UI via `springdoc-openapi`.
- **Monolithic vs. Microservices Architecture (Days 7–10):** Standalone monolith (`backend/monolith`), decomposed microservices (`backend/capstone`), Eureka Service Discovery, Spring Cloud Gateway (`lb://` routing), OpenFeign, and Spring Cloud LoadBalancer.
- **Resilience & JWT Security (Day 11):** Resilience4J circuit-breaker fallbacks and role-based JWT authentication (`ADMIN`, `FACULTY`, `STUDENT`).
- **Event-Driven Messaging (Day 12):** Asynchronous Apache Kafka producer and consumer (`marks.recorded`).
- **GenAI-Assisted Backend Evaluation (Day 13):** Structured prompt templates and verification workflow for test design, stack trace analysis, SQL drafting, and code review.
- **React & JavaScript (Frontend):** React 19, Vite 6, React Router 7 (protected & dynamic nested routes), hooks (`useState`, `useEffect`, `useRef`, `useContext`), controlled/uncontrolled forms, validation, HOC (`withCard`), render props (`MouseTracker`), Context API, and multi-backend REST integration.
- **Angular & TypeScript (Frontend):** Angular 19 standalone components, TypeScript 5.7 interfaces/classes, Angular Material table/sort/pagination/dialogs, `@Input`/`@Output`/`ngOnChanges`, custom attribute directive, reactive & template-driven forms, and `HttpClient` CRUD service.
- **Node.js & Express (Frontend API):** Express 5 student REST API (`GET /api/health`, `GET /api/students`, `POST /api/students`).

---

## Folder Structure

```text
Lab_Practice_Exercises/
├── .gitignore
├── README.md
├── docker-compose.yml                        # MySQL 8.4 + Zookeeper + Kafka stack
├── Backend-Labs/
│   ├── README.md                             # Days 7–12 integrated roadmap
│   ├── Day-01-Spring-REST/                   # In-memory Student REST API + MockMvc test
│   ├── Day-02-Spring-Data-JPA/               # JPA + MySQL/H2 + schema.sql + Compose
│   ├── Day-03-JPA-Advanced/                  # 1:1, 1:N, M:N relations + JPQL + pagination
│   ├── Day-04-Exception-Handling/            # @RestControllerAdvice + Bean Validation
│   ├── Day-05-Testing/                       # JUnit 5 + Mockito + MockMvc tests
│   ├── Day-06-Swagger/                       # OpenAPI 3 / Swagger UI configuration
│   ├── Day-07-Monolithic/                    # Guide for backend/monolith
│   ├── Day-08-Microservices/                 # Guide for backend/capstone service boundaries
│   ├── Day-09-Eureka/                        # Guide for discovery-server
│   ├── Day-10-Gateway-Feign/                 # Guide for gateway-service & OpenFeign clients
│   ├── Day-11-Resilience-Security/           # Guide for Resilience4J & JWT roles
│   ├── Day-12-Kafka/                         # Guide for Kafka marks.recorded events
│   └── Day-13-GenAI-Backend-Evaluation/      # AI evaluation prompts & verification template
├── backend/
│   ├── monolith/                             # Standalone Spring Boot monolith (port 8081)
│   └── capstone/                             # Multi-module Spring Boot microservices reactor
│       ├── discovery-server/                 # Eureka registry (port 8761)
│       ├── gateway-service/                  # Spring Cloud Gateway + JWT filter (port 8080)
│       ├── student-service/                  # Student CRUD + JWT auth issuer (port 8081)
│       ├── course-service/                   # Course CRUD (port 8082)
│       ├── marks-service/                    # Marks CRUD + Feign + Resilience4J + Kafka (port 8083)
│       ├── docker-compose.yml
│       ├── mysql-init.sql
│       └── postman-collection.json
├── frontend/
│   ├── react-app/                            # React 19 + Vite + React Router practical UI
│   ├── angular-app/                          # Angular 19 + TypeScript + Material practical UI
│   └── node-api/                             # Express 5 Student API (port 3001)
├── docs/
│   ├── architecture.md
│   ├── completion-checklist.md
│   ├── demo-recording-checklist.md
│   ├── postman-collection.json
│   ├── react-syllabus-labs.md
│   ├── schema.sql
│   └── viva-questions.md
└── screenshots/                              # Captured UI, Swagger, Eureka, and Gateway evidence
```

---

## Technologies Used

- **Backend:** Java 21, Spring Boot 3.5.0, Spring Cloud 2025.0.0 (Eureka, Gateway, OpenFeign, LoadBalancer, Resilience4J), Spring Data JPA, Spring Security, JJWT 0.12.6, Spring Kafka, `springdoc-openapi` 2.8.8, JUnit 5, Mockito, MockMvc, Maven
- **Frontend:** React 19.1, Vite 6.3, React Router DOM 7.6, Angular 19.2, Angular Material / CDK 19.2, TypeScript 5.7, RxJS 7.8, Node.js, Express 5.1
- **Databases & Messaging:** H2 (in-memory/test), MySQL 8.4, Apache Kafka (`confluentinc/cp-kafka:7.7.1`) + Zookeeper, Docker Compose
- **Testing & Docs:** Maven Surefire, Node built-in test runner (`node --test`), Swagger UI, Postman

---

## How to Run the Exercises

### Prerequisites
- **Java:** JDK 21 and Apache Maven 3.9+
- **Frontend:** Node.js (LTS recommended) and npm
- **Optional Infrastructure:** Docker Desktop (for MySQL and Kafka via `docker-compose.yml`)

### 1. Backend Labs (Days 1–6)
Each of Days 1–6 is an independent Spring Boot Maven project using H2 for automated tests:

```powershell
cd Backend-Labs\Day-01-Spring-REST
mvn test
mvn spring-boot:run
```

Replace `Day-01-Spring-REST` with `Day-02-Spring-Data-JPA`, `Day-03-JPA-Advanced`, `Day-04-Exception-Handling`, `Day-05-Testing`, or `Day-06-Swagger`. For Days 2–6, pass `-Dspring-boot.run.profiles=test` to run the API with in-memory H2, or set `DB_URL`, `DB_USER`, and `DB_PASSWORD` environment variables for MySQL.

### 2. Spring Boot Monolith (Day 7 & Angular Backend)
```powershell
cd backend\monolith
mvn test
mvn spring-boot:run
```
Runs on `http://localhost:8081` with Swagger UI at `/swagger-ui.html`.

### 3. Spring Boot Microservices Reactor (Days 8–12 & React Backend)
Run unit/repository/controller tests across all five modules (uses H2; no Docker/MySQL/Kafka required):
```powershell
cd backend\capstone
mvn test
```
To run the full stack locally, start services in order (`discovery-server` → `student-service` → `course-service` → `marks-service` → `gateway-service`) using `-Dspring-boot.run.profiles=h2` (or `mysql` after starting `docker compose up -d`). See [`backend/capstone/README.md`](./backend/capstone/README.md) for ports, environment variables, and local learning credentials.

### 4. React Practical & Student Portal
```powershell
cd frontend\react-app
npm install
npm test
npm run dev
```
Runs at `http://localhost:5173`. Copy `.env.example` to `.env` if overriding `VITE_API_BASE_URL` or `VITE_AUTH_API_BASE_URL`.

### 5. Angular & TypeScript Practical
Start `backend\monolith` on port `8081`, then:
```powershell
cd frontend\angular-app
npm install
npm start
```
Runs at `http://localhost:4200`.

### 6. Node.js / Express Practice API
```powershell
cd frontend\node-api
npm install
npm run dev
```
Runs at `http://localhost:3001`.

---

## Completion Status

Status below reflects only files verified present in this folder and checks directly observed:

| Exercise / Module | Files Present | Status | Notes |
|---|---|---|---|
| Day 1 — Spring REST | Source, tests, `pom.xml`, `README.md` | Verified (Tests Pass) | `mvn test`: 2/2 tests pass (MockMvc). |
| Day 2 — Spring Data JPA | Source, tests, `schema.sql`, Compose, `pom.xml`, `README.md` | Verified (Tests Pass) | `mvn test`: 2/2 H2 tests pass; MySQL/Docker setup included. |
| Day 3 — Advanced JPA | Source, tests, `schema.sql`, `pom.xml`, `README.md` | Verified (Tests Pass) | `mvn test`: 2/2 H2 tests pass (1:1, 1:N, M:N, JPQL, pagination). |
| Day 4 — Exception Handling | Source, tests, `pom.xml`, `README.md` | Verified (Tests Pass) | `mvn test`: 3/3 H2 tests pass (`@RestControllerAdvice`, validation). |
| Day 5 — Testing | Source, JUnit/Mockito/MockMvc tests, `pom.xml`, `README.md` | Verified (Tests Pass) | `mvn test`: 7/7 tests pass (4 Mockito unit + 3 MockMvc). |
| Day 6 — Swagger / OpenAPI | Source, `OpenApiConfig.java`, tests, `pom.xml`, `README.md` | Verified (Tests Pass) | `mvn test`: 3/3 H2 tests pass (`springdoc-openapi`). |
| Day 7 — Monolithic | Guide `README.md` + `backend/monolith/` | Verified (Tests Pass) | `mvn test`: 4/4 H2 tests pass. |
| Days 8–12 — Microservices, Eureka, Gateway/Feign, Resilience/JWT, Kafka | Guide `README.md`s + `backend/capstone/` | Verified (Reactor Tests Pass; Kafka/MySQL Runtime Pending) | `mvn test` across all 5 modules: 10/10 H2 tests pass; Kafka broker & Docker MySQL runtime verification remain pending per [`docs/completion-checklist.md`](./docs/completion-checklist.md). |
| Day 13 — GenAI Backend Evaluation | `README.md` | Present (Reference Guide) | Evaluation prompts and verification record template. |
| React Practical (`frontend/react-app`) | Source, tests, Vite config, `.env.example`, `README.md` | Verified (Unit Tests Pass) | `node --test frontend/react-app/src/api.test.js`: 5/5 tests pass. |
| Angular / TypeScript Practical (`frontend/angular-app`) | Standalone components, directive, service, models, `README.md` | Present (Source Complete) | Clean source copied without `node_modules` or `dist`. |
| Node / Express API (`frontend/node-api`) | `src/server.js`, `package.json`, `package-lock.json` | Verified (Syntax Check Passes) | `node --check src/server.js` passes; clean source copied without `node_modules`. |
| Docs & Screenshots (`docs/`, `screenshots/`) | 7 docs files + 9 PNG screenshots | Present (Postman/DB/Kafka Captures Pending) | See [`docs/demo-recording-checklist.md`](./docs/demo-recording-checklist.md) for remaining manual verification steps. |
