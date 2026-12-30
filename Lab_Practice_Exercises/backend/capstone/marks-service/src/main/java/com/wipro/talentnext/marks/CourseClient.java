package com.wipro.talentnext.marks;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "course-service", path = "/api/courses")
public interface CourseClient {
    @GetMapping("/{id}")
    CourseInfo getCourse(@PathVariable("id") Long id);
    record CourseInfo(Long id, String code, String title, int credits) {}
}
