# TalentNext React student portal

A beginner-friendly React practical built with **React 19**, **Vite**, and **React Router**. It keeps the original student, course, marks, and sign-in screens and adds guided, interactive examples of the React syllabus.

## Run it

You need Node.js and npm. In this folder:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). `npm install` is only needed the first time or after dependencies change. To make a production bundle, run `npm run build`; to run the lightweight checks, run `npm test`.

## Connect a backend

The app starts with the capstone gateway at `http://localhost:8080/api`. Start the Student Management capstone services first, following [the capstone instructions](../../backend/capstone/README.md). The login page uses the gateway's JWT authentication endpoint.

The header API selector can point data requests at any of these backends:

**Capstone Gateway — recommended for the full portal**

```text
http://localhost:8080/api
```

This supports the role-aware login plus student, course, and marks routes. Local accounts are in the capstone README; the demo Student account is mapped to student ID `1` and can only view that record's marks.

**Spring Boot monolith — student/course/marks data**

```powershell
cd ..\..\backend\monolith
mvn spring-boot:run
```

The monolith does not validate capstone JWTs; use the gateway for protected API operations.

**Node / Express — the existing small student integration**

```powershell
cd ..\node-api
npm install
npm run dev
```

The Node API listens on `http://localhost:3001` and provides `GET /api/students` and `POST /api/students`. The selection is remembered in this browser. The Node service has no course, marks, update/delete, or server-side search routes. Its student records do not include email; the portal labels that field as unavailable rather than inventing a value. Student search in Node mode filters the records already loaded by the browser.

For a different server, create a local `.env` from `.env.example` and set the API root:

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
VITE_AUTH_API_BASE_URL=http://localhost:8080/api
```

`VITE_API_BASE_URL` is the prefix before `/students`, `/courses`, and other data paths. `VITE_AUTH_API_BASE_URL` points to the service that handles `/auth/login`. Restart Vite after changing `.env`.

If the API is stopped, unreachable, returns an HTTP error, or sends an unexpected response, the portal shows that failure. It does not silently replace failed requests with empty/zero data.

## What to explore

1. Sign in with one of the capstone accounts. The React Context stores the authenticated user and the JWT; API requests send it as a bearer token.
2. Visit **Students**, **Courses**, and **Marks** to see data loaded from the chosen API, forms, validation, search, CRUD, and request status.
3. Visit **Hands-on labs** for clickable examples of props, state, events, effects, refs, controlled/uncontrolled forms, validation, a higher-order component, render props, and Context.
4. Open a student name to see a dynamic route such as `/students/1`. The lab menu uses nested routes such as `/labs/concepts/hooks`.

## React concepts used

- **Components and JSX:** pages and reusable UI are function components with declarative JSX.
- **Props:** the lab passes a learner name and topic into a reusable card.
- **State and events:** the counter and forms update state from click, input, and submit events.
- **Hooks:** `useState` holds UI state, `useEffect` loads API data and cleans up a timer, `useRef` focuses and reads form elements, and `useContext` shares the current authenticated user.
- **Forms:** portal forms are controlled and use browser constraints; the lab also demonstrates an uncontrolled form read with `FormData`.
- **Composition patterns:** `withCard` is a higher-order component; `MouseTracker` uses a function child (render prop).
- **Routing:** React Router has nested protected UI routes, dynamic student IDs, and nested dynamic lab routes. The guard checks the signed-in UI session; backend authorization is enforced by capstone JWT validation.
- **Backend integration:** the API helper uses `VITE_API_BASE_URL`, attaches the saved bearer token, reports network and HTTP errors, and handles Spring's paged student response as well as Node's student array.

## Included API paths

The capstone gateway provides JWT-backed student and course management plus marks list/create/update/delete. The Student role can only view marks associated with its demo student ID. The monolith supports student/course data and marks lookup without JWT validation. The Node service supports student list/create only.
