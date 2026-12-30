package com.wipro.talentnext.lab.day02;

import com.wipro.talentnext.lab.day02.model.Student;
import com.wipro.talentnext.lab.day02.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class StudentRepositoryTest {
    @Autowired
    private StudentRepository studentRepository;

    @Test
    void savesStudentsAndRunsDerivedQueries() {
        studentRepository.save(new Student(null, "Asha Rao", "CSE", "asha@example.com", 88));
        studentRepository.save(new Student(null, "Ben Kumar", "ECE", "ben@example.com", 72));

        assertThat(studentRepository.findAll()).hasSize(2);
        assertThat(studentRepository.findByDepartmentIgnoreCase("cse"))
                .extracting(Student::getStudentName)
                .containsExactly("Asha Rao");
        assertThat(studentRepository.findByStudentNameContainingIgnoreCase("asha"))
                .hasSize(1);
        assertThat(studentRepository.findByMarksGreaterThan(80))
                .extracting(Student::getStudentName)
                .containsExactly("Asha Rao");
    }
}
