package com.wipro.talentnext.course;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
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
@RequestMapping("/api/courses")
public class CourseController {
    private final CourseRepository courses;

    public CourseController(CourseRepository courses) { this.courses = courses; }

    @GetMapping
    public List<Course> list() { return courses.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Course> get(@PathVariable Long id) {
        return courses.findById(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Course> create(@Valid @RequestBody CourseRequest request) {
        String code = request.code().trim().toUpperCase();
        if (courses.findByCode(code).isPresent()) return ResponseEntity.unprocessableEntity().build();
        Course saved = courses.save(new Course(code, request.title().trim(), request.credits()));
        return ResponseEntity.created(URI.create("/api/courses/" + saved.getId())).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Course> update(@PathVariable Long id, @Valid @RequestBody CourseRequest request) {
        return courses.findById(id).map(course -> {
            String code = request.code().trim().toUpperCase();
            if (courses.existsByCodeAndIdNot(code, id)) return ResponseEntity.unprocessableEntity().<Course>build();
            course.update(code, request.title().trim(), request.credits());
            return ResponseEntity.ok(courses.save(course));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!courses.existsById(id)) return ResponseEntity.notFound().build();
        courses.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    public record CourseRequest(@NotBlank @Size(max = 30) String code, @NotBlank @Size(max = 150) String title,
                                @Min(1) int credits) {}
}
