package com.wipro.talentnext.lab.day05.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "students")
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long studentId;
    @NotBlank @Column(nullable = false)
    private String studentName;
    @Email @NotBlank @Column(nullable = false, unique = true)
    private String email;
    @Min(0) @Max(100) @Column(nullable = false)
    private int marks;

    public Student() {}
    public Student(Long studentId, String studentName, String email, int marks) {
        this.studentId = studentId; this.studentName = studentName; this.email = email; this.marks = marks;
    }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public int getMarks() { return marks; }
    public void setMarks(int marks) { this.marks = marks; }
}
