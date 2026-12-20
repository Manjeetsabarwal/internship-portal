package com.shriya.backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class EnrollmentSettingsRequest {
    private Long applicationFeePaise;
    private String razorpayMode;
    private String razorpayKeyId;
    private String razorpayKeySecret;
    private String sessionName;
    private LocalDate completionDate;
}
