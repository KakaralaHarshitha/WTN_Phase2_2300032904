package com.wipro.talentnext.lab.day05.exception;

public class StudentNotFoundException extends RuntimeException {
    public StudentNotFoundException(Long id) { super("Student not found with id: " + id); }
}
