package com.wipro.talentnext.repository;
import com.wipro.talentnext.model.Mark;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface MarkRepository extends JpaRepository<Mark, Long> {
    List<Mark> findByStudentId(Long studentId);
    Optional<Mark> findByStudentIdAndCourseId(Long studentId, Long courseId);
}
