# Day 6 — Swagger / OpenAPI

## Concepts
This lab uses `springdoc-openapi` to generate an OpenAPI 3 description from Spring MVC.
The `/swagger-ui.html` page provides API descriptions, request examples, schemas and Try it out controls.
Controller methods declare `200`, `201`, `204`, `400` and `404` responses where appropriate.

## Prerequisites
- JDK 21
- Maven
- Optional: MySQL 8

## Run
```powershell
cd C:\Users\kakar\Desktop\Wipro-TalentNext-exx\Backend-Labs\Day-06-Swagger
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd test
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run "-Dspring-boot.run.profiles=test"
```

Open:
- Swagger UI: `http://localhost:8089/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8089/v3/api-docs`

H2 is used for Maven tests and the H2 run profile. No MySQL credentials are committed. For MySQL:
```powershell
$env:DB_USER="root"
$env:DB_PASSWORD="YOUR_LOCAL_PASSWORD"
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```

## Beginner test flow
1. Open Swagger UI.
2. Expand `POST /students`.
3. Try this request:
   ```json
   {"studentName":"Asha Rao","email":"asha@example.com","marks":88}
   ```
4. Confirm `201 Created`.
5. Expand `GET /students`, execute, and confirm `200`.
6. Read the response ID, then try `GET /students/{id}` and `DELETE /students/{id}`.
7. Try `GET /students/999999` for `404`, or invalid marks for `400`.
