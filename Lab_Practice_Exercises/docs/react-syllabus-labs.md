# React syllabus lab map

The runnable exercises live in `frontend/react-app`. Start with that folder's README for setup and backend commands.

| Syllabus topic | Where to try it | What to notice |
| --- | --- | --- |
| React + Vite | `src/main.jsx`, `index.html`, `package.json` | Vite starts the dev server and bundles the React app. |
| Components, JSX, props | Hands-on labs → Components & props | A function component receives its name and topic as props, then renders JSX. |
| State and events | Hands-on labs → Concept playground | Counter buttons update `useState`; event handlers describe user actions. |
| Hooks, refs, effects | Hands-on labs → Hooks & effects / Forms & refs | A timer effect cleans up its interval; refs focus an input and read an uncontrolled form. |
| Forms and validation | Students, Courses, and the lab form examples | Controlled fields update state; required, email, length, and numeric constraints are checked. |
| Higher-order components | Hands-on labs → Patterns & context | `withCard` returns a component that adds a card wrapper. |
| Render props | Hands-on labs → Concept playground | `MouseTracker` shares pointer tracking by calling a function child with coordinates. |
| Context API | Hands-on labs → Patterns & context | `AuthProvider` shares the authenticated user state and JWT-backed login response. |
| React Router | Header, student profiles, and lab menu | Protected nested routes require a successful capstone login; `/students/:studentId` and `/labs/concepts/:topic` demonstrate dynamic paths. |
| Node integration | Select Node / Express in the header | Uses the existing `/api/students` list/create routes. Missing Node routes are called out, not simulated. |
| Spring Boot CRUD and search | Select Spring Boot or Capstone Gateway in the header | Student search and CRUD use `/api/students`; course CRUD uses `/api/courses`; staff manage marks, while Student can view their own `/api/marks/student/{studentId}` result. |

## Backend boundaries

The capstone gateway validates JWTs for protected requests. The monolith and Node practice APIs do not enforce those tokens; the React API selector is a learning aid, not a shared authorization layer across all servers.

The Node API currently implements student list and create only. It has no search endpoint, course/mark endpoints, or student update/delete endpoints. Search in Node mode is a browser-side filter. The capstone gateway provides the full student/course/marks operations; the monolith provides its own Spring API without JWT validation. The API root can be configured with `VITE_API_BASE_URL`; the built-in selector offers three local server presets.

Every network-backed page shows loading and request errors. A failed request is not converted into an empty list or a zero count.
