CREATE DATABASE IF NOT EXISTS studentdb;
USE studentdb;

CREATE TABLE IF NOT EXISTS departments (
    department_id BIGINT NOT NULL AUTO_INCREMENT,
    department_name VARCHAR(255) NOT NULL UNIQUE,
    PRIMARY KEY (department_id)
);

CREATE TABLE IF NOT EXISTS courses (
    course_id BIGINT NOT NULL AUTO_INCREMENT,
    course_code VARCHAR(255) NOT NULL UNIQUE,
    course_name VARCHAR(255) NOT NULL,
    PRIMARY KEY (course_id)
);

CREATE TABLE IF NOT EXISTS addresses (
    address_id BIGINT NOT NULL AUTO_INCREMENT,
    street VARCHAR(255),
    city VARCHAR(255),
    state VARCHAR(255),
    postal_code VARCHAR(255),
    PRIMARY KEY (address_id)
);

CREATE TABLE IF NOT EXISTS students (
    student_id BIGINT NOT NULL AUTO_INCREMENT,
    student_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    marks INT NOT NULL,
    address_id BIGINT UNIQUE,
    department_id BIGINT,
    PRIMARY KEY (student_id),
    CONSTRAINT fk_student_address FOREIGN KEY (address_id) REFERENCES addresses(address_id),
    CONSTRAINT fk_student_department FOREIGN KEY (department_id) REFERENCES departments(department_id)
);

CREATE TABLE IF NOT EXISTS student_courses (
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    PRIMARY KEY (student_id, course_id),
    CONSTRAINT fk_student_courses_student FOREIGN KEY (student_id) REFERENCES students(student_id),
    CONSTRAINT fk_student_courses_course FOREIGN KEY (course_id) REFERENCES courses(course_id)
);
