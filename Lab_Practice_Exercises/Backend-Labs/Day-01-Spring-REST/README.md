# Day 1 — Spring REST API Fundamentals

## A. Objective

Build and run a small Student REST API. It supports listing, finding, creating, updating and deleting students.

## B. Concepts

- **REST** uses URLs to identify resources and HTTP methods to describe operations.
- `GET` reads; `POST` creates; `PUT` replaces/updates; `DELETE` removes.
- JSON is the request/response format.
- HTTP status codes communicate the outcome: `200`, `201`, `204`, and `404`.
- The app stores data in memory for this first exercise. Restarting it clears the list; database persistence is a later lab.

## C. Prerequisites

Java 21 and Maven. Maven in this workspace is installed at `C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd`.

## D. Folder structure

```text
src/main/java/com/wipro/talentnext/lab/day01/
  Day01Application.java
  controller/StudentController.java
  model/Student.java
  store/InMemoryStudentStore.java
src/main/resources/application.properties
src/test/java/com/wipro/talentnext/lab/day01/StudentControllerTest.java
```

## E–F. Setup and implementation

The Maven file adds Spring Web for REST and Spring Boot Test for tests. `Student` is a plain Java object that Jackson converts between JSON and Java. `InMemoryStudentStore` temporarily stores the objects and generates IDs. `StudentController` maps the five HTTP routes to those store operations. Constructor injection gives the controller the store it needs.

The API is deliberately separate from the capstone backend, so this first exercise can be studied without changing the existing application.

## G. Example student JSON

```json
{
  "studentName": "Asha Rao",
  "department": "CSE",
  "email": "asha@example.com",
  "marks": 88
}
```

## H. How the routes work

| Method and URL | Purpose | Successful response |
|---|---|---|
| `GET /students` | List students | `200 OK`, JSON array |
| `GET /students/{id}` | Find by ID | `200 OK`; unknown ID returns `404` |
| `POST /students` | Create from JSON | `201 Created`, created student and generated ID |
| `PUT /students/{id}` | Replace student fields | `200 OK`; unknown ID returns `404` |
| `DELETE /students/{id}` | Delete by ID | `204 No Content`; unknown ID returns `404` |

The path ID in a `PUT` request is authoritative; the ID in the request body is ignored.

## I. Commands

Open PowerShell in this folder:

```powershell
cd C:\Users\kakar\Desktop\Wipro-TalentNext-exx\Backend-Labs\Day-01-Spring-REST
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd test
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```

The lab listens on port `8084` to avoid the other workspace services on ports `8081`, `4200`, and `5173`.

## J. Expected output

Maven tests should report `BUILD SUCCESS`. After starting, the API is available at `http://localhost:8084/students`. A fresh `GET` returns `[]`.

## K. Postman

Create requests with base URL `http://localhost:8084`:

1. `GET /students` — expect `200` and `[]`.
2. `POST /students` with the JSON above — expect `201` and a generated `studentId`.
3. `GET /students/1` — expect the new student.
4. `PUT /students/1` with changed fields, such as `"marks": 92` — expect `200`.
5. `DELETE /students/1` — expect `204`.
6. `GET /students/1` — expect `404`.

Set `Content-Type: application/json` for `POST` and `PUT`.

## L. Common errors

- **Connection refused:** start the application and use port `8084`.
- **404 for an existing URL:** confirm the path begins `/students`, not `/api/students`.
- **400 Bad Request:** make sure the request body is valid JSON and the header is `Content-Type: application/json`.
- **Maven not found:** use the full `mvn.cmd` path shown above.
- **Student disappears after restart:** expected for an in-memory lab; persistent storage is covered in Day 2.

## M. Practice

1. Add a `year` property to `Student` and test it through POST and GET.
2. Change a student's marks with PUT and verify the returned JSON.
3. Try requesting and deleting an ID that does not exist. What status should the API return?

## N. Viva

**Why use `GET` instead of `POST` to list students?** GET is for retrieving resources and does not change server state.

**What does `201 Created` mean?** The server successfully created a resource.

**Why does the response include `studentId`?** The server generates an identifier so the client can retrieve or update that student.

**What is the difference between `404` and `500`?** `404` means the requested resource was not found; `500` means an unexpected server failure.

## O. Git

From the repository root, review and commit this lab when you are ready:

```powershell
git add Backend-Labs/Day-01-Spring-REST
git commit -m "Add Day 1 Spring REST practical"
```

No commit has been created for you.
