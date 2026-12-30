package com.wipro.talentnext.controller;

import com.wipro.talentnext.model.*;
import com.wipro.talentnext.repository.*;
import jakarta.validation.Valid;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class CrudController {
    private final StudentRepository students;
    private final CourseRepository courses;
    private final MarkRepository marks;
    public CrudController(StudentRepository students, CourseRepository courses, MarkRepository marks) {
        this.students = students; this.courses = courses; this.marks = marks;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "service", "student-monolith");
    }

    @GetMapping("/students")
    public Page<Student> students(@RequestParam(defaultValue="0") int page,
                                  @RequestParam(defaultValue="10") int size,
                                  @RequestParam(defaultValue="name") String sort) {
        String[] sortParts = sort.split(",", 2);
        Sort.Direction direction = sortParts.length > 1
                ? Sort.Direction.fromString(sortParts[1].trim())
                : Sort.Direction.ASC;
        return students.findAll(PageRequest.of(page, size, Sort.by(direction, sortParts[0].trim())));
    }
    @GetMapping("/students/search")
    public List<Student> search(@RequestParam String q) { return students.searchByName(q); }
    @GetMapping("/students/{id}")
    public Student student(@PathVariable Long id) { return students.findById(id).orElseThrow(() -> new NoSuchElementException("Student not found: " + id)); }
    @PostMapping("/students")
    public ResponseEntity<Student> createStudent(@Valid @RequestBody Student student) {
        if (students.findByEmail(student.getEmail()).isPresent()) throw new IllegalArgumentException("Email already exists");
        return ResponseEntity.status(HttpStatus.CREATED).body(students.save(student));
    }
    @PutMapping("/students/{id}")
    public Student updateStudent(@PathVariable Long id, @Valid @RequestBody Student student) {
        Student existing = student(id);
        existing.setName(student.getName()); existing.setEmail(student.getEmail()); existing.setDepartment(student.getDepartment());
        return students.save(existing);
    }
    @DeleteMapping("/students/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        students.delete(student(id)); return ResponseEntity.noContent().build();
    }

    @GetMapping("/courses") public List<Course> courses() { return courses.findAll(); }
    @PostMapping("/courses") public ResponseEntity<Course> createCourse(@Valid @RequestBody Course course) {
        return ResponseEntity.status(HttpStatus.CREATED).body(courses.save(course));
    }
    @PutMapping("/courses/{id}") public Course updateCourse(@PathVariable Long id, @Valid @RequestBody Course course) {
        Course existing = courses.findById(id).orElseThrow(() -> new NoSuchElementException("Course not found: " + id));
        existing.setCode(course.getCode()); existing.setTitle(course.getTitle());
        return courses.save(existing);
    }
    @DeleteMapping("/courses/{id}") public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        courses.delete(courses.findById(id).orElseThrow(() -> new NoSuchElementException("Course not found: " + id)));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/marks/student/{studentId}") public List<Mark> marks(@PathVariable Long studentId) { return marks.findByStudentId(studentId); }
    @PostMapping("/marks") public ResponseEntity<Mark> createMark(@Valid @RequestBody Mark mark) {
        return ResponseEntity.status(HttpStatus.CREATED).body(marks.save(mark));
    }
}
