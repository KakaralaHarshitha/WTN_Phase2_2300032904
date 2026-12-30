# Demo Recording and Remaining Validation Checklist

**Do not present the project as fully complete until the remaining blocked checks below have evidence.**

## Evidence already captured

These are genuine screenshots from the live local browser pages:

- [React Marks CRUD page](../screenshots/react-marks-crud.png)
- [React Students page with live record](../screenshots/react-students-crud.png)
- [React Courses page with live record](../screenshots/react-courses-crud.png)
- [Angular Student page](../screenshots/angular-student-crud.png)
- [Student service Swagger UI](../screenshots/swagger-student-service.png)
- [Eureka service registrations](../screenshots/eureka-registrations.png)
- [Authorized Gateway Student response](../screenshots/gateway-authorized-students-200.png)
- [Unauthenticated Gateway response](../screenshots/gateway-unauthenticated-401.png)
- [Student JWT forbidden response](../screenshots/jwt-student-forbidden-403.png)

The authorized Gateway response contains a live Student record backed by the service's H2 database. It is not a direct database-console screenshot. The React Student/Course/Marks screenshots were captured with temporary records, which were then deleted and verified absent. The Angular page was captured after its test Student was removed.

## Remaining screenshots (capture only after real execution)

- [ ] Postman Runner showing the imported capstone collection's passing login, role, Student/Course/Marks CRUD, and cleanup requests.
- [ ] Database client/console showing records after a successful MySQL connection. Do not substitute an API response and label it a database-console screenshot.
- [ ] Kafka producer and consumer evidence: a Marks create request plus the broker/consumer log showing the corresponding `marks.recorded` event.

## Manual steps for unavailable infrastructure

### Maven test rerun

The full capstone reactor test suite has passed: 10 tests, zero failures, on JDK 21 and Maven 3.9.12. Maven is installed at `C:\Users\kakar\.maven\maven-3.9.12\bin` but is not on `PATH`; no `mvnw.cmd` is present. From `backend\capstone`, rerun with:

```powershell
& "$env:USERPROFILE\.maven\maven-3.9.12\bin\mvn.cmd" test
```

The monolith's four tests, React's five tests/build, and Angular's production build also passed in the earlier validation run.

### MySQL via Docker Compose

1. Install/start Docker Desktop and wait until Docker Engine is running.
2. In `backend\capstone`, run `docker compose up -d mysql` and verify `docker compose ps` reports MySQL healthy on host port `3307`.
3. Use the configured local development credentials (or set your own `MYSQL_ROOT_PASSWORD` and matching `DB_PASSWORD`). Never use these sample credentials outside local development.
4. For each Student/Course/Marks service, set `DB_URL` to its corresponding `wipro_students`, `wipro_courses`, or `wipro_marks` schema at `localhost:3307`, set `DB_USER` and `DB_PASSWORD`, and start it with the `mysql` Spring profile.
5. Re-run create/read/update/delete through the Gateway, verify application startup has no datasource errors, and query the tables with a MySQL client. Save the genuine client result as the database-record screenshot.

Native MySQL is already listening on `3306`, but its credentials were not supplied or tested. Do not guess passwords or claim MySQL is verified from the listening port alone.

### Kafka producer and consumer

1. With Docker Engine running, start `docker compose up -d zookeeper kafka` from `backend\capstone`.
2. Verify `Test-NetConnection localhost -Port 9092` succeeds.
3. Start/restart Marks with `KAFKA_BOOTSTRAP_SERVERS=localhost:9092` and `KAFKA_CONSUMER_ENABLED=true`.
4. Create a mark through the Gateway. Capture both the request/result and the Marks consumer log showing the matching event. An HTTP `201` only proves the API accepted the request; it does not prove Kafka delivery.

Kafka was not listening on `9092` during the live run. The producer is asynchronous so an unavailable broker does not block the API request; this is not delivery evidence.

### Postman collection

1. Open Postman and import `backend\capstone\postman-collection.json`.
2. Set the collection variable `baseUrl` to `http://localhost:8090` for the currently running alternate-port Gateway, or `http://localhost:8080` for the documented default.
3. Run the collection in order. Login requests populate token variables; create requests populate IDs; final requests delete the created records.
4. Confirm every assertion passes, then capture the actual Postman Runner and individual CRUD response evidence. The collection was updated but not run in Postman during this session.

The collection is a test aid, not evidence that Postman has executed.

## Final submission gate

- [x] Re-run the complete capstone test suite (10 passing, zero failures).
- [ ] Complete MySQL and Kafka checks if those infrastructure components are required.
- [ ] Run the Postman collection and capture its real results.
- [ ] Capture the remaining database and Kafka screenshots only after those services work.
- [ ] Confirm the correct Wipro Git root and remote. The current project folder resolves to `C:\`, and `origin` points to `KakaralaHarshitha/intelligent-document-processing-for-forms`; its worktree contains unrelated changes. Do not stage, commit, or push until a dedicated Wipro repository root/remote is provided.
- [ ] Update [completion-checklist.md](./completion-checklist.md) with new evidence and blockers before declaring completion.
