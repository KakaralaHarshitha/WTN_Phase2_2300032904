# Day 11 — Resilience and role-aware JWT access

## Objective

Practice circuit breakers and safe failure behavior alongside stateless authentication and role-based API authorization.

## Practice

1. Sign in through `POST /api/auth/login` as local `admin`, then send the bearer token to create a course or student.
2. Sign in as `faculty` and verify that mark management is allowed while student/course mutations are rejected.
3. Sign in as `student` and verify that the token is limited to the demo student's marks ID; requesting a different student's marks is rejected.
4. Stop `course-service` or `student-service`, request mark creation, and observe the Resilience4J fallback and `503` response.
5. Restore the service and observe recovery after the configured open-state wait.

Default usernames/passwords and signing key are development-only, externalized settings documented in `backend/capstone/README.md`. Replace them and use managed signing keys and identity-backed users before any deployment; do not expose service ports in production.
