package com.wipro.talentnext.marks;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.AssertTrue;
import java.net.URI;
import java.util.List;
import java.util.Objects;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/marks")
public class MarkController {
    private final MarkRepository marks;
    private final StudentLookup students;
    private final CourseLookup courses;
    private final MarkEventProducer events;

    public MarkController(MarkRepository marks, StudentLookup students, CourseLookup courses, MarkEventProducer events) {
        this.marks = marks;
        this.students = students;
        this.courses = courses;
        this.events = events;
    }

    @GetMapping
    public List<Mark> list() { return marks.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Mark> get(@PathVariable Long id) {
        return marks.findById(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/student/{studentId}")
    public List<Mark> byStudent(@PathVariable Long studentId, @AuthenticationPrincipal Jwt jwt) {
        List<String> roles = jwt.getClaimAsStringList("roles");
        boolean staff = roles != null && (roles.contains("ADMIN") || roles.contains("FACULTY"));
        Object studentIdClaim = jwt.getClaims().get("studentId");
        boolean ownRecord = studentIdClaim instanceof Number claim && Objects.equals(claim.longValue(), studentId);
        if (!staff && !ownRecord) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Students can only view their own marks");
        }
        return marks.findByStudentId(studentId);
    }

    @PostMapping
    public ResponseEntity<Mark> create(@Valid @RequestBody MarkRequest request) {
        verifyReferences(request);
        Mark saved = marks.save(new Mark(request.studentId(), request.courseId(), request.assessment().trim(),
                request.score(), request.maxScore()));
        events.publish(saved);
        return ResponseEntity.created(URI.create("/api/marks/" + saved.getId())).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Mark> update(@PathVariable Long id, @Valid @RequestBody MarkRequest request) {
        verifyReferences(request);
        return marks.findById(id).map(mark -> {
            mark.update(request.studentId(), request.courseId(), request.assessment().trim(), request.score(), request.maxScore());
            Mark saved = marks.save(mark);
            events.publish(saved);
            return ResponseEntity.ok(saved);
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!marks.existsById(id)) return ResponseEntity.notFound().build();
        marks.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void verifyReferences(MarkRequest request) {
        if (students.get(request.studentId()) == null || courses.get(request.courseId()) == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Student or course service unavailable");
        }
    }

    public record MarkRequest(@NotNull @Min(1) Long studentId, @NotNull @Min(1) Long courseId,
                              @NotBlank @Size(max = 80) String assessment, @Min(0) int score,
                              @Min(1) int maxScore) {
        @AssertTrue(message = "score must not exceed maxScore")
        public boolean isScoreWithinMaximum() { return score <= maxScore; }
    }
}
