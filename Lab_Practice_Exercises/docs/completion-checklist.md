# Completion Checklist

**Overall status: IN PROGRESS — do not submit as fully complete yet.** The live local checks below were performed with H2 and alternate ports. Docker/MySQL, Kafka delivery, an actual Postman run, several requested screenshots, and a safe Wipro Git remote remain outstanding.

| Syllabus area | Status and verification |
|---|---|
| Java and Spring Boot REST APIs | CRUD labs and runnable monolith implemented; Days 1–6 tests pass. |
| Spring Data JPA and MySQL | Repositories, queries, SQL, and MySQL configuration implemented; H2 tests pass. Native MySQL listens on `3306`, but credentials and live application connectivity were not verified. Docker Compose MySQL was not started. |
| Advanced JPA and relationships | One-to-one, one-to-many, many-to-many, pagination, sorting, and custom queries implemented; tests pass. |
| Exception handling and validation | Implemented with focused API tests. |
| JUnit and Mockito | Unit and MockMvc tests implemented; tested in the backend labs and capstone. |
| Swagger and OpenAPI | Configured for the monolith and capstone services. |
| Monolithic architecture | Separate monolith app and Day 7 guide implemented. |
| Microservices, Eureka, Gateway, Feign, LoadBalancer | Discovery plus Student, Course, Marks, and Gateway processes ran locally. Eureka showed all four registered services `UP`; Gateway routes and live Feign reference lookups were exercised. |
| Resilience4J and Kafka | Invalid/unavailable student reference caused the expected `503` fallback. Kafka publishing is asynchronous, but broker availability and producer-to-consumer delivery were not verified because port `9092` was unavailable. |
| JWT and roles | Admin, Faculty, and Student logins and role checks were exercised through the Gateway. Observed outcomes included unauthenticated `401`, authorized `200`, Student cross-record `403`, and prohibited Faculty/Student writes. |
| React fundamentals, hooks, forms, HOC, render props, Context, routing | Interactive React practicals implemented; five Node tests and production build pass. |
| React/Spring integration and capstone UI | Live React login/dashboard and Student, Course, and Marks CRUD were exercised against the Gateway. Deleted test Student/Course IDs returned `404`; the Marks list was empty after cleanup. |
| Node.js | Express student API health returned `200`; student list/create/read were exercised. |
| TypeScript and Angular | Angular production build passed. Live Angular Student create/read/update/delete was exercised against the monolith. |
| Student Management capstone | Backend services, SQL/Compose configuration, Postman collection, docs, React UI, and role-based JWT are present. The complete Maven reactor passed with JDK 21/Maven 3.9.12: 10 tests, zero failures. |
| Postman and evidence | Capstone collection now includes ordered login, role, and CRUD requests. It was not executed in Postman. Genuine browser screenshots are saved; Postman, Kafka, and direct database-console screenshots remain outstanding. |
| Git submission | Not done. The Wipro folder resolves to `C:\` and the remote is the unrelated IDP repository; the root worktree contains unrelated changes. Do not stage, commit, or push until the correct Wipro Git root/remote is supplied. |

## Environment notes

- Live local processes used ports: Eureka `8761`, Student `8091`, Course `8092`, Marks `8093`, Gateway `8090`, monolith `8081`, React `5176`, Angular `4200`, and Node `3001`. The standard capstone ports remain documented in its README; alternate ports avoided existing listeners.
- Docker Engine was not responding, so Docker Compose MySQL/Kafka services were not started. Native MySQL's listening port alone does not prove database credentials or application connectivity.
- Kafka was not listening on `9092`; asynchronous publish only prevents the API request from waiting on an unavailable broker and is not evidence of message delivery.
- The full capstone reactor test command succeeded using the installed Maven 3.9.12 executable and JDK 21: 10 tests, zero failures. Maven is not on `PATH`; use `C:\Users\kakar\.maven\maven-3.9.12\bin\mvn.cmd` or add its `bin` directory to `PATH`.
- Genuine screenshots: [React Students](../screenshots/react-students-crud.png), [React Courses](../screenshots/react-courses-crud.png), [React Marks](../screenshots/react-marks-crud.png), [Angular Students](../screenshots/angular-student-crud.png), [Student Swagger UI](../screenshots/swagger-student-service.png), [Eureka registrations](../screenshots/eureka-registrations.png), [authorized Gateway response / live Student record](../screenshots/gateway-authorized-students-200.png), [unauthorized Gateway response](../screenshots/gateway-unauthenticated-401.png), and [Student JWT forbidden response](../screenshots/jwt-student-forbidden-403.png). The temporary React screenshot records were deleted after capture.
- Angular dependencies report 44 npm audit findings (3 critical, 17 high, 22 moderate, 2 low). A forced fix was not applied because it would require breaking framework upgrades.
- The available Node.js 23 release is non-LTS and prints a warning.

See [demo-recording-checklist.md](./demo-recording-checklist.md) for precise remaining validation steps.
