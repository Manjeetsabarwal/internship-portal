package com.shriya.backend.dto;

import lombok.Data;

@Data
public class ApplicationRequest {

    private Long userId;

    private Long internshipId;

    private String coverLetter;

    private String resumeUrl;

}