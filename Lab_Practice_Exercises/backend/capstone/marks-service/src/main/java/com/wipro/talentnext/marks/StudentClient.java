package com.wipro.talentnext.marks;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "student-service", path = "/api/students")
public interface StudentClient {
    @GetMapping("/{id}")
    StudentInfo getStudent(@PathVariable("id") Long id);
    record StudentInfo(Long id, String name, String email) {}
}
