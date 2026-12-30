# Day 9 — Eureka service discovery

## Objective

Register and find Spring services by logical application name rather than relying on fixed host addresses.

## Practice

1. Start `discovery-server` first from `backend\capstone`.
2. Start the student, course, and marks applications; open `http://localhost:8761`.
3. Confirm the three application IDs appear and inspect their instance ports.
4. Stop one service and compare registry state with a request made before and after the instance disappears.

Each service uses `spring.application.name` and the configurable `EUREKA_URL`. Keep the registry reachable from the services and avoid depending on a machine-specific IP in application code. The capstone README has exact commands and architecture notes.
