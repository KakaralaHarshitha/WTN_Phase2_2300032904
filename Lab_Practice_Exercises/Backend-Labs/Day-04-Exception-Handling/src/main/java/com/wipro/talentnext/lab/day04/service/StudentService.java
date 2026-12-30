package com.wipro.talentnext.lab.day04.service;

import com.wipro.talentnext.lab.day04.exception.*;
import com.wipro.talentnext.lab.day04.model.Student;
import com.wipro.talentnext.lab.day04.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class StudentService {
    private final StudentRepository repository;
    public StudentService(StudentRepository repository) { this.repository = repository; }

    @Transactional(readOnly = true)
    public List<Student> findAll() { return repository.findAll(); }
    @Transactional(readOnly = true)
    public Student findById(Long id) {
        return repository.findById(id).orElseThrow(() -> new StudentNotFoundException(id));
    }
    public Student create(Student student) {
        student.setStudentId(null);
        validateMarks(student.getMarks());
        if (repository.findByEmailIgnoreCase(student.getEmail()).isPresent()) {
            throw new DuplicateStudentException(student.getEmail());
        }
        return repository.save(student);
    }
    public Student update(Long id, Student changes) {
        Student existing = findById(id);
        validateMarks(changes.getMarks());
        if (repository.findByEmailIgnoreCase(changes.getEmail())
                .filter(s -> !s.getStudentId().equals(id)).isPresent()) {
            throw new DuplicateStudentException(changes.getEmail());
        }
        existing.setStudentName(changes.getStudentName());
        existing.setEmail(changes.getEmail());
        existing.setMarks(changes.getMarks());
        return repository.save(existing);
    }
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new StudentNotFoundException(id);
        repository.deleteById(id);
    }
    private void validateMarks(int marks) {
        if (marks < 0 || marks > 100) throw new InvalidMarksException(marks);
    }
}
