# Day 2 — Spring Data JPA and MySQL

## Objective

Persist student records using Spring Data JPA and MySQL, and query by department, student name, and minimum marks. Unlike Day 1, data is stored in a relational database and survives an application restart.

## Concepts

- `@Entity` maps a Java class to a database table.
- `@Id` and `@GeneratedValue` mark the primary key and generated ID.
- `JpaRepository<Student, Long>` supplies common CRUD methods.
- A derived query method such as `findByMarksGreaterThan` is translated by Spring Data into a database query.
- `application.properties` supplies connection settings. Credentials can be overridden with environment variables rather than changing source files.

## Run MySQL

There is already a MySQL 8 Windows service listening on port `3306` on this machine. Use your existing MySQL account without putting its password in source control:

```powershell
cd C:\Users\kakar\Desktop\Wipro-TalentNext-exx\Backend-Labs\Day-02-Spring-Data-JPA
$env:DB_USER = "root"
$env:DB_PASSWORD = "YOUR_LOCAL_MYSQL_PASSWORD"
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```

The app creates the `studentdb` database if the configured MySQL account is allowed to create it. Otherwise, connect through MySQL Workbench and run `database/schema.sql` first. Do not send or commit your database password.

The optional Docker Compose file maps a disposable local MySQL container to host port `3307`. Docker Desktop must be running before using it:

```powershell
docker compose up -d
$env:DB_URL = "jdbc:mysql://localhost:3307/studentdb?createDatabaseIfNotExist=true"
$env:DB_USER = "root"
$env:DB_PASSWORD = "root"
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```

For another MySQL configuration, override `DB_URL`, `DB_USER`, and `DB_PASSWORD`.

## Run and test

```powershell
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd test
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```

The API uses port `8085`. The automated tests use an isolated in-memory H2 database, so `mvn test` does not require MySQL.

## API examples

Base URL: `http://localhost:8085`

| Method and URL | Description |
|---|---|
| `GET /students` | List every student |
| `GET /students/1` | Find student with ID 1 |
| `POST /students` | Create a student |
| `PUT /students/1` | Update student 1 |
| `DELETE /students/1` | Delete student 1 |
| `GET /students/department/CSE` | Find students in a department |
| `GET /students/search?name=asha` | Case-insensitive partial name search |
| `GET /students/marks/above?value=80` | Students scoring above 80 |

Example POST body:

```json
{
  "studentName": "Asha Rao",
  "department": "CSE",
  "email": "asha@example.com",
  "marks": 88
}
```

## Troubleshooting

- `Communications link failure`: check that the MySQL Windows service is running, or start Docker Desktop and run `docker compose up -d`.
- `Access denied`: set `DB_USER` and `DB_PASSWORD` for your MySQL account.
- `Address already in use`: for Compose, ensure host port `3307` is free or change the Compose port and `DB_URL` together.
- Duplicate email: email is unique in the database; submit a different address.

## Practice and viva

1. Add a derived query for students whose department begins with a supplied value.
2. How is `findByMarksGreaterThan(80)` translated into a query?
3. What is the difference between `JpaRepository` and a database table?
4. Why do repository tests use H2 while the application is configured for MySQL?
