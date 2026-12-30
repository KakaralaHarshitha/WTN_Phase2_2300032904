package com.wipro.talentnext.course;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

@DataJpaTest
class CourseRepositoryTest {
    @Autowired CourseRepository courses;

    @Test
    void persistsCourseAndFindsCanonicalCode() {
        courses.save(new Course("CS101", "Programming", 4));
        assertThat(courses.findByCode("CS101")).isPresent();
    }
}
