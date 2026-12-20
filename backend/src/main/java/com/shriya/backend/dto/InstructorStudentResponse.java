package com.shriya.backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@Builder
public class InstructorStudentResponse {
    private Long id;
    private String registrationNumber;
    private String fullName;
    private String email;
    private String university;
    private String college;
    private String academicCourse;
    private String department;
    private String semester;
    private String workMode;
    private String organisation;
    private String topic;
    private LocalDate completionDate;
    private LocalDate expiresAt;
}
