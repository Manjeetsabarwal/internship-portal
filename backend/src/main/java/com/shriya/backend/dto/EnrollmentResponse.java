package com.shriya.backend.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class EnrollmentResponse {
    private String token;
    private Long userId;
    private String fullName;
    private String role;
    private String registrationNumber;
    private String message;
}
