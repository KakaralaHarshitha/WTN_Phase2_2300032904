package com.wipro.talentnext.lab.day04;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wipro.talentnext.lab.day04.model.Student;
import com.wipro.talentnext.lab.day04.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentControllerTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired StudentRepository repository;

    @BeforeEach
    void clean() { repository.deleteAll(); }

    @Test
    void returnsNotFoundUsingCustomExceptionHandler() throws Exception {
        mvc.perform(get("/students/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("Student not found with id: 999"));
    }

    @Test
    void returnsValidationFieldErrors() throws Exception {
        String body = mapper.writeValueAsString(new Student(null, "", "not-an-email", 101));
        mvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.studentName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.marks").exists());
    }

    @Test
    void rejectsDuplicateEmailAndInvalidMarks() throws Exception {
        Student first = new Student(null, "Asha", "asha@example.com", 88);
        mvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(first)))
                .andExpect(status().isCreated());
        mvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(first)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Student already exists with email: asha@example.com"));
        Student invalid = new Student(null, "Bob", "bob@example.com", -1);
        mvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest());
    }
}
