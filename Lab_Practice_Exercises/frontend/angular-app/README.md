# Angular Student Studio

A beginner-friendly Angular 19 standalone app for practising TypeScript and Angular with the Student API in this repository.

## Run it

1. Start the monolith backend from `backend/monolith` (it listens on port `8081`):
   ```powershell
   mvn spring-boot:run
   ```
2. In this directory install dependencies and start Angular:
   ```powershell
   npm install
   npm start
   ```
3. Open `http://localhost:4200`. The app requests real student data from `http://localhost:8081/api`; it does not substitute sample records when the API is unavailable. The dashboard displays a retryable error instead.

To use a different backend, change `apiBaseUrl` in `src/environments/environment.ts` (and `environment.prod.ts` for production builds). The checked-in monolith allows cross-origin requests for its `/api` endpoints.

## Routes

| Route | What it does |
| --- | --- |
| `/students` | Material dashboard with API-backed table, sort, pagination, filtering, edit dialog and delete |
| `/students/new` | Template-driven student registration form |
| `/students/:id` | Loads and displays one student from the API |

## Concepts to explore

- `student.model.ts`: `Student` interface, `StudentRecord` class and API page type.
- `student-dashboard.component.ts`: standalone component, lifecycle hook, interpolation, property/event binding, two-way `ngModel`, structural directives, built-in pipes, table sorting and pagination.
- `student-chip.component.ts`: reusable child with `@Input`, `@Output` and `ngOnChanges`.
- `department-highlight.directive.ts`: custom attribute directive using a renderer.
- `student-editor-dialog.component.ts`: reactive form with required, length and email validation.
- `student-form.component.ts`: template-driven form with validation and real API submission.
- `student.service.ts`: injectable `HttpClient` service for list, get, create, update and delete.
- `main.ts`: standalone bootstrap, HTTP, animations and routes.

The backend API uses a Spring `Page<Student>` response for `GET /api/students?page=0&size=10&sort=name,asc`. Student writes are sent to the monolith endpoints; failures remain visible in the UI.
