package com.wipro.talentnext.lab.day03.repository;

import com.wipro.talentnext.lab.day03.model.Department;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
}
