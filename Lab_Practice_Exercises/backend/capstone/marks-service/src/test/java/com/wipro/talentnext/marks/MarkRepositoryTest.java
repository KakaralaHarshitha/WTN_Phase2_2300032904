package com.wipro.talentnext.marks;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

@DataJpaTest
class MarkRepositoryTest {
    @Autowired MarkRepository marks;

    @Test
    void storesAndListsMarksByStudent() {
        marks.save(new Mark(7L, 3L, "Quiz 1", 18, 20));
        marks.save(new Mark(8L, 3L, "Quiz 1", 16, 20));
        assertThat(marks.findByStudentId(7L)).singleElement().extracting(Mark::getScore).isEqualTo(18);
    }
}
