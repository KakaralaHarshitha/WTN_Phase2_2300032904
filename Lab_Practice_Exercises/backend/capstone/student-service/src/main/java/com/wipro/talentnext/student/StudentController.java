package com.wipro.talentnext.student;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentRepository students;

    public StudentController(StudentRepository students) { this.students = students; }

    @GetMapping
    public List<Student> list() { return students.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Student> get(@PathVariable Long id) {
        return students.findById(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Student> create(@Valid @RequestBody StudentRequest request) {
        String email = request.email().trim().toLowerCase();
        if (students.findByEmail(email).isPresent()) return ResponseEntity.unprocessableEntity().build();
        Student saved = students.save(new Student(request.name().trim(), email));
        return ResponseEntity.created(URI.create("/api/students/" + saved.getId())).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> update(@PathVariable Long id, @Valid @RequestBody StudentRequest request) {
        return students.findById(id).map(student -> {
            String email = request.email().trim().toLowerCase();
            if (students.existsByEmailAndIdNot(email, id)) return ResponseEntity.unprocessableEntity().<Student>build();
            student.update(request.name().trim(), email);
            return ResponseEntity.ok(students.save(student));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!students.existsById(id)) return ResponseEntity.notFound().build();
        students.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    public record StudentRequest(@NotBlank @Size(max = 120) String name, @NotBlank @Email @Size(max = 180) String email) {}
}
