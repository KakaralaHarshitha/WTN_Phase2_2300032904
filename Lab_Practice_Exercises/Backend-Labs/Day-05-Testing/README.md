# Day 5 — Testing

## Concepts
This lab practices unit testing with JUnit 5 and Mockito, plus controller integration testing with MockMvc.
The service test mocks `StudentRepository`; the MockMvc test starts the Spring context and uses H2.

## Run
```powershell
cd C:\Users\kakar\Desktop\Wipro-TalentNext-exx\Backend-Labs\Day-05-Testing
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd test
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run "-Dspring-boot.run.profiles=test"
```

Tests activate `test` automatically, so H2 is used and MySQL is not required. Default server port: `8088`.
For MySQL, set `DB_USER` and `DB_PASSWORD`, then run without `-Dspring-boot.run.profiles=test`.

## Test endpoints
```json
POST /students
{"studentName":"Asha Rao","email":"asha@example.com","marks":88}
```
- `201` for a valid create.
- `400` for blank name, invalid email or marks outside 0–100.
- `404` for an unknown ID.
- `GET /students` lists all created students.

## Inspect test reports
After `mvn test`, open:
- `target/surefire-reports/`
- `target/surefire-reports/com.wipro.talentnext.lab.day05.StudentServiceTest.txt`
- `target/surefire-reports/com.wipro.talentnext.lab.day05.StudentControllerTest.txt`
