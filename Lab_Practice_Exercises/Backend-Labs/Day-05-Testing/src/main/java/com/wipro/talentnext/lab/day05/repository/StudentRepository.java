package com.wipro.talentnext.lab.day05.repository;

import com.wipro.talentnext.lab.day05.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {}
