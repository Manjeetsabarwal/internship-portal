package com.shriya.backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class EnrollmentRequest {
    private String fullName;
    private String email;
    private String password;
    private String phone;
    private String universityName;
    private String collegeName;
    private String academicCourse;
    private String department;
    private String semester;
    private String academicSession;
    private String rollNumber;
    private String universityRollNumber;
    private String consentLetterData;
    private Long programId;
    private String authProvider;
    private String googleSubject;
    private String googleIdToken;
    private String workMode;
    private String cafeName;
    private String registrationSource;
}
