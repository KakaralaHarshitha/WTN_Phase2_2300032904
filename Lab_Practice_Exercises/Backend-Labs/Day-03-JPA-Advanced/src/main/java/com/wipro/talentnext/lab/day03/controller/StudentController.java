package com.wipro.talentnext.lab.day03.controller;

import com.wipro.talentnext.lab.day03.model.Student;
import com.wipro.talentnext.lab.day03.model.StudentResponse;
import com.wipro.talentnext.lab.day03.service.StudentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/students")
public class StudentController {
    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public Page<StudentResponse> getAllStudents(@PageableDefault(size = 10, sort = "studentName") Pageable pageable) {
        return studentService.findAll(pageable);
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentResponse> getStudentById(@PathVariable Long id) {
        return studentService.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<StudentResponse> createStudent(@RequestBody Student student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentService.create(student));
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudentResponse> updateStudent(@PathVariable Long id, @RequestBody Student student) {
        return studentService.update(id, student)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        return studentService.delete(id)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }

    @GetMapping("/department/{departmentId}")
    public Page<StudentResponse> getByDepartment(@PathVariable Long departmentId,
            @PageableDefault(size = 10, sort = "studentName") Pageable pageable) {
        return studentService.findByDepartment(departmentId, pageable);
    }

    @GetMapping("/search")
    public Page<StudentResponse> searchByName(@RequestParam String name,
            @PageableDefault(size = 10, sort = "studentName") Pageable pageable) {
        return studentService.searchByName(name, pageable);
    }

    @GetMapping("/marks/above")
    public List<StudentResponse> findAboveMarks(@RequestParam int minimum) {
        return studentService.findAboveMarks(minimum);
    }
}
