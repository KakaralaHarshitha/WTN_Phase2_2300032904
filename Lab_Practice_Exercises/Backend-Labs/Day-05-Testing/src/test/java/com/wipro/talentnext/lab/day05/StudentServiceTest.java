package com.wipro.talentnext.lab.day05;

import com.wipro.talentnext.lab.day05.exception.StudentNotFoundException;
import com.wipro.talentnext.lab.day05.model.Student;
import com.wipro.talentnext.lab.day05.repository.StudentRepository;
import com.wipro.talentnext.lab.day05.service.StudentService;
import org.junit.jupiter.api.*;
import org.mockito.*;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class StudentServiceTest {
    @Mock StudentRepository repository;
    @InjectMocks StudentService service;

    @BeforeEach
    void init() { MockitoAnnotations.openMocks(this); }

    @Test
    void createSavesStudentAndClearsIncomingId() {
        Student input = new Student(99L, "Asha", "asha@example.com", 88);
        when(repository.save(any(Student.class))).thenAnswer(invocation -> invocation.getArgument(0));
        Student result = service.create(input);
        assertNull(result.getStudentId());
        assertEquals("Asha", result.getStudentName());
        verify(repository).save(input);
    }

    @Test
    void findByIdReturnsStudent() {
        Student student = new Student(1L, "Asha", "asha@example.com", 88);
        when(repository.findById(1L)).thenReturn(Optional.of(student));
        assertEquals(student, service.findById(1L));
    }

    @Test
    void findByIdThrowsCustomException() {
        when(repository.findById(1L)).thenReturn(Optional.empty());
        assertThrows(StudentNotFoundException.class, () -> service.findById(1L));
    }

    @Test
    void updateChangesExistingStudent() {
        Student existing = new Student(1L, "Old", "old@example.com", 70);
        Student changes = new Student(null, "New", "new@example.com", 90);
        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.save(existing)).thenReturn(existing);
        Student result = service.update(1L, changes);
        assertEquals("New", result.getStudentName());
        assertEquals("new@example.com", result.getEmail());
        assertEquals(90, result.getMarks());
    }
}
