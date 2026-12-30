package com.wipro.talentnext.lab.day03.model;

import java.util.List;

public record StudentResponse(
        Long studentId,
        String studentName,
        String email,
        int marks,
        AddressDetails address,
        DepartmentDetails department,
        List<CourseDetails> courses) {

    public static StudentResponse from(Student student) {
        Address address = student.getAddress();
        Department department = student.getDepartment();
        List<CourseDetails> courses = student.getCourses().stream()
                .map(course -> new CourseDetails(course.getCourseId(), course.getCourseCode(), course.getCourseName()))
                .toList();

        return new StudentResponse(
                student.getStudentId(),
                student.getStudentName(),
                student.getEmail(),
                student.getMarks(),
                address == null ? null : new AddressDetails(
                        address.getAddressId(), address.getStreet(), address.getCity(),
                        address.getState(), address.getPostalCode()),
                department == null ? null : new DepartmentDetails(
                        department.getDepartmentId(), department.getDepartmentName()),
                courses);
    }

    public record AddressDetails(Long addressId, String street, String city, String state, String postalCode) {
    }

    public record DepartmentDetails(Long departmentId, String departmentName) {
    }

    public record CourseDetails(Long courseId, String courseCode, String courseName) {
    }
}
