# Day 7 — Monolithic Spring Boot service

## Objective

See how REST controllers, validation, JPA persistence, and application configuration can live in one deployable application. The preserved learning example is [`backend/monolith`](../../backend/monolith); this lab does not alter it.

## Run and practice

```powershell
cd backend\monolith
mvn test
mvn spring-boot:run
```

Default port is `8081`; OpenAPI is available at `/swagger-ui/index.html`. Inspect the controller → repository → entity path for a request. Extend one endpoint with request validation, return `404` for a missing ID, and add an H2-backed repository test. Compare the monolith's single process/database with the capstone's three data-owning services in [`backend/capstone`](../../backend/capstone/README.md).

## Checkpoint

Explain which changes require redeploying the monolith and why sharing one schema is simpler initially but can couple independently changing domains.
