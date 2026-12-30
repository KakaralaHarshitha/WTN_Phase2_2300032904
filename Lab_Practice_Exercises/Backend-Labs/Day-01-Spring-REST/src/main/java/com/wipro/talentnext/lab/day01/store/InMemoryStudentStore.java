package com.wipro.talentnext.lab.day01.store;

import com.wipro.talentnext.lab.day01.model.Student;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Component
public class InMemoryStudentStore {
    private final ConcurrentHashMap<Long, Student> students = new ConcurrentHashMap<>();
    private final AtomicLong nextId = new AtomicLong(1);

    public List<Student> findAll() {
        return students.values().stream()
                .sorted(Comparator.comparing(Student::getStudentId))
                .toList();
    }

    public Optional<Student> findById(Long studentId) {
        return Optional.ofNullable(students.get(studentId));
    }

    public Student create(Student student) {
        long studentId = nextId.getAndIncrement();
        student.setStudentId(studentId);
        students.put(studentId, student);
        return student;
    }

    public Optional<Student> update(Long studentId, Student student) {
        if (!students.containsKey(studentId)) {
            return Optional.empty();
        }
        student.setStudentId(studentId);
        students.put(studentId, student);
        return Optional.of(student);
    }

    public boolean delete(Long studentId) {
        return students.remove(studentId) != null;
    }

    public void clear() {
        students.clear();
        nextId.set(1);
    }
}
