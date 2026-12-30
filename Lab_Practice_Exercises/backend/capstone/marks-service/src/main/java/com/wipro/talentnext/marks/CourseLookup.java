package com.wipro.talentnext.marks;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.stereotype.Service;

@Service
public class CourseLookup {
    private final CourseClient client;

    public CourseLookup(CourseClient client) { this.client = client; }

    @CircuitBreaker(name = "courseLookup", fallbackMethod = "fallback")
    public CourseClient.CourseInfo get(Long id) { return client.getCourse(id); }

    private CourseClient.CourseInfo fallback(Long id, Throwable failure) { return null; }
}
