package com.wipro.talentnext.lab.day03.repository;

import com.wipro.talentnext.lab.day03.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseRepository extends JpaRepository<Course, Long> {
}
