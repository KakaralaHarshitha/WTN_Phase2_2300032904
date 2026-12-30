package com.wipro.talentnext.lab.day06.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "students")
@Schema(description = "Student record managed by the REST API")
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Database-generated student ID", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long studentId;
    @NotBlank @Column(nullable = false)
    @Schema(description = "Full student name", example = "Asha Rao")
    private String studentName;
    @Email @NotBlank @Column(nullable = false, unique = true)
    @Schema(description = "Unique email address", example = "asha@example.com")
    private String email;
    @Min(0) @Max(100) @Column(nullable = false)
    @Schema(description = "Marks in the range 0 to 100", example = "88", minimum = "0", maximum = "100")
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
