package com.wipro.talentnext;

import com.wipro.talentnext.model.Student;
import com.wipro.talentnext.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class StudentRepositoryTest {
    @Autowired StudentRepository repository;
    @Test void savesAndFindsStudentByEmail() {
        Student student = new Student();
        student.setName("Harshitha"); student.setEmail("harshitha@example.com"); student.setDepartment("CSE");
        repository.save(student);
        assertThat(repository.findByEmail("harshitha@example.com")).isPresent();
    }
}
