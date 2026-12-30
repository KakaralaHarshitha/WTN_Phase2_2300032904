package com.wipro.talentnext.lab.day01;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wipro.talentnext.lab.day01.model.Student;
import com.wipro.talentnext.lab.day01.store.InMemoryStudentStore;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class StudentControllerTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private InMemoryStudentStore studentStore;

    @BeforeEach
    void clearStudents() {
        studentStore.clear();
    }

    @Test
    void studentCrudEndpointsWork() throws Exception {
        Student newStudent = new Student(null, "Asha Rao", "CSE", "asha@example.com", 88);

        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newStudent)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId", is(1)))
                .andExpect(jsonPath("$.studentName", is("Asha Rao")));

        mockMvc.perform(get("/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("asha@example.com")));

        Student updatedStudent = new Student(null, "Asha Rao", "ECE", "asha@example.com", 92);
        mockMvc.perform(put("/students/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updatedStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department", is("ECE")))
                .andExpect(jsonPath("$.studentId", is(1)));

        mockMvc.perform(delete("/students/1"))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/students/1"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getUnknownStudentReturnsNotFound() throws Exception {
        mockMvc.perform(get("/students/999"))
                .andExpect(status().isNotFound());
    }
}
