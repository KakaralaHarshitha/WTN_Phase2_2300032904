package com.wipro.talentnext.lab.day02.repository;

import com.wipro.talentnext.lab.day02.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findByDepartmentIgnoreCase(String department);

    List<Student> findByStudentNameContainingIgnoreCase(String studentName);

    List<Student> findByMarksGreaterThan(int marks);
}
