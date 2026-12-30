package com.wipro.talentnext.lab.day03.repository;

import com.wipro.talentnext.lab.day03.model.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Page<Student> findByDepartmentDepartmentId(Long departmentId, Pageable pageable);

    Page<Student> findByStudentNameContainingIgnoreCase(String name, Pageable pageable);

    @Query("select s from Student s where s.marks > :minimum order by s.marks desc")
    List<Student> findStudentsWithMarksAbove(@Param("minimum") int minimum);
}
