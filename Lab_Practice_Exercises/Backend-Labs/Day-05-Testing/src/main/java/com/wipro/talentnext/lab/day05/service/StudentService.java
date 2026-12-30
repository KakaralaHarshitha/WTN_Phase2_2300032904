package com.wipro.talentnext.lab.day05.service;

import com.wipro.talentnext.lab.day05.exception.StudentNotFoundException;
import com.wipro.talentnext.lab.day05.model.Student;
import com.wipro.talentnext.lab.day05.repository.StudentRepository;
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
        return repository.save(student);
    }
    public Student update(Long id, Student changes) {
        Student existing = findById(id);
        existing.setStudentName(changes.getStudentName());
        existing.setEmail(changes.getEmail());
        existing.setMarks(changes.getMarks());
        return repository.save(existing);
    }
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new StudentNotFoundException(id);
        repository.deleteById(id);
    }
}
