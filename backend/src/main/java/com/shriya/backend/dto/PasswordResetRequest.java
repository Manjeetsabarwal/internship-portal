package com.shriya.backend.dto;

import lombok.Data;

@Data
public class PasswordResetRequest {
    private String email;
    private String phone;
    private String rollNumber;
    private String universityRollNumber;
    private String newPassword;
}
