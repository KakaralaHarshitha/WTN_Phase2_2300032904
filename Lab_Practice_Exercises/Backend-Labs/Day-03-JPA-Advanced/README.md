# Day 3 — Advanced JPA

## Objective and concepts

This lab expands the student schema with pagination, sorting, filters, a custom JPQL query, and three relationship types:

- `Student` ↔ `Address`: one-to-one. The student owns the foreign key. Its address is saved with the student.
- `Department` → `Student`: one-to-many / many-to-one. Each student can refer to a department; a department's student list is the inverse side.
- `Student` ↔ `Course`: many-to-many through the `student_courses` join table.
- `Pageable` lets callers request part of a result and choose a sort property/direction.
- `findStudentsWithMarksAbove` shows JPQL: it queries entity properties rather than raw table names.

The inverse relationship lists are ignored in JSON to prevent cyclic serialization. Student POST/PUT accepts existing department/course IDs; create those records first.

## Start the application

Configure `DB_USER` and `DB_PASSWORD` for your local MySQL 8 service, then:

```powershell
cd C:\Users\kakar\Desktop\Wipro-TalentNext-exx\Backend-Labs\Day-03-JPA-Advanced
$env:DB_USER = "root"
$env:DB_PASSWORD = "YOUR_LOCAL_MYSQL_PASSWORD"
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd test
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```

Tests use H2 and do not require MySQL. The running app uses MySQL on port `3306`, creates `studentdb` when the account allows it, and listens on port `8086`. `database/schema.sql` is provided if you need to create the schema manually.

To run the same REST API temporarily against H2 without configuring MySQL, use:

```powershell
C:\Users\kakar\.m2\maven\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run "-Dspring-boot.run.profiles=test"
```

H2 data is temporary and resets when the app stops; use the default profile and MySQL credentials when you need persistent MySQL storage.

## API examples

Base URL: `http://localhost:8086`

1. `POST /departments`:

   ```json
   {"departmentName":"Computer Science"}
   ```

2. `POST /courses`:

   ```json
   {"courseCode":"CS101","courseName":"Programming"}
   ```

3. `POST /students` with the IDs returned above:

   ```json
   {
     "studentName":"Asha Rao",
     "email":"asha@example.com",
     "marks":88,
     "address":{"street":"1 Main Road","city":"Bengaluru","state":"Karnataka","postalCode":"560001"},
     "department":{"departmentId":1},
     "courses":[{"courseId":1}]
   }
   ```

Other useful requests:

- `GET /students?page=0&size=10&sort=marks,desc`
- `GET /students/department/1?page=0&size=10`
- `GET /students/search?name=asha`
- `GET /students/marks/above?minimum=80`
- `GET /students/1`, `PUT /students/1`, `DELETE /students/1`

## Expected results and practice

The first request should return `201 Created`, with the address, department and selected course in the response. Paged listing returns JSON with `content` and `page` metadata. Try different `page`, `size`, `sort`, department IDs and mark thresholds.

Practice explaining which side owns each foreign key, why the many-to-many association uses a join table, and how the JPQL query differs from a derived query method.
