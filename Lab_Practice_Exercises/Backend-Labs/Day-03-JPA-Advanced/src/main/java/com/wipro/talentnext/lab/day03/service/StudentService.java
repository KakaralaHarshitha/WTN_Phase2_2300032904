package com.wipro.talentnext.lab.day03.service;

import com.wipro.talentnext.lab.day03.model.Course;
import com.wipro.talentnext.lab.day03.model.Department;
import com.wipro.talentnext.lab.day03.model.Student;
import com.wipro.talentnext.lab.day03.model.StudentResponse;
import com.wipro.talentnext.lab.day03.repository.CourseRepository;
import com.wipro.talentnext.lab.day03.repository.DepartmentRepository;
import com.wipro.talentnext.lab.day03.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class StudentService {
    private final StudentRepository students;
    private final DepartmentRepository departments;
    private final CourseRepository courses;

    public StudentService(StudentRepository students, DepartmentRepository departments, CourseRepository courses) {
        this.students = students;
        this.departments = departments;
        this.courses = courses;
    }

    @Transactional(readOnly = true)
    public Page<StudentResponse> findAll(Pageable pageable) {
        return students.findAll(pageable).map(StudentResponse::from);
    }

    @Transactional(readOnly = true)
    public Optional<StudentResponse> findById(Long id) {
        return students.findById(id).map(StudentResponse::from);
    }

    public StudentResponse create(Student student) {
        student.setStudentId(null);
        connectExistingRelationships(student);
        return StudentResponse.from(students.save(student));
    }

    public Optional<StudentResponse> update(Long id, Student changes) {
        return students.findById(id).map(existing -> {
            existing.setStudentName(changes.getStudentName());
            existing.setEmail(changes.getEmail());
            existing.setMarks(changes.getMarks());
            existing.setAddress(changes.getAddress());
            existing.setDepartment(changes.getDepartment());
            existing.setCourses(changes.getCourses());
            connectExistingRelationships(existing);
            return StudentResponse.from(students.save(existing));
        });
    }

    public boolean delete(Long id) {
        if (!students.existsById(id)) {
            return false;
        }
        students.deleteById(id);
        return true;
    }

    @Transactional(readOnly = true)
    public Page<StudentResponse> findByDepartment(Long departmentId, Pageable pageable) {
        return students.findByDepartmentDepartmentId(departmentId, pageable).map(StudentResponse::from);
    }

    @Transactional(readOnly = true)
    public Page<StudentResponse> searchByName(String name, Pageable pageable) {
        return students.findByStudentNameContainingIgnoreCase(name, pageable).map(StudentResponse::from);
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> findAboveMarks(int minimum) {
        return students.findStudentsWithMarksAbove(minimum).stream()
                .map(StudentResponse::from)
                .toList();
    }

    private void connectExistingRelationships(Student student) {
        Department department = student.getDepartment();
        if (department != null) {
            if (department.getDepartmentId() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use an existing departmentId");
            }
            student.setDepartment(departments.findById(department.getDepartmentId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found")));
        }

        List<Course> selectedCourses = student.getCourses();
        if (selectedCourses == null) {
            student.setCourses(new ArrayList<>());
            return;
        }
        List<Course> existingCourses = new ArrayList<>();
        for (Course selectedCourse : selectedCourses) {
            if (selectedCourse.getCourseId() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use an existing courseId");
            }
            existingCourses.add(courses.findById(selectedCourse.getCourseId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found")));
        }
        student.setCourses(existingCourses);
    }
}
