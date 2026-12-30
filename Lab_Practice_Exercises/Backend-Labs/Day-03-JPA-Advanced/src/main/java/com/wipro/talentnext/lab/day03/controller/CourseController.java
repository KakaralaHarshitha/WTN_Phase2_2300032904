package com.wipro.talentnext.lab.day03.controller;

import com.wipro.talentnext.lab.day03.model.Course;
import com.wipro.talentnext.lab.day03.repository.CourseRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/courses")
public class CourseController {
    private final CourseRepository courses;

    public CourseController(CourseRepository courses) {
        this.courses = courses;
    }

    @GetMapping
    public List<Course> getAll() {
        return courses.findAll();
    }

    @PostMapping
    public ResponseEntity<Course> create(@RequestBody Course course) {
        course.setCourseId(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(courses.save(course));
    }
}
