package com.wipro.talentnext.marks;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.stereotype.Service;

@Service
public class StudentLookup {
    private final StudentClient client;

    public StudentLookup(StudentClient client) { this.client = client; }

    @CircuitBreaker(name = "studentLookup", fallbackMethod = "fallback")
    public StudentClient.StudentInfo get(Long id) { return client.getStudent(id); }

    private StudentClient.StudentInfo fallback(Long id, Throwable failure) { return null; }
}
