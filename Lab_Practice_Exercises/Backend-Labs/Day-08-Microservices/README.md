# Day 8 — Decomposing a backend into services

## Objective

Explore service boundaries, independent persistence, synchronous REST calls, and service ownership. The integrated exercise is the runnable capstone, not three duplicated sample apps: `student-service` owns student data, `course-service` owns course data, and `marks-service` owns marks.

## Practice

1. Build and test the reactor from `backend\capstone` with `mvn test`.
2. Compare each module's controller, entity, repository, port, and datasource.
3. Create a student and course, then submit a mark referencing their IDs. The marks API validates both references through remote clients.
4. Stop a dependency and observe that an unavailable lookup is not persisted as an orphan.

See the capstone README for ports, startup order, H2/MySQL choices, API examples, and run configuration. Explain the trade-off between independent data ownership and remote-call availability.
