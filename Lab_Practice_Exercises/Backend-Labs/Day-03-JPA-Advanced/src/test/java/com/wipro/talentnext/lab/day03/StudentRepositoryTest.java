package com.wipro.talentnext.lab.day03;

import com.wipro.talentnext.lab.day03.model.Address;
import com.wipro.talentnext.lab.day03.model.Course;
import com.wipro.talentnext.lab.day03.model.Department;
import com.wipro.talentnext.lab.day03.model.Student;
import com.wipro.talentnext.lab.day03.repository.CourseRepository;
import com.wipro.talentnext.lab.day03.repository.DepartmentRepository;
import com.wipro.talentnext.lab.day03.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class StudentRepositoryTest {
    @Autowired private StudentRepository students;
    @Autowired private DepartmentRepository departments;
    @Autowired private CourseRepository courses;

    @Test
    void persistsRelationshipsAndSupportsPageSortFiltersAndJpql() {
        Department department = new Department();
        department.setDepartmentName("Computer Science");
        department = departments.save(department);

        Course course = new Course();
        course.setCourseCode("CS101");
        course.setCourseName("Programming");
        course = courses.save(course);

        students.save(makeStudent("Asha Rao", "asha@example.com", 82, department, course));
        students.save(makeStudent("Asha Patel", "patel@example.com", 94, department, course));

        Page<Student> sortedPage = students.findAll(
                PageRequest.of(0, 1, Sort.by(Sort.Direction.DESC, "marks")));
        assertThat(sortedPage.getTotalElements()).isEqualTo(2);
        assertThat(sortedPage.getContent().get(0).getMarks()).isEqualTo(94);
        assertThat(students.findByDepartmentDepartmentId(department.getDepartmentId(),
                PageRequest.of(0, 10))).hasSize(2);
        assertThat(students.findByStudentNameContainingIgnoreCase("asha",
                PageRequest.of(0, 10))).hasSize(2);
        assertThat(students.findStudentsWithMarksAbove(90))
                .extracting(Student::getStudentName)
                .containsExactly("Asha Patel");

        Student savedStudent = students.findAll().get(0);
        assertThat(savedStudent.getAddress().getCity()).isEqualTo("Bengaluru");
        assertThat(savedStudent.getDepartment().getDepartmentName()).isEqualTo("Computer Science");
        assertThat(savedStudent.getCourses()).hasSize(1);
    }

    private Student makeStudent(String name, String email, int marks, Department department, Course course) {
        Address address = new Address();
        address.setStreet("1 Main Road");
        address.setCity("Bengaluru");
        address.setState("Karnataka");
        address.setPostalCode("560001");

        Student student = new Student();
        student.setStudentName(name);
        student.setEmail(email);
        student.setMarks(marks);
        student.setAddress(address);
        student.setDepartment(department);
        student.getCourses().add(course);
        return student;
    }
}
