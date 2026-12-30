package com.wipro.talentnext.lab.day06.controller;

import com.wipro.talentnext.lab.day06.model.Student;
import com.wipro.talentnext.lab.day06.service.StudentService;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.media.*;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/students")
@Tag(name = "Students", description = "Create, read, update and delete student records")
public class StudentController {
    private final StudentService service;
    public StudentController(StudentService service) { this.service = service; }

    @Operation(summary = "List all students", description = "Returns every student in the database.")
    @ApiResponse(responseCode = "200", description = "Student list returned")
    @GetMapping
    public List<Student> findAll() { return service.findAll(); }

    @Operation(summary = "Get a student by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Student found"),
        @ApiResponse(responseCode = "404", description = "Student not found")
    })
    @GetMapping("/{id}")
    public Student findById(@Parameter(description = "Student ID", example = "1") @PathVariable Long id) {
        return service.findById(id);
    }

    @Operation(summary = "Create a student")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Student created",
                content = @Content(schema = @Schema(implementation = Student.class))),
        @ApiResponse(responseCode = "400", description = "Validation failed")
    })
    @PostMapping
    public ResponseEntity<Student> create(@Valid @RequestBody Student student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(student));
    }

    @Operation(summary = "Update a student")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Student updated"),
        @ApiResponse(responseCode = "400", description = "Validation failed"),
        @ApiResponse(responseCode = "404", description = "Student not found")
    })
    @PutMapping("/{id}")
    public Student update(@Parameter(description = "Student ID") @PathVariable Long id,
                          @Valid @RequestBody Student student) { return service.update(id, student); }

    @Operation(summary = "Delete a student")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Student deleted"),
        @ApiResponse(responseCode = "404", description = "Student not found")
    })
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@Parameter(description = "Student ID") @PathVariable Long id) { service.delete(id); }
}
