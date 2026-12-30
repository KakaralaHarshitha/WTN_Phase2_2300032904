package com.wipro.talentnext.lab.day06;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wipro.talentnext.lab.day06.model.Student;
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
class StudentApiTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    @Test
    void swaggerAndOpenApiEndpointsAreAvailable() throws Exception {
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("Wipro TalentNext Student API"));
        mvc.perform(get("/swagger-ui.html"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/swagger-ui/index.html"));
    }

    @Test
    void openApiDocumentsStudentOperations() throws Exception {
        mvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths./students.post").exists())
                .andExpect(jsonPath("$.paths./students/{id}.get").exists())
                .andExpect(jsonPath("$.paths./students/{id}.delete").exists());
    }

    @Test
    void createAndReadStudent() throws Exception {
        Student student = new Student(null, "Asha", "asha@example.com", 88);
        mvc.perform(post("/students").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(student)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentName").value("Asha"));
        mvc.perform(get("/students/999")).andExpect(status().isNotFound());
    }
}
