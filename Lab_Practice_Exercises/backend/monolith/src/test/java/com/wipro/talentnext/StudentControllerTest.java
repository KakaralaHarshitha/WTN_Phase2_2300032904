package com.wipro.talentnext;

import com.wipro.talentnext.model.Student;
import com.wipro.talentnext.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class StudentControllerTest {
    @Autowired MockMvc mockMvc;
    @Test void studentsEndpointIsAvailable() throws Exception {
        mockMvc.perform(get("/api/students")).andExpect(status().isOk());
    }
    @Test void studentsEndpointAcceptsSpringStyleSortDirection() throws Exception {
        mockMvc.perform(get("/api/students").param("sort", "name,asc"))
                .andExpect(status().isOk());
    }
    @Test void healthEndpointIsAvailable() throws Exception {
        mockMvc.perform(get("/api/health")).andExpect(status().isOk());
    }
}
