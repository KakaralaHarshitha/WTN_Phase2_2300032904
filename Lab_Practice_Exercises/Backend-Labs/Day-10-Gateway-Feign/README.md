# Day 10 — API Gateway, OpenFeign, and LoadBalancer

## Objective

Route client traffic through one API entry point and use typed service-to-service HTTP clients resolved through Eureka.

## Practice

1. Start Eureka and the three domain services, then start `gateway-service` on port `8080`.
2. Call `/api/students` and `/api/courses` through the gateway rather than targeting service ports.
3. Create a mark. `marks-service` uses `StudentClient` and `CourseClient` with service IDs; Spring Cloud LoadBalancer resolves registered instances.
4. Run more than one local instance of a service on distinct ports and observe discovery-based selection.

Use the capstone's Postman collection and README for requests, ports, and `mvn` commands. Gateway routing is configured with `lb://` URIs, not hard-coded service hosts.
