package com.wipro.talentnext.lab.day06.service;

import com.wipro.talentnext.lab.day06.model.Student;
import com.wipro.talentnext.lab.day06.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class StudentService {
    private final StudentRepository repository;
    public StudentService(StudentRepository repository) { this.repository = repository; }
    @Transactional(readOnly = true) public List<Student> findAll() { return repository.findAll(); }
    @Transactional(readOnly = true)
    public Student findById(Long id) {
        return repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found with id: " + id));
    }
    public Student create(Student student) { student.setStudentId(null); return repository.save(student); }
    public Student update(Long id, Student changes) {
        Student existing = findById(id);
        existing.setStudentName(changes.getStudentName());
        existing.setEmail(changes.getEmail());
        existing.setMarks(changes.getMarks());
        return repository.save(existing);
    }
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        repository.deleteById(id);
    }
}
