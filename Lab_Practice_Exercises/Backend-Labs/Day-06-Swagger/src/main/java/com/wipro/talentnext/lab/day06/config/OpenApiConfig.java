package com.wipro.talentnext.lab.day06.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI studentApi() {
        return new OpenAPI().info(new Info()
                .title("Wipro TalentNext Student API")
                .description("Spring Boot REST API for beginner CRUD and OpenAPI practice.")
                .version("1.0.0"));
    }
}
