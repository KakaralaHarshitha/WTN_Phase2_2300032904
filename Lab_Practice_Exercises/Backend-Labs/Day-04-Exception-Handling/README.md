# Day 4 — Exception Handling

## Concepts
This lab demonstrates request validation, custom exceptions and a `@RestControllerAdvice` response handler.
It includes `StudentNotFoundException`, `DuplicateStudentException`, `InvalidMarksException`, Bean Validation
annotations and a consistent JSON `ErrorResponse`.

## Prerequisites
- JDK 21
- Maven
- Optional: MySQL 8

## Run
```powershell
cd C:\Users\kakar\Desktop\Wipro-TalentNext-exx\Backend-Labs\Day-04-Exception-Handling
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd test
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run "-Dspring-boot.run.profiles=test"
```

The test profile uses H2, so no database account is needed for beginner practice. For MySQL, set environment
variables (never commit the password):
```powershell
$env:DB_USER="root"
$env:DB_PASSWORD="YOUR_LOCAL_PASSWORD"
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```
Default port: `8087`.

## Test endpoints
Create a valid student:
```json
POST /students
{"studentName":"Asha Rao","email":"asha@example.com","marks":88}
```
Expected: `201 Created`.

Try:
- `GET /students/999` -> `404`, custom not-found JSON.
- Duplicate email -> `400`, `DuplicateStudentException`.
- `POST` with `marks:-1` or `marks:101` -> `400`, invalid-marks JSON.
- Blank name or malformed email -> `400`, validation `fieldErrors`.
- `DELETE /students/999` -> `404`.
