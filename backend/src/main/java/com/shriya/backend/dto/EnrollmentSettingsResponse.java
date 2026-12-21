package com.shriya.backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.util.Map;

@Getter
@Builder
public class EnrollmentSettingsResponse {
    private Long applicationFeePaise;
    private Map<String, Long> collegeFeeRules;
    private String razorpayMode;
    private boolean razorpayConfigured;
    private String razorpayKeyIdMasked;
    private String sessionName;
    private LocalDate completionDate;
}
