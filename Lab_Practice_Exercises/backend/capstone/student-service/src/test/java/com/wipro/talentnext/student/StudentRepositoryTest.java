package com.wipro.talentnext.student;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

@DataJpaTest
class StudentRepositoryTest {
    @Autowired StudentRepository students;

    @Test
    void storesStudentAndFindsEmailCaseAsProvided() {
        students.save(new Student("Asha Rao", "asha@example.test"));
        assertThat(students.findByEmail("asha@example.test")).isPresent();
        assertThat(students.findAll()).hasSize(1);
    }
}
