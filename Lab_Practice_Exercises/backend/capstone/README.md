# Backend services capstone

The capstone is a Java 21 / Spring Boot 3.5.0 Maven reactor. Spring Cloud 2025.0.0 provides discovery, gateway, Feign, LoadBalancer, and circuit-breaker integration. It is intentionally split into real runnable processes while keeping the lab exercises concise.

## Architecture and ports

| Start order | App | Port | Responsibility |
|---|---|---:|---|
| 1 | `discovery-server` | 8761 | Eureka registry |
| 2 | `student-service` | 8081 | Student CRUD and local demo login/token issuer |
| 3 | `course-service` | 8082 | Course CRUD |
| 4 | `marks-service` | 8083 | Mark CRUD, Feign lookups, circuit-breaker fallback, Kafka producer/consumer |
| 5 | `gateway-service` | 8080 | JWT-checked entry point and service routes |

The marks service stores foreign IDs rather than cross-database JPA relations. It confirms student/course existence over Eureka-discovered OpenFeign clients. The lookup fallback returns unavailable and mark creation responds `503` rather than storing an orphan. `marks.recorded` events are published on create and logged by the consumer.

```mermaid
flowchart LR
  Client --> Gateway
  Gateway -->|JWT validated, lb://| Student
  Gateway -->|JWT validated, lb://| Course
  Gateway -->|JWT validated, lb://| Marks
  Student --> StudentDB[(students DB)]
  Course --> CourseDB[(courses DB)]
  Marks --> MarksDB[(marks DB)]
  Marks -->|Feign + LoadBalancer / Resilience4J| Student
  Marks -->|Feign + LoadBalancer / Resilience4J| Course
  Marks -->|marks.recorded| Kafka
  Kafka --> Consumer[Marks event consumer]
  Student -. registers .-> Eureka
  Course -. registers .-> Eureka
  Marks -. registers .-> Eureka
  Gateway -. discovers .-> Eureka
```

## Run and test

Requirements: JDK 21, Maven 3.9+, and Docker Compose only if using the local infrastructure. From the repository root:

```powershell
cd backend\capstone
mvn test
```

Tests use H2 and do not require MySQL, Kafka, or a running Eureka registry. For local infra, from `backend\capstone`:

```powershell
docker compose up -d
$env:DB_USER = "root"
$env:DB_PASSWORD = "root-dev-only"
$env:DB_URL = "jdbc:mysql://localhost:3307/wipro_students?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
mvn -pl student-service spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

Open another terminal per app. Course and marks use their own schema:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3307/wipro_courses?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
mvn -pl course-service spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3307/wipro_marks?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
mvn -pl marks-service spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

Alternatively run each `mvn -pl <module> spring-boot:run "-Dspring-boot.run.profiles=h2"` using H2 (data is in-memory). Start `discovery-server` first and the gateway after the three services. The registry UI is `http://localhost:8761`.

During the latest live integration run, existing listeners required alternate service ports: Student `8091`, Course `8092`, Marks `8093`, and Gateway `8090`. Eureka remained on `8761`. React ran on `5176` because its default ports were occupied. These are runtime overrides for that machine; the defaults in the table remain the normal configuration.

## Authentication and API

All public client traffic should go through `http://localhost:8080`. Login is `POST /api/auth/login`; local accounts are `admin` / `admin-dev-only`, `faculty` / `faculty-dev-only`, and `student` / `student-dev-only`. Pass the returned token as `Authorization: Bearer <accessToken>`. These credentials are for local learning only. Set `JWT_SECRET` (the same value in all four app processes, at least 32 characters) and `ADMIN_PASSWORD`, `FACULTY_PASSWORD`, and `STUDENT_PASSWORD` before use outside a disposable local exercise. Do not deploy the example defaults; production should use managed signing keys and identity-backed users.

Only ADMIN can write/delete students and courses. ADMIN and FACULTY can read and write marks. STUDENT can read marks only for the demo student ID `1`; the local `student` login is mapped to that ID. Student/course GET endpoints are intentionally public at the service layer for internal Feign lookups; the gateway requires a valid JWT for outside callers. This fixed local identity is a learning example, not a production user store. Do not expose service ports directly in a deployment.

- Students: `GET/POST /api/students`, `GET/PUT/DELETE /api/students/{id}`
- Courses: `GET/POST /api/courses`, `GET/PUT/DELETE /api/courses/{id}`
- Marks: `GET /api/marks`, `GET /api/marks/{id}`, `GET /api/marks/student/{studentId}`, `POST/PUT/DELETE /api/marks`
- API docs: `/swagger-ui/index.html` on services (`8081`, `8082`, `8083`)

Example:

```json
{"studentId":1,"courseId":1,"assessment":"Quiz 1","score":18,"maxScore":20}
```

Use the importable [`postman-collection.json`](postman-collection.json). Its ordered requests save the Admin token and IDs as collection variables, exercise Student/Course/Marks CRUD and role restrictions, and clean up the records. Its default `baseUrl` is `http://localhost:8080`; set it to `http://localhost:8090` when using the alternate ports from the latest live run. The collection was updated but has not yet been run in Postman.

## Current verification limits

The complete Maven reactor test run passed with JDK 21 and Maven 3.9.12: 10 tests, zero failures. Eureka registration, Gateway JWT/routing, role responses, React and Angular CRUD, Node health/student create/read, and Feign reference lookups were exercised live. Screenshots and exact results are listed in the repository's [completion checklist](../../docs/completion-checklist.md).

Docker Engine was unavailable. Although native MySQL listens on `3306`, no credentials were supplied or tested and Compose MySQL on `3307` was not started. Kafka was not listening on `9092`, so event delivery to the consumer remains unverified. To verify both, start Docker Desktop, run `docker compose up -d mysql zookeeper kafka` from this directory, configure each service's `DB_URL`, `DB_USER`, and `DB_PASSWORD`, and restart services with the `mysql` profile. For Kafka, set `KAFKA_BOOTSTRAP_SERVERS=localhost:9092` and `KAFKA_CONSUMER_ENABLED=true` before restarting Marks; create a mark and confirm the consumer log reports the received event. Do not treat an HTTP `201` alone as Kafka evidence.

## Local credentials and shutdown

The Compose MySQL password default `root-dev-only` is deliberately a disposable development credential, not a production secret. Override `MYSQL_ROOT_PASSWORD` locally if desired and set `DB_PASSWORD` to match. For all real deployments inject credentials via a secret manager/environment and configure TLS and key rotation. Stop dependencies with `docker compose down`; `docker compose down -v` also removes the local MySQL data.
