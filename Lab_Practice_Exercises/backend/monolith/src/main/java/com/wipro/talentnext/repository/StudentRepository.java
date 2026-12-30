package com.wipro.talentnext.repository;

import com.wipro.talentnext.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEmail(String email);
    List<Student> findByDepartmentIgnoreCase(String department);
    @Query("select s from Student s where lower(s.name) like lower(concat('%', :term, '%'))")
    List<Student> searchByName(@Param("term") String term);
}
