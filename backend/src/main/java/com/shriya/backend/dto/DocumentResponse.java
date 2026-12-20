package com.shriya.backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@Builder
public class DocumentResponse {
    private String documentId;
    private String type;
    private String status;
    private String studentName;
    private String registrationNumber;
    private String organisation;
    private String topic;
    private LocalDate issuedAt;
    private LocalDate expiresAt;
    private String verificationUrl;
    private String downloadUrl;
}
