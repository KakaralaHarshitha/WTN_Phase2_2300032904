package com.wipro.talentnext;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.data.web.config.EnableSpringDataWebSupport;
import static org.springframework.data.web.config.EnableSpringDataWebSupport.PageSerializationMode.VIA_DTO;

@SpringBootApplication
@EntityScan("com.wipro.talentnext.model")
@EnableJpaRepositories("com.wipro.talentnext.repository")
@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)
public class StudentMonolithApplication {
    public static void main(String[] args) {
        SpringApplication.run(StudentMonolithApplication.class, args);
    }
}
