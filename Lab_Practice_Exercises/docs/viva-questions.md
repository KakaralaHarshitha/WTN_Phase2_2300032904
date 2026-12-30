# Viva Questions and Answers

**Q: What is Spring Boot?**  
A: Spring Boot is an opinionated Spring framework that creates runnable applications with embedded servers and auto-configuration.

**Q: What is JPA?**  
A: Jakarta Persistence API defines object-relational mapping interfaces used by Hibernate implementations.

**Q: What is the difference between GET and POST?**  
A: GET is intended for safe retrieval; POST creates resources or performs operations with a request body.

**Q: What are React hooks?**  
A: Hooks add state and lifecycle-related behavior to function components, including `useState`, `useEffect`, `useContext`, and `useMemo`.

**Q: What is protected routing?**  
A: A route guard checks authentication or authorization before rendering a protected page.

**Q: What is a microservice?**  
A: An independently deployable service that owns a focused business capability and often its own data.

**Q: What does Eureka provide?**  
A: Eureka provides service registration and discovery so clients can locate services by application name.

**Q: What is Resilience4J used for?**  
A: Circuit breakers, retries, rate limiters, bulkheads and fallbacks improve resilience to downstream failures.

**Q: Why use Kafka?**  
A: Kafka provides durable, scalable publish-subscribe event streaming and decouples producers from consumers.

**Q: What is dependency injection?**  
A: Dependency injection supplies required object dependencies from a container instead of constructing them directly in application code.

**Q: Why use a DTO instead of returning a JPA entity directly?**  
A: A DTO defines the API response shape, avoids exposing persistence details, and helps prevent serialization of lazy-loaded relationships.

**Q: What is the difference between `@ControllerAdvice` and a controller-local exception handler?**  
A: `@ControllerAdvice` centralizes exception mapping across controllers, while a local handler applies only to its controller.

**Q: What does `@Valid` do in a Spring REST API?**  
A: It asks Bean Validation to check request fields against their constraints before the controller processes the request.

**Q: What is the purpose of pagination?**  
A: It returns a bounded slice of records, reducing response size and avoiding loading an entire table for one request.

**Q: What do JUnit and Mockito each provide?**  
A: JUnit runs and organizes tests; Mockito creates test doubles so a unit can be tested independently of external collaborators.

**Q: What does OpenAPI describe?**  
A: It describes HTTP operations, parameters, request bodies, responses, and schemas in a machine-readable API contract.

**Q: Why does each microservice own its data?**  
A: Independent data ownership reduces runtime coupling and lets services evolve separately, though cross-service queries require communication and failure handling.

**Q: What does an API Gateway do?**  
A: It provides a shared entry point for routing and cross-cutting concerns such as authentication, rather than making clients call every service directly.

**Q: What is OpenFeign used for?**  
A: It creates declarative HTTP clients for service-to-service calls; discovery and load balancing can resolve logical service names to instances.

**Q: What is a circuit breaker?**  
A: It temporarily stops calls to a failing dependency so the caller can fail quickly or use a defined fallback while the dependency recovers.

**Q: What is the difference between a Kafka topic and a consumer group?**  
A: A topic stores an ordered event stream; consumers in a group coordinate to divide partition work, while different groups can each process the stream.

**Q: What is a React prop?**  
A: A prop is read-only input passed from a parent component to a child component.

**Q: Why are React hooks called at the top level of a component?**  
A: Keeping hook calls in a stable order lets React associate each hook's state with the correct component render.

**Q: What is a render prop?**  
A: It is a function passed to a component so the component can provide data to caller-defined rendering logic.

**Q: What is an Angular service?**  
A: A service is an injectable class commonly used to share data access or business logic across components.

**Q: What is the difference between template-driven and reactive Angular forms?**  
A: Template-driven forms declare most form behavior in HTML; reactive forms define the form model and validators explicitly in TypeScript.

**Q: What does Angular dependency injection do?**  
A: It creates and supplies configured dependencies, such as services, to components or other services that request them.

**Q: Why should a frontend display API errors instead of showing an empty list?**  
A: A visible error distinguishes a failed request from a successful response with no records, avoiding misleading UI state.
