# Day 12 — Kafka producer and consumer

## Objective

Publish a domain event without blocking the request flow and consume it independently.

## Practice

1. Start local Kafka infrastructure using `backend\capstone\docker-compose.yml`.
2. Start the marks service with Kafka available.
3. Create a mark through the gateway and inspect the marks-service log for the `marks.recorded` consumer event.
4. Change the event payload or consumer behavior, then discuss delivery, duplicate handling, schema evolution, and retry/dead-letter policies.

The marks producer keys events by mark ID; the consumer uses group `marks-events`. Kafka is optional for H2 repository tests but required to observe an event end-to-end. Use `KAFKA_BOOTSTRAP_SERVERS` when the broker is not on `localhost:9092`; full startup instructions are in the capstone README.
