package com.wipro.talentnext.lab.day03;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wipro.talentnext.lab.day03.model.Course;
import com.wipro.talentnext.lab.day03.model.Department;
import com.wipro.talentnext.lab.day03.repository.CourseRepository;
import com.wipro.talentnext.lab.day03.repository.DepartmentRepository;
import com.wipro.talentnext.lab.day03.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentControllerTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private StudentRepository students;
    @Autowired private DepartmentRepository departments;
    @Autowired private CourseRepository courses;

    @BeforeEach
    void clearDatabase() {
        students.deleteAll();
        courses.deleteAll();
        departments.deleteAll();
    }

    @Test
    void createsStudentWithExistingRelationshipsAndReturnsPagedResults() throws Exception {
        Department department = new Department();
        department.setDepartmentName("Computer Science");
        department = departments.save(department);

        Course course = new Course();
        course.setCourseCode("CS101");
        course.setCourseName("Programming");
        course = courses.save(course);

        Map<String, Object> address = Map.of(
                "street", "1 Main Road",
                "city", "Bengaluru",
                "state", "Karnataka",
                "postalCode", "560001");
        Map<String, Object> student = Map.of(
                "studentName", "Asha Rao",
                "email", "asha@example.com",
                "marks", 88,
                "address", address,
                "department", Map.of("departmentId", department.getDepartmentId()),
                "courses", List.of(Map.of("courseId", course.getCourseId())));

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(student)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.department.departmentName", is("Computer Science")))
                .andExpect(jsonPath("$.address.city", is("Bengaluru")))
                .andExpect(jsonPath("$.courses[0].courseCode", is("CS101")));

        mockMvc.perform(get("/students")
                        .param("page", "0")
                        .param("size", "5")
                        .param("sort", "marks,desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].studentName", is("Asha Rao")))
                .andExpect(jsonPath("$.page.totalElements", is(1)));
    }
}
