package com.shriya.backend.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class StudentSummaryResponse {

    private Long id;

    private String directoryKey;

    private Long profileId;

    private Long registrationId;

    private String fullName;

    private String email;

    private String phone;

    private String college;

    private String degree;

    private Integer graduationYear;

    private String skills;

    private String bio;

    private String resumeUrl;

    private long applicationCount;
    private Long userId;
    private String universityName;
    private String academicCourse;
    private String department;
    private String semester;
    private String academicSession;
    private String rollNumber;
    private String universityRollNumber;
    private String registrationNumber;
    private String paymentStatus;
    private String registrationStatus;
    private String programTitle;
    private String programProvider;

    private String accountStatus;
    private LocalDateTime createdAt;

}
