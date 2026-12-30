# Student Management Architecture

```mermaid
flowchart LR
    React[React Student Portal] -->|REST| Monolith[Spring Boot Monolith]
    Angular[Angular Practical UI] -->|REST| Monolith
    Node[Node/Express API] -->|REST| NodeData[In-memory Practical Data]
    Monolith --> H2[(H2 Local)]
    Monolith -->|mysql profile| MySQL[(MySQL)]
    Monolith -->|optional events| Kafka[(Kafka)]
```

## Microservices Evolution

The repository includes a Docker stack for MySQL and Kafka. Eureka discovery, Spring Cloud Gateway, Feign clients and Resilience4J are documented as infrastructure targets and can replace direct REST calls in the monolith as follow-on services.
