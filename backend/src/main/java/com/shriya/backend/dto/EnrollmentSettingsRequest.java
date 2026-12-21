package com.shriya.backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.Map;

@Getter
@Setter
public class EnrollmentSettingsRequest {
    private Long applicationFeePaise;
    private Map<String, Long> collegeFeeRules;
    private String razorpayMode;
    private String razorpayKeyId;
    private String razorpayKeySecret;
    private String sessionName;
    private LocalDate completionDate;
}
